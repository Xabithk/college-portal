from rest_framework import serializers
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    student_profile = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'role', 'phone', 'profile_pic', 'is_staff', 'student_profile']

    def get_student_profile(self, obj):
        if hasattr(obj, 'student_profile'):
            sp = obj.student_profile
            return {
                'id': sp.id,
                'roll_no': sp.roll_no,
                'course': sp.course,
                'batch': sp.batch,
                'semester': sp.semester,
                'dob': str(sp.dob) if sp.dob else None,
                'address': sp.address,
                'guardian_name': sp.guardian_name,
                'guardian_phone': sp.guardian_phone,
            }
        return None

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    secret_code = serializers.CharField(write_only=True, required=False, allow_blank=True)
    roll_no = serializers.CharField(write_only=True, required=False, allow_blank=True)
    course = serializers.CharField(write_only=True, required=False, allow_blank=True)
    department = serializers.CharField(write_only=True, required=False, allow_blank=True)
    batch = serializers.CharField(write_only=True, required=False, allow_blank=True)
    semester = serializers.IntegerField(write_only=True, required=False, default=1)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role', 'phone', 'secret_code', 'roll_no', 'course', 'department', 'batch', 'semester']

    def validate(self, attrs):
        role = attrs.get('role', 'student')
        secret_code = attrs.get('secret_code', '')

        if role == 'admin':
            if secret_code != '364':
                raise serializers.ValidationError({'secret_code': 'Invalid admin secret code. Enter "364" to register as admin.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('secret_code', None)
        roll_no = validated_data.pop('roll_no', None)
        course = validated_data.pop('course', None) or validated_data.pop('department', 'Higher Secondary 1') or 'Higher Secondary 1'
        batch = validated_data.pop('batch', '2026-2027')
        semester = validated_data.pop('semester', 1)

        role = validated_data.get('role', 'student')
        is_staff = (role == 'admin')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=role,
            phone=validated_data.get('phone', ''),
            is_staff=is_staff
        )

        if role == 'student':
            from students.models import Student
            student_roll = roll_no or f"AKMM{user.id:04d}"
            Student.objects.create(
                user=user,
                roll_no=student_roll,
                course=course,
                batch=batch,
                semester=semester
            )

        return user

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data
