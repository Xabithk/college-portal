from django.db import models

class CollegeSettings(models.Model):
    college_name = models.CharField(max_length=200, default='AKMM Islamic College')
    tagline = models.CharField(max_length=300, default='Excellence in Islamic & Contemporary Education')
    email = models.EmailField(default='info@akmm.edu')
    phone = models.CharField(max_length=50, default='+1 (800) 555-AKMM')
    address = models.TextField(default='123 Education Way, Academic District')
    academic_year = models.CharField(max_length=50, default='2026-2027')
    logo = models.ImageField(upload_to='settings/', null=True, blank=True)

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, created = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return self.college_name
