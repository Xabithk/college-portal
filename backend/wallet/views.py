from decimal import Decimal, InvalidOperation

from django.db.models import Sum, Q
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError, PermissionDenied

from students.models import Student
from .models import (
    StudentWallet, WalletTransaction, Payment,
    WithdrawalRequest, ScholarshipCredit, WalletNotification,
)
from .serializers import (
    StudentWalletSerializer, WalletTransactionSerializer, PaymentSerializer,
    WithdrawalRequestSerializer, ScholarshipCreditSerializer, WalletNotificationSerializer,
)
from .permissions import IsAdmin, IsOwnerOrAdmin, IsAdminOrStudentOwner
from .services import (
    get_or_create_wallet, credit_wallet, debit_wallet,
    approve_withdrawal, reject_withdrawal,
    approve_scholarship, reject_scholarship, wallet_statistics,
    notify_admins,
)


class StudentWalletViewSet(viewsets.ModelViewSet):
    """
    Handle wallet CRUD. Students only see their own wallet; admin sees all.
    """
    queryset = StudentWallet.objects.all().select_related('student', 'student__user')
    serializer_class = StudentWalletSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_staff:
            if hasattr(self.request.user, 'student_profile'):
                return qs.filter(student=self.request.user.student_profile)
            raise PermissionDenied('You do not have a wallet.')
        # Admin filters
        search = self.request.query_params.get('search')
        dept = self.request.query_params.get('course', self.request.query_params.get('department'))
        if search:
            qs = qs.filter(
                Q(student__roll_no__icontains=search) |
                Q(student__user__first_name__icontains=search) |
                Q(student__user__last_name__icontains=search) |
                Q(student__user__username__icontains=search)
            )
        if dept:
            qs = qs.filter(student__course__iexact=dept)
        return qs

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Return the calling student's wallet statistics (or admin's selected)."""
        if request.user.is_staff:
            wallet_id = request.query_params.get('wallet')
            wallet = self.get_queryset().filter(id=wallet_id).first() if wallet_id else None
            if not wallet:
                return Response({'detail': 'Wallet not found.'}, status=400)
        else:
            if not hasattr(request.user, 'student_profile'):
                return Response({'detail': 'No wallet.'}, status=400)
            wallet = get_or_create_wallet(request.user.student_profile)
        return Response(wallet_statistics(wallet))

    @action(detail=False, methods=['get'])
    def history(self, request):
        """Return transaction history for the caller's wallet (or admin's selected)."""
        wallet = None
        if request.user.is_staff:
            wallet_id = request.query_params.get('wallet')
            wallet = self.get_queryset().filter(id=wallet_id).first() if wallet_id else None
            if not wallet:
                return Response({'detail': 'Wallet not found.'}, status=400)
        else:
            if not hasattr(request.user, 'student_profile'):
                return Response({'detail': 'No wallet.'}, status=400)
            wallet = get_or_create_wallet(request.user.student_profile)

        txs = wallet.transactions.select_related('approved_by').all()
        # Optional filters
        cat = request.query_params.get('category')
        ttype = request.query_params.get('type')
        if cat:
            txs = txs.filter(category__iexact=cat)
        if ttype:
            txs = txs.filter(transaction_type__iexact=ttype)
        return Response(WalletTransactionSerializer(txs, many=True).data)

    # ---- Admin-only actions ----
    @action(detail=False, methods=['post'], permission_classes=[IsAdmin])
    def create_wallet(self, request):
        """Admin creates a wallet for a student."""
        student_id = request.data.get('student')
        if not student_id:
            return Response({'detail': 'student is required.'}, status=400)
        student = Student.objects.filter(id=student_id).first()
        if not student:
            return Response({'detail': 'Student not found.'}, status=404)
        wallet, created = StudentWallet.objects.get_or_create(student=student)
        if not created:
            return Response({'detail': 'Wallet already exists.'}, status=400)
        return Response(StudentWalletSerializer(wallet).data, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def credit(self, request, pk=None):
        """Admin credits money to a wallet."""
        wallet = self.get_object()
        try:
            amount = Decimal(str(request.data.get('amount', 0)))
        except InvalidOperation:
            return Response({'detail': 'Invalid amount.'}, status=400)
        description = request.data.get('description', 'Admin Credit')
        category = request.data.get('category', 'Other')
        try:
            tx = credit_wallet(wallet, amount, description, category,
                               payment_method='Cash (Admin)', approved_by=request.user)
        except ValidationError as e:
            return Response(e.detail, status=400)
        return Response(WalletTransactionSerializer(tx).data, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def debit(self, request, pk=None):
        """Admin debits money from a wallet."""
        wallet = self.get_object()
        try:
            amount = Decimal(str(request.data.get('amount', 0)))
        except InvalidOperation:
            return Response({'detail': 'Invalid amount.'}, status=400)
        description = request.data.get('description', 'Admin Debit')
        category = request.data.get('category', 'Other')
        try:
            tx = debit_wallet(wallet, amount, description, category,
                              payment_method='Cash (Admin)', approved_by=request.user)
        except ValidationError as e:
            return Response(e.detail, status=400)
        return Response(WalletTransactionSerializer(tx).data, status=201)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def freeze(self, request, pk=None):
        wallet = self.get_object()
        wallet.status = 'frozen'
        wallet.save(update_fields=['status', 'updated_at'])
        return Response(StudentWalletSerializer(wallet).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def unfreeze(self, request, pk=None):
        wallet = self.get_object()
        wallet.status = 'active'
        wallet.save(update_fields=['status', 'updated_at'])
        return Response(StudentWalletSerializer(wallet).data)


class PaymentViewSet(viewsets.ModelViewSet):
    """Payment records (gateway integration reference)."""
    queryset = Payment.objects.all().select_related('wallet', 'wallet__student')
    serializer_class = PaymentSerializer
    permission_classes = [IsAdminOrStudentOwner]

    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_staff:
            if hasattr(self.request.user, 'student_profile'):
                return qs.filter(wallet__student=self.request.user.student_profile)
            raise PermissionDenied('No wallet.')
        return qs


class WithdrawalRequestViewSet(viewsets.ModelViewSet):
    queryset = WithdrawalRequest.objects.all().select_related('wallet', 'wallet__student')
    serializer_class = WithdrawalRequestSerializer
    permission_classes = [IsAdminOrStudentOwner]

    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_staff:
            if hasattr(self.request.user, 'student_profile'):
                return qs.filter(wallet__student=self.request.user.student_profile)
            raise PermissionDenied('No wallet.')
        return qs

    def perform_create(self, serializer):
        """Students create a withdrawal request on their own wallet."""
        if not hasattr(self.request.user, 'student_profile'):
            raise PermissionDenied('Only students can request withdrawals.')
        wallet = get_or_create_wallet(self.request.user.student_profile)
        req = serializer.save(wallet=wallet)
        # Notify all admins about the new withdrawal request
        notify_admins(
            wallet,
            'New Withdrawal Request',
            f'{self.request.user.get_full_name() or self.request.user.username} requested '
            f'a withdrawal of {req.amount}. Reason: {req.reason}',
        )

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def approve(self, request, pk=None):
        req = self.get_object()
        try:
            approve_withdrawal(req, request.user)
        except ValidationError as e:
            return Response(e.detail, status=400)
        return Response(WithdrawalRequestSerializer(req).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def reject(self, request, pk=None):
        req = self.get_object()
        note = request.data.get('admin_note', '')
        try:
            reject_withdrawal(req, request.user, note)
        except ValidationError as e:
            return Response(e.detail, status=400)
        return Response(WithdrawalRequestSerializer(req).data)


class ScholarshipViewSet(viewsets.ModelViewSet):
    queryset = ScholarshipCredit.objects.all().select_related('wallet', 'wallet__student')
    serializer_class = ScholarshipCreditSerializer
    permission_classes = [IsAdminOrStudentOwner]

    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_staff:
            if hasattr(self.request.user, 'student_profile'):
                return qs.filter(wallet__student=self.request.user.student_profile)
            raise PermissionDenied('No wallet.')
        return qs

    def perform_create(self, serializer):
        """Admin creates a scholarship (pending approval)."""
        if not self.request.user.is_staff:
            raise PermissionDenied('Only admins can add scholarships.')
        serializer.save()

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def approve(self, request, pk=None):
        obj = self.get_object()
        try:
            approve_scholarship(obj, request.user)
        except ValidationError as e:
            return Response(e.detail, status=400)
        return Response(ScholarshipCreditSerializer(obj).data)

    @action(detail=True, methods=['post'], permission_classes=[IsAdmin])
    def reject(self, request, pk=None):
        obj = self.get_object()
        try:
            reject_scholarship(obj, request.user)
        except ValidationError as e:
            return Response(e.detail, status=400)
        return Response(ScholarshipCreditSerializer(obj).data)


class WalletNotificationViewSet(viewsets.ModelViewSet):
    """Notifications for the calling user (students see their own; admins see all)."""
    queryset = WalletNotification.objects.all().select_related('wallet', 'wallet__student')
    serializer_class = WalletNotificationSerializer
    permission_classes = [IsAdminOrStudentOwner]

    def get_queryset(self):
        qs = super().get_queryset()
        if not self.request.user.is_staff:
            return qs.filter(recipient=self.request.user)
        return qs.filter(recipient=self.request.user)

    def perform_update(self, serializer):
        """Allow marking notifications as read."""
        serializer.save()

    @action(detail=False, methods=['post'], permission_classes=[IsAdmin])
    def mark_all_read(self, request):
        self.get_queryset().update(is_read=True)
        return Response({'detail': 'All notifications marked as read.'})
