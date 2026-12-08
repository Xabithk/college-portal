from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    StudentWalletViewSet, PaymentViewSet,
    WithdrawalRequestViewSet, ScholarshipViewSet,
    WalletNotificationViewSet,
)

router = DefaultRouter()
router.register(r'wallets', StudentWalletViewSet, basename='wallet')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'withdrawals', WithdrawalRequestViewSet, basename='withdrawal')
router.register(r'scholarships', ScholarshipViewSet, basename='scholarship')
router.register(r'notifications', WalletNotificationViewSet, basename='wallet-notification')

urlpatterns = [
    path('', include(router.urls)),
]
