from rest_framework import serializers
from .models import Fee
from students.serializers import StudentSerializer

class FeeSerializer(serializers.ModelSerializer):
    student_details = StudentSerializer(source='student', read_only=True)
    due_amount = serializers.SerializerMethodField()

    class Meta:
        model = Fee
        fields = [
            'id', 'student', 'student_details', 'title', 'amount',
            'paid_amount', 'due_amount', 'due_date', 'status',
            'receipt_no', 'created_at'
        ]

    def get_due_amount(self, obj):
        return max(0, float(obj.amount) - float(obj.paid_amount))
