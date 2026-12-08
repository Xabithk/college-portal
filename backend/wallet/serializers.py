from rest_framework import serializers

from .models import (
    StudentWallet, WalletTransaction, Payment,
    WithdrawalRequest, ScholarshipCredit, WalletNotification,
)


class StudentWalletSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    roll_no = serializers.CharField(source='student.roll_no', read_only=True)
    department = serializers.CharField(source='student.department', read_only=True)
    total_credits = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    total_debits = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = StudentWallet
        fields = [
            'id', 'student', 'student_name', 'roll_no', 'department',
            'balance', 'status', 'total_credits', 'total_debits',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['balance', 'created_at', 'updated_at']


class WalletTransactionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='wallet.student.full_name', read_only=True)
    roll_no = serializers.CharField(source='wallet.student.roll_no', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.username', read_only=True)

    class Meta:
        model = WalletTransaction
        fields = [
            'id', 'wallet', 'student_name', 'roll_no', 'tx_id', 'transaction_type',
            'description', 'category', 'amount', 'balance_after', 'payment_method',
            'status', 'approved_by', 'approved_by_name', 'created_at',
        ]
        read_only_fields = ['tx_id', 'balance_after', 'created_at']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            'id', 'wallet', 'payment_id', 'gateway', 'amount',
            'status', 'ref_txn', 'meta', 'created_at',
        ]
        read_only_fields = ['payment_id', 'created_at']


class WithdrawalRequestSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='wallet.student.full_name', read_only=True)
    roll_no = serializers.CharField(source='wallet.student.roll_no', read_only=True)
    reviewed_by_name = serializers.CharField(source='reviewed_by.username', read_only=True)

    class Meta:
        model = WithdrawalRequest
        fields = [
            'id', 'wallet', 'student_name', 'roll_no', 'amount', 'reason',
            'remarks', 'status', 'admin_note', 'reviewed_by', 'reviewed_by_name',
            'transaction', 'created_at', 'reviewed_at',
        ]
        read_only_fields = ['wallet', 'status', 'reviewed_at', 'created_at']


class ScholarshipCreditSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='wallet.student.full_name', read_only=True)
    roll_no = serializers.CharField(source='wallet.student.roll_no', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.username', read_only=True)

    class Meta:
        model = ScholarshipCredit
        fields = [
            'id', 'wallet', 'student_name', 'roll_no', 'title', 'amount',
            'status', 'approved_by', 'approved_by_name', 'transaction',
            'created_at', 'approved_at',
        ]
        read_only_fields = ['status', 'approved_at', 'created_at']


class WalletNotificationSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='wallet.student.full_name', read_only=True)
    roll_no = serializers.CharField(source='wallet.student.roll_no', read_only=True)

    class Meta:
        model = WalletNotification
        fields = [
            'id', 'wallet', 'student_name', 'roll_no', 'recipient',
            'title', 'message', 'is_read', 'created_at',
        ]
        read_only_fields = ['created_at']
