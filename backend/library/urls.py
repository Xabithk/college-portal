from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LibraryBookViewSet, BorrowRecordViewSet

router = DefaultRouter()
router.register(r'books', LibraryBookViewSet, basename='library-book')
router.register(r'borrows', BorrowRecordViewSet, basename='borrow-record')

urlpatterns = [
    path('', include(router.urls)),
]
