from rest_framework import viewsets, permissions
from .models import Assignment
from .serializers import AssignmentSerializer

class AssignmentViewSet(viewsets.ModelViewSet):
    queryset = Assignment.objects.all()
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        dept = self.request.query_params.get('department', None)
        sem = self.request.query_params.get('semester', None)
        if dept:
            qs = qs.filter(department__iexact=dept)
        if sem:
            qs = qs.filter(semester=sem)
        return qs
