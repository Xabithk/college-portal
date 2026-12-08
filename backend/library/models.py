from django.db import models
from students.models import Student

class LibraryBook(models.Model):
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=150)
    isbn = models.CharField(max_length=50, unique=True)
    category = models.CharField(max_length=100, default='General')
    copies_available = models.IntegerField(default=1)
    total_copies = models.IntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} by {self.author}"

class BorrowRecord(models.Model):
    STATUS_CHOICES = (
        ('Borrowed', 'Borrowed'),
        ('Returned', 'Returned'),
        ('Overdue', 'Overdue'),
    )
    book = models.ForeignKey(LibraryBook, on_delete=models.CASCADE, related_name='borrows')
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='borrows')
    issue_date = models.DateField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)
    return_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Borrowed')

    def __str__(self):
        return f"{self.student.roll_no} - {self.book.title} ({self.status})"
