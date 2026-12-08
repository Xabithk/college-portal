from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import LibraryBook, BorrowRecord
from .serializers import LibraryBookSerializer, BorrowRecordSerializer

class LibraryBookViewSet(viewsets.ModelViewSet):
    queryset = LibraryBook.objects.all().order_by('title')
    serializer_class = LibraryBookSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get('search', None)
        category = self.request.query_params.get('category', None)
        if search:
            qs = qs.filter(title__icontains=search) | qs.filter(author__icontains=search) | qs.filter(isbn__icontains=search)
        if category:
            qs = qs.filter(category__iexact=category)
        return qs

class BorrowRecordViewSet(viewsets.ModelViewSet):
    queryset = BorrowRecord.objects.all().select_related('book', 'student', 'student__user').order_by('-issue_date')
    serializer_class = BorrowRecordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        student_id = self.request.query_params.get('student', None)

        if not self.request.user.is_staff and hasattr(self.request.user, 'student_profile'):
            qs = qs.filter(student=self.request.user.student_profile)
        elif student_id:
            qs = qs.filter(student_id=student_id)

        return qs

    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        borrow = self.get_object()
        if borrow.status == 'Returned':
            return Response({'message': 'Book already returned'}, status=status.HTTP_400_BAD_REQUEST)

        borrow.status = 'Returned'
        borrow.return_date = timezone.now().date()
        borrow.save()

        # Increment available copies
        book = borrow.book
        book.copies_available = min(book.total_copies, book.copies_available + 1)
        book.save()

        return Response(BorrowRecordSerializer(borrow).data)
