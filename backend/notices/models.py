from django.db import models
from django.conf import settings

class Notice(models.Model):
    CATEGORY_CHOICES = (
        ('Academic', 'Academic'),
        ('Exam', 'Exam'),
        ('Event', 'Event'),
        ('General', 'General'),
    )
    title = models.CharField(max_length=200)
    content = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='General')
    is_pinned = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)

    class Meta:
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return self.title
