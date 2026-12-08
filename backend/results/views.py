from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg
from .models import Result
from .serializers import ResultSerializer

class ResultViewSet(viewsets.ModelViewSet):
    queryset = Result.objects.all().select_related('student', 'student__user')
    serializer_class = ResultSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        student_id = self.request.query_params.get('student', None)
        semester = self.request.query_params.get('semester', None)
        course = self.request.query_params.get('course', self.request.query_params.get('department', None))

        if not self.request.user.is_staff and hasattr(self.request.user, 'student_profile'):
            qs = qs.filter(student=self.request.user.student_profile)
        elif student_id:
            qs = qs.filter(student_id=student_id)

        if semester:
            qs = qs.filter(semester=semester)
        if course:
            qs = qs.filter(student__course__iexact=course)

        return qs

    @action(detail=False, methods=['get'])
    def cgpa(self, request):
        qs = self.get_queryset()
        total_subjects = qs.count()
        if total_subjects == 0:
            return Response({'cgpa': 0.0, 'total_credits': 0, 'semesters': {}})

        avg_gpa = qs.aggregate(Avg('gpa'))['gpa__avg'] or 0.0
        cgpa = round(avg_gpa, 2)

        semester_breakdown = {}
        semesters = qs.values_list('semester', flat=True).distinct().order_by('semester')
        for sem in semesters:
            sem_qs = qs.filter(semester=sem)
            sem_gpa = round(sem_qs.aggregate(Avg('gpa'))['gpa__avg'] or 0.0, 2)
            semester_breakdown[f"Semester {sem}"] = {
                'gpa': sem_gpa,
                'count': sem_qs.count()
            }

        return Response({
            'cgpa': cgpa,
            'total_subjects': total_subjects,
            'semesters': semester_breakdown
        })
