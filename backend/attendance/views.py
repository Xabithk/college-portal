from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Q
from datetime import date
from .models import Attendance
from .serializers import AttendanceSerializer

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all().select_related('student', 'student__user')
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        student_id = self.request.query_params.get('student', None)
        date = self.request.query_params.get('date', None)
        subject = self.request.query_params.get('subject', None)
        course = self.request.query_params.get('course', self.request.query_params.get('department', None))

        if not self.request.user.is_staff and hasattr(self.request.user, 'student_profile'):
            qs = qs.filter(student=self.request.user.student_profile)
        elif student_id:
            qs = qs.filter(student_id=student_id)

        if date:
            qs = qs.filter(date=date)
        if subject:
            qs = qs.filter(subject__icontains=subject)
        if course:
            qs = qs.filter(student__course__iexact=course)

        return qs

    @action(detail=False, methods=['get'])
    def analytics(self, request):
        qs = self.get_queryset()
        total = qs.count()
        present = qs.filter(status='P').count()
        absent = qs.filter(status='A').count()
        late = qs.filter(status='L').count()
        half_day = qs.filter(status='H').count()

        percentage = round(((present + (late * 0.5) + (half_day * 0.5)) / total * 100), 2) if total > 0 else 100.0

        subject_data = []
        subjects = qs.values_list('subject', flat=True).distinct()
        for subj in subjects:
            subj_qs = qs.filter(subject=subj)
            s_total = subj_qs.count()
            s_p = subj_qs.filter(status='P').count()
            s_pct = round((s_p / s_total * 100), 1) if s_total > 0 else 100.0
            subject_data.append({
                'subject': subj,
                'total': s_total,
                'present': s_p,
                'percentage': s_pct
            })

        return Response({
            'total_classes': total,
            'present': present,
            'absent': absent,
            'late': late,
            'half_day': half_day,
            'percentage': percentage,
            'subject_breakdown': subject_data
        })

    @action(detail=False, methods=['post'])
    def mark_all_present(self, request):
        """Mark all students as Present for the given subject and date."""
        from students.models import Student
        subject = request.data.get('subject', '')
        date_str = request.data.get('date', None)
        course = request.data.get('course', request.data.get('department', None))

        if not subject:
            return Response({'detail': 'subject is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            att_date = date.fromisoformat(date_str) if date_str else date.today()
        except ValueError:
            return Response({'detail': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        students = Student.objects.all()
        if course:
            students = students.filter(course__iexact=course)
        created_count = 0
        already_present = 0
        for student in students:
            _, created = Attendance.objects.get_or_create(
                student=student,
                subject=subject,
                date=att_date,
                defaults={'status': 'P'}
            )
            if created:
                created_count += 1
            else:
                already_present += 1

        return Response({
            'message': f'Marked {created_count} students present for "{subject}" on {att_date}',
            'created': created_count,
            'already_present': already_present,
            'subject': subject,
            'date': str(att_date),
        })
