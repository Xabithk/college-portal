import uuid
from decimal import Decimal

from django.conf import settings
from django.db import models
from django.db.models import Sum

from students.models import Student


class StudentWallet(models.Model):
    """
    Each student has exactly one wallet.
    Admin creates the wallet; students can only view their own.
    """
    STATUS_CHOICES = (
        ('active', 'Active'),
        ('frozen', 'Frozen'),
        ('closed', 'Closed'),
    )

    student = models.OneToOneField(
        Student, on_delete=models.CASCADE, related_name='wallet'
    )
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Wallet ({self.student.roll_no}) - ₹{self.balance}"

    @property
    def total_credits(self):
        agg = self.transactions.filter(transaction_type='Cr').aggregate(t=Sum('amount'))
        return agg['t'] or Decimal('0.00')

    @property
    def total_debits(self):
        agg = self.transactions.filter(transaction_type='Dr').aggregate(t=Sum('amount'))
        return agg['t'] or Decimal('0.00')


class WalletTransaction(models.Model):
    """
    Every credit/debit against a student wallet is logged here.
    """
    TYPE_CHOICES = (
        ('Cr', 'Credit'),
        ('Dr', 'Debit'),
    )
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Paid', 'Paid'),
        ('Failed', 'Failed'),
        ('Refunded', 'Refunded'),
        ('Rejected', 'Rejected'),
    )
    CATEGORY_CHOICES = (
        ('Add Money', 'Add Money'),
        ('Scholarship', 'Scholarship'),
        ('Withdrawal', 'Withdrawal'),
        ('College Fees', 'College Fees'),
        ('Hostel Fees', 'Hostel Fees'),
        ('Bus Fees', 'Bus Fees'),
        ('Library Fine', 'Library Fine'),
        ('Examination Fees', 'Examination Fees'),
        ('Refund', 'Refund'),
        ('Other', 'Other'),
    )

    wallet = models.ForeignKey(
        StudentWallet, on_delete=models.CASCADE, related_name='transactions'
    )
    tx_id = models.CharField(max_length=50, unique=True, blank=True)
    transaction_type = models.CharField(max_length=2, choices=TYPE_CHOICES)
    description = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Other')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    balance_after = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=50, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Paid')
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='approved_transactions'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.tx_id:
            self.tx_id = f"TXN-{uuid.uuid4().hex[:10].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.tx_id} ({self.transaction_type}) ₹{self.amount}"


class Payment(models.Model):
    """
    Payment records for gateway integration (Razorpay/UPI/etc).
    Secrets stay in .env; we only store reference data here.
    """
    GATEWAY_CHOICES = (
        ('razorpay', 'Razorpay'),
        ('upi', 'UPI'),
        ('gpay', 'Google Pay'),
        ('phonepe', 'PhonePe'),
        ('debit_card', 'Debit Card'),
        ('credit_card', 'Credit Card'),
        ('cash', 'Cash (Admin)'),
    )
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Paid', 'Paid'),
        ('Failed', 'Failed'),
        ('Refunded', 'Refunded'),
    )

    wallet = models.ForeignKey(StudentWallet, on_delete=models.CASCADE, related_name='payments')
    payment_id = models.CharField(max_length=100, unique=True, blank=True)
    gateway = models.CharField(max_length=20, choices=GATEWAY_CHOICES, default='cash')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    ref_txn = models.ForeignKey(
        WalletTransaction, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='payments'
    )
    meta = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.payment_id:
            self.payment_id = f"PAY-{uuid.uuid4().hex[:12].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.payment_id} ₹{self.amount} ({self.status})"


class WithdrawalRequest(models.Model):
    """
    Students request a wallet withdrawal. Admin approves or rejects.
    On approval the balance is debited and a transaction is logged.
    """
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    )

    wallet = models.ForeignKey(StudentWallet, on_delete=models.CASCADE, related_name='withdrawal_requests')
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    reason = models.CharField(max_length=255)
    remarks = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    admin_note = models.CharField(max_length=255, blank=True, null=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='reviewed_withdrawals'
    )
    transaction = models.OneToOneField(
        WalletTransaction, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='withdrawal_request'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Withdraw {self.wallet.student.roll_no} ₹{self.amount} ({self.status})"


class ScholarshipCredit(models.Model):
    """
    Admin-approved scholarship amounts credited to a student wallet.
    """
    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Approved', 'Approved'),
        ('Rejected', 'Rejected'),
    )

    wallet = models.ForeignKey(StudentWallet, on_delete=models.CASCADE, related_name='scholarships')
    title = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Pending')
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='approved_scholarships'
    )
    transaction = models.OneToOneField(
        WalletTransaction, on_delete=models.SET_NULL, null=True, blank=True,
        related_name='scholarship'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    approved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Scholarship {self.wallet.student.roll_no} ₹{self.amount} ({self.status})"


class WalletNotification(models.Model):
    """
    Notifications for wallet events.
    - Admin receives a notification when a student submits a withdrawal request.
    - Student receives a notification when a request is approved/rejected.
    """
    wallet = models.ForeignKey(
        StudentWallet, on_delete=models.CASCADE, related_name='notifications'
    )
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='wallet_notifications'
    )
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification for {self.recipient.username}: {self.title}"

