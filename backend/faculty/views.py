from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import Faculty
from .serializers import FacultySerializer

User = get_user_model()

class FacultyViewSet(viewsets.ModelViewSet):
    queryset = Faculty.objects.all().select_related('user')
    serializer_class = FacultySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        return ctx

    def get_queryset(self):
        qs = super().get_queryset()
        dept = self.request.query_params.get('department', None)
        if dept:
            qs = qs.filter(department__iexact=dept)
        return qs

    def create(self, request, *args, **kwargs):
        data = request.data
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', 'faculty123')
        first_name = data.get('first_name', '')
        last_name = data.get('last_name', '')
        phone = data.get('phone', '')

        # Create the underlying User account
        if User.objects.filter(username=username).exists():
            return Response({'detail': 'Username already in use. Choose another.'}, status=status.HTTP_400_BAD_REQUEST)
        if User.objects.filter(email=email).exists():
            return Response({'detail': 'Email already registered.'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            phone=phone,
            role='admin',
            is_staff=True
        )

        faculty = Faculty.objects.create(
            user=user,
            department=data.get('department', 'Islamic Studies'),
            designation=data.get('designation', 'Assistant Professor'),
            qualification=data.get('qualification', ''),
            joining_date=data.get('joining_date', None) or None,
            login_username=username,
            login_password=password,
        )

        serializer = self.get_serializer(faculty)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        data = request.data

        # Update user account fields
        user = instance.user
        user.first_name = data.get('first_name', user.first_name)
        user.last_name = data.get('last_name', user.last_name)
        user.email = data.get('email', user.email)
        user.phone = data.get('phone', user.phone)

        new_password = data.get('password', '')
        if new_password:
            user.set_password(new_password)
            instance.login_password = new_password

        new_username = data.get('username', '')
        if new_username and new_username != user.username:
            if User.objects.filter(username=new_username).exclude(pk=user.pk).exists():
                return Response({'detail': 'Username already in use.'}, status=status.HTTP_400_BAD_REQUEST)
            user.username = new_username
            instance.login_username = new_username

        user.save()

        # Update faculty fields
        instance.department = data.get('department', instance.department)
        instance.designation = data.get('designation', instance.designation)
        instance.qualification = data.get('qualification', instance.qualification)
        instance.joining_date = data.get('joining_date', instance.joining_date) or None
        if not instance.login_username:
            instance.login_username = user.username
        instance.save()

        serializer = self.get_serializer(instance)
        return Response(serializer.data)

