from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from datetime import date
from calendar import monthrange
from .models import Fee
from .serializers import FeeSerializer

class FeeViewSet(viewsets.ModelViewSet):
    queryset = Fee.objects.all().select_related('student', 'student__user').order_by('-created_at')
    serializer_class = FeeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        student_id = self.request.query_params.get('student', None)
        status_param = self.request.query_params.get('status', None)
        course = self.request.query_params.get('course', self.request.query_params.get('department', None))

        if not self.request.user.is_staff and hasattr(self.request.user, 'student_profile'):
            qs = qs.filter(student=self.request.user.student_profile)
        elif student_id:
            qs = qs.filter(student_id=student_id)

        if status_param:
            qs = qs.filter(status__iexact=status_param)
        if course:
            qs = qs.filter(student__course__iexact=course)

        return qs

    @action(detail=False, methods=['post'])
    def generate_monthly_fees(self, request):
        """Generate ₹3000 'College Monthly Fees' for all students for the current month."""
        from students.models import Student
        today = date.today()
        month_start = today.replace(day=1)
        # Last day of current month
        last_day = monthrange(today.year, today.month)[1]
        month_end = today.replace(day=last_day)
        month_label = today.strftime('%B %Y')

        students = Student.objects.all()
        created_count = 0
        for student in students:
            _, created = Fee.objects.get_or_create(
                student=student,
                title=f"College Monthly Fees - {month_label}",
                due_date=month_end,
                defaults={
                    'amount': 3000.00,
                    'paid_amount': 0.00,
                    'status': 'Pending',
                }
            )
            if created:
                created_count += 1

        return Response({
            'message': f'Monthly fees generated for {created_count} students for {month_label}',
            'created': created_count,
            'month': month_label,
            'amount': 3000.00,
        })
