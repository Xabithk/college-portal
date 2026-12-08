from rest_framework import serializers
from .models import Result
from students.serializers import StudentSerializer

class ResultSerializer(serializers.ModelSerializer):
    student_details = StudentSerializer(source='student', read_only=True)
    total_marks = serializers.ReadOnlyField()

    class Meta:
        model = Result
        fields = [
            'id', 'student', 'student_details', 'subject', 'semester',
            'internal_marks', 'external_marks', 'total_marks', 'grade', 'gpa'
        ]
