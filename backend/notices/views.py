from rest_framework import viewsets, permissions
from .models import Notice
from .serializers import NoticeSerializer

class NoticeViewSet(viewsets.ModelViewSet):
    queryset = Notice.objects.all()
    serializer_class = NoticeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_queryset(self):
        qs = super().get_queryset()
        pinned = self.request.query_params.get('pinned', None)
        category = self.request.query_params.get('category', None)
        if pinned == 'true':
            qs = qs.filter(is_pinned=True)
        if category:
            qs = qs.filter(category__iexact=category)
        return qs
