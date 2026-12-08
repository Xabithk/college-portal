from django.db import models
from django.conf import settings

class Faculty(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='faculty_profile')
    department = models.CharField(max_length=100)
    designation = models.CharField(max_length=100, default='Assistant Professor')
    qualification = models.CharField(max_length=200, blank=True, null=True)
    joining_date = models.DateField(null=True, blank=True)
    # Plaintext login credentials (admin-visible only, for sharing with faculty)
    login_username = models.CharField(max_length=150, blank=True, null=True)
    login_password = models.CharField(max_length=128, blank=True, null=True)

    def __str__(self):
        return f"{self.user.get_full_name() or self.user.username} ({self.designation})"
