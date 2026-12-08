from rest_framework import serializers
from .models import Student
from accounts.serializers import UserSerializer
from django.contrib.auth import get_user_model

User = get_user_model()

class StudentSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    full_name = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = [
            'id', 'user', 'user_details', 'roll_no', 'course', 'batch',
            'semester', 'dob', 'address', 'guardian_name', 'guardian_phone',
            'full_name', 'email', 'phone', 'created_at'
        ]

    def get_full_name(self, obj):
        name = obj.user.get_full_name()
        return name if name else obj.user.username

    def get_email(self, obj):
        return obj.user.email

    def get_phone(self, obj):
        return obj.user.phone
