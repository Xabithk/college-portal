from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Student
from .serializers import StudentSerializer

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all().select_related('user').order_by('-created_at')
    serializer_class = StudentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get('search', None)
        course = self.request.query_params.get('course', self.request.query_params.get('department', None))
        semester = self.request.query_params.get('semester', None)

        if search:
            qs = qs.filter(
                roll_no__icontains=search
            ) | qs.filter(
                user__first_name__icontains=search
            ) | qs.filter(
                user__last_name__icontains=search
            ) | qs.filter(
                user__username__icontains=search
            )
        if course:
            qs = qs.filter(course__iexact=course)
        if semester:
            qs = qs.filter(semester=semester)

        # If non-staff student user is making request, limit to their own profile unless admin
        if not self.request.user.is_staff and self.action == 'list':
            # Keep list accessible or filtered
            pass

        return qs
