from django.db import models

class GalleryItem(models.Model):
    CATEGORY_CHOICES = (
        ('Campus', 'Campus'),
        ('Events', 'Events'),
        ('Sports', 'Sports'),
        ('Academics', 'Academics'),
    )
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Campus')
    image = models.ImageField(upload_to='gallery/', null=True, blank=True)
    image_url = models.URLField(max_length=500, null=True, blank=True)
    caption = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.category})"
