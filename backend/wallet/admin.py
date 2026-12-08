from django.contrib import admin

from .models import (
    StudentWallet, WalletTransaction, Payment,
    WithdrawalRequest, ScholarshipCredit,
)


@admin.register(StudentWallet)
class StudentWalletAdmin(admin.ModelAdmin):
    list_display = ('student', 'roll_no', 'balance', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('student__roll_no', 'student__user__first_name', 'student__user__last_name')

    def roll_no(self, obj):
        return obj.student.roll_no
    roll_no.short_description = 'Roll No'


@admin.register(WalletTransaction)
class WalletTransactionAdmin(admin.ModelAdmin):
    list_display = ('tx_id', 'roll_no', 'transaction_type', 'amount', 'balance_after', 'category', 'status', 'created_at')
    list_filter = ('transaction_type', 'category', 'status')
    search_fields = ('tx_id', 'wallet__student__roll_no', 'description')

    def roll_no(self, obj):
        return obj.wallet.student.roll_no
    roll_no.short_description = 'Roll No'


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('payment_id', 'roll_no', 'gateway', 'amount', 'status', 'created_at')
    list_filter = ('gateway', 'status')
    search_fields = ('payment_id', 'wallet__student__roll_no')

    def roll_no(self, obj):
        return obj.wallet.student.roll_no
    roll_no.short_description = 'Roll No'


@admin.register(WithdrawalRequest)
class WithdrawalRequestAdmin(admin.ModelAdmin):
    list_display = ('roll_no', 'amount', 'reason', 'status', 'created_at', 'reviewed_at')
    list_filter = ('status',)
    search_fields = ('wallet__student__roll_no', 'reason')

    def roll_no(self, obj):
        return obj.wallet.student.roll_no
    roll_no.short_description = 'Roll No'


@admin.register(ScholarshipCredit)
class ScholarshipCreditAdmin(admin.ModelAdmin):
    list_display = ('roll_no', 'title', 'amount', 'status', 'created_at', 'approved_at')
    list_filter = ('status',)
    search_fields = ('wallet__student__roll_no', 'title')

    def roll_no(self, obj):
        return obj.wallet.student.roll_no
    roll_no.short_description = 'Roll No'
