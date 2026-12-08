from django.db import models
from students.models import Student

class Result(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='results')
    subject = models.CharField(max_length=100)
    semester = models.IntegerField(default=1)
    internal_marks = models.FloatField(default=0)
    external_marks = models.FloatField(default=0)
    grade = models.CharField(max_length=5, default='A')
    gpa = models.FloatField(default=4.0)

    class Meta:
        ordering = ['semester', 'subject']

    @property
    def total_marks(self):
        return self.internal_marks + self.external_marks

    def __str__(self):
        return f"{self.student.roll_no} - {self.subject} (Sem {self.semester}): {self.grade}"
