from rest_framework import serializers
from .models import Notice
from accounts.serializers import UserSerializer

class NoticeSerializer(serializers.ModelSerializer):
    created_by_details = UserSerializer(source='created_by', read_only=True)

    class Meta:
        model = Notice
        fields = ['id', 'title', 'content', 'category', 'is_pinned', 'created_at', 'created_by', 'created_by_details']
