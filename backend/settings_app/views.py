from rest_framework import views, permissions, status
from rest_framework.response import Response
from .models import CollegeSettings
from .serializers import CollegeSettingsSerializer

class CollegeSettingsView(views.APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        settings_obj = CollegeSettings.load()
        serializer = CollegeSettingsSerializer(settings_obj)
        return Response(serializer.data)

    def patch(self, request):
        if not request.user.is_staff:
            return Response({'detail': 'Only admin users can modify settings'}, status=status.HTTP_403_FORBIDDEN)
        settings_obj = CollegeSettings.load()
        serializer = CollegeSettingsSerializer(settings_obj, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
