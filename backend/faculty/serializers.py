from rest_framework import serializers
from .models import Faculty
from accounts.serializers import UserSerializer

class FacultySerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    full_name = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    username = serializers.SerializerMethodField()
    # Admin-visible login credentials (still available so admin can share them)
    login_username = serializers.SerializerMethodField()
    login_password = serializers.SerializerMethodField()

    class Meta:
        model = Faculty
        fields = [
            'id', 'user', 'user_details', 'username',
            'department', 'designation', 'qualification', 'joining_date',
            'full_name', 'email', 'phone',
            'login_username', 'login_password'
        ]

    def get_full_name(self, obj):
        name = obj.user.get_full_name()
        return name if name else obj.user.username

    def get_email(self, obj):
        return obj.user.email

    def get_phone(self, obj):
        return obj.user.phone

    def get_username(self, obj):
        return obj.user.username

    def _is_admin(self):
        request = self.context.get('request')
        return bool(request and getattr(request.user, 'is_staff', False))

    def get_login_username(self, obj):
        if self._is_admin():
            return obj.login_username or obj.user.username
        return None

    def get_login_password(self, obj):
        if self._is_admin():
            return obj.login_password
        return None

