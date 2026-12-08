from rest_framework import serializers
from .models import LibraryBook, BorrowRecord
from students.serializers import StudentSerializer

class LibraryBookSerializer(serializers.ModelSerializer):
    class Meta:
        model = LibraryBook
        fields = ['id', 'title', 'author', 'isbn', 'category', 'copies_available', 'total_copies', 'created_at']

class BorrowRecordSerializer(serializers.ModelSerializer):
    book_details = LibraryBookSerializer(source='book', read_only=True)
    student_details = StudentSerializer(source='student', read_only=True)

    class Meta:
        model = BorrowRecord
        fields = ['id', 'book', 'book_details', 'student', 'student_details', 'issue_date', 'due_date', 'return_date', 'status']
