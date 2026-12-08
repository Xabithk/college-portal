from rest_framework import serializers
from .models import CollegeSettings

class CollegeSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CollegeSettings
        fields = '__all__'
