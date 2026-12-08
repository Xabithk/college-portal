"""
Service layer for wallet operations.
Encapsulates credit/debit logic and transaction logging to keep views thin.
"""
from decimal import Decimal

from django.utils import timezone
from django.db import transaction as db_transaction
from rest_framework.exceptions import ValidationError

from .models import StudentWallet, WalletTransaction, WalletNotification


def get_or_create_wallet(student):
    """Return the wallet for a student, creating it if it does not exist."""
    wallet, _ = StudentWallet.objects.get_or_create(student=student)
    return wallet


def create_notification(wallet, recipient, title, message):
    """Create a WalletNotification for a given recipient."""
    WalletNotification.objects.create(
        wallet=wallet,
        recipient=recipient,
        title=title,
        message=message,
    )


def notify_admins(wallet, title, message):
    """Notify all admin/staff users about a wallet event."""
    from django.contrib.auth import get_user_model
    User = get_user_model()
    admins = User.objects.filter(is_staff=True)
    for admin in admins:
        create_notification(wallet, admin, title, message)


def check_wallet_active(wallet):
    """Raise a ValidationError if the wallet is frozen or closed."""
    if wallet.status != 'active':
        raise ValidationError({
            'detail': f'Wallet is {wallet.status}. Please contact the admin.'
        })


def credit_wallet(wallet, amount, description, category='Other', payment_method=None,
                  status='Paid', approved_by=None):
    """
    Add money to the wallet and log a Credit transaction.
    Returns the created WalletTransaction.
    """
    amount = Decimal(str(amount))
    if amount <= 0:
        raise ValidationError({'detail': 'Amount must be greater than zero.'})
    check_wallet_active(wallet)

    with db_transaction.atomic():
        wallet.balance = wallet.balance + amount
        wallet.save(update_fields=['balance', 'updated_at'])
        tx = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type='Cr',
            description=description,
            category=category,
            amount=amount,
            balance_after=wallet.balance,
            payment_method=payment_method,
            status=status,
            approved_by=approved_by,
        )
    return tx


def debit_wallet(wallet, amount, description, category='Other', payment_method=None,
                 status='Paid', approved_by=None):
    """
    Remove money from the wallet and log a Debit transaction.
    Returns the created WalletTransaction.
    """
    amount = Decimal(str(amount))
    if amount <= 0:
        raise ValidationError({'detail': 'Amount must be greater than zero.'})
    check_wallet_active(wallet)

    if wallet.balance < amount:
        raise ValidationError({'detail': 'Insufficient wallet balance.'})

    with db_transaction.atomic():
        wallet.balance = wallet.balance - amount
        wallet.save(update_fields=['balance', 'updated_at'])
        tx = WalletTransaction.objects.create(
            wallet=wallet,
            transaction_type='Dr',
            description=description,
            category=category,
            amount=amount,
            balance_after=wallet.balance,
            payment_method=payment_method,
            status=status,
            approved_by=approved_by,
        )
    return tx


def approve_withdrawal(request_obj, admin_user):
    """
    Approve a pending withdrawal request:
      - debits the wallet
      - links the created transaction to the request
    """
    if request_obj.status != 'Pending':
        raise ValidationError({'detail': 'This request has already been processed.'})

    with db_transaction.atomic():
        tx = debit_wallet(
            wallet=request_obj.wallet,
            amount=request_obj.amount,
            description=f"Withdrawal - {request_obj.reason}",
            category='Withdrawal',
            payment_method='Cash (Admin)',
            status='Paid',
            approved_by=admin_user,
        )
        request_obj.status = 'Approved'
        request_obj.reviewed_by = admin_user
        request_obj.reviewed_at = timezone.now()
        request_obj.transaction = tx
        request_obj.save()
    # Notify the student
    create_notification(
        request_obj.wallet,
        request_obj.wallet.student.user,
        'Withdrawal Approved',
        f'Your withdrawal request of {request_obj.amount} has been approved and debited from your wallet.',
    )
    return request_obj


def reject_withdrawal(request_obj, admin_user, admin_note=''):
    """Reject a pending withdrawal request."""
    if request_obj.status != 'Pending':
        raise ValidationError({'detail': 'This request has already been processed.'})

    request_obj.status = 'Rejected'
    request_obj.reviewed_by = admin_user
    request_obj.reviewed_at = timezone.now()
    request_obj.admin_note = admin_note or None
    request_obj.save()
    # Notify the student
    create_notification(
        request_obj.wallet,
        request_obj.wallet.student.user,
        'Withdrawal Rejected',
        f'Your withdrawal request of {request_obj.amount} was rejected. {admin_note or ""}',
    )
    return request_obj


def approve_scholarship(scholarship_obj, admin_user):
    """
    Approve a pending scholarship credit: credits the wallet and links the
    created transaction to the scholarship record.
    """
    if scholarship_obj.status != 'Pending':
        raise ValidationError({'detail': 'This scholarship has already been processed.'})

    with db_transaction.atomic():
        tx = credit_wallet(
            wallet=scholarship_obj.wallet,
            amount=scholarship_obj.amount,
            description=f"Scholarship - {scholarship_obj.title}",
            category='Scholarship',
            payment_method='Scholarship',
            status='Paid',
            approved_by=admin_user,
        )
        scholarship_obj.status = 'Approved'
        scholarship_obj.approved_by = admin_user
        scholarship_obj.approved_at = timezone.now()
        scholarship_obj.transaction = tx
        scholarship_obj.save()
    # Notify the student
    create_notification(
        scholarship_obj.wallet,
        scholarship_obj.wallet.student.user,
        'Scholarship Approved',
        f'Your scholarship "{scholarship_obj.title}" of {scholarship_obj.amount} has been credited to your wallet.',
    )
    return scholarship_obj


def reject_scholarship(scholarship_obj, admin_user):
    """Reject a pending scholarship credit."""
    if scholarship_obj.status != 'Pending':
        raise ValidationError({'detail': 'This scholarship has already been processed.'})

    scholarship_obj.status = 'Rejected'
    scholarship_obj.approved_by = admin_user
    scholarship_obj.approved_at = timezone.now()
    scholarship_obj.save()
    return scholarship_obj


def wallet_statistics(wallet):
    """Compute summary aggregates for a wallet."""
    from django.db.models import Sum, Count
    tc = wallet.transactions.filter(transaction_type='Cr').aggregate(t=Sum('amount'))['t'] or Decimal('0.00')
    td = wallet.transactions.filter(transaction_type='Dr').aggregate(t=Sum('amount'))['t'] or Decimal('0.00')
    last_tx = wallet.transactions.order_by('-created_at').first()
    return {
        'balance': wallet.balance,
        'available_balance': wallet.balance if wallet.status == 'active' else Decimal('0.00'),
        'total_credits': tc,
        'total_debits': td,
        'last_transaction_date': last_tx.created_at.isoformat() if last_tx else None,
        'pending_payments': wallet.payments.filter(status='Pending').count(),
    }
