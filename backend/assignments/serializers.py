from rest_framework import serializers
from .models import Assignment
from accounts.serializers import UserSerializer

class AssignmentSerializer(serializers.ModelSerializer):
    created_by_details = UserSerializer(source='created_by', read_only=True)

    class Meta:
        model = Assignment
        fields = [
            'id', 'title', 'subject', 'department', 'semester',
            'description', 'due_date', 'file', 'created_at',
            'created_by', 'created_by_details'
        ]
