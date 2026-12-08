from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import date, timedelta

from students.models import Student
from faculty.models import Faculty
from attendance.models import Attendance
from results.models import Result
from fees.models import Fee
from library.models import LibraryBook, BorrowRecord
from notices.models import Notice
from assignments.models import Assignment
from gallery.models import GalleryItem
from events.models import Event
from settings_app.models import CollegeSettings

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial data for AKMM Islamic College portal'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting data seeding process...'))

        # 1. Settings
        settings = CollegeSettings.load()
        settings.college_name = "AKMM Islamic College"
        settings.tagline = "Empowering Minds with Faith & Knowledge"
        settings.email = "admin@akmm.edu"
        settings.phone = "+1 (800) 555-AKMM"
        settings.address = "123 Quran & Science Blvd, Knowledge City"
        settings.academic_year = "2026-2027"
        settings.save()
        self.stdout.write('[OK] College Settings initialized')

        # 2. Admin User
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@akmm.edu',
                'first_name': 'System',
                'last_name': 'Administrator',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'phone': '+1 555-0000'
            }
        )
        if created:
            admin_user.set_password('admin@321')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS('[OK] Admin user created: username="admin", password="admin@321"'))
        else:
            self.stdout.write('[OK] Admin user already exists')

        # 3. Faculty Users & Profiles
        f2_user, _ = User.objects.get_or_create(
            username='prof_sabith',
            defaults={
                'email': 'prof.sabith@akmm.edu',
                'first_name': 'Prof. Sabith',
                'last_name': 'Siddiqui',
                'role': 'admin',
                'is_staff': True,
                'phone': '+1 555-2002'
            }
        )
        f2_user.set_password('faculty123')
        f2_user.save()

        Faculty.objects.get_or_create(
            user=f2_user,
            defaults={
                'department': 'Computer Science',
                'designation': 'Head of Department',
                'qualification': 'Ph.D. in Computer Science',
                'joining_date': date(2020, 1, 10),
                'login_username': 'prof_sabith',
                'login_password': 'faculty123'
            }
        )
        # Backfill login credentials for any existing faculty rows without them
        from faculty.models import Faculty as FacModel
        for fac in FacModel.objects.all():
            if not fac.login_username:
                fac.login_username = fac.user.username
            if not fac.login_password:
                fac.login_password = 'faculty123'
            fac.save()
        self.stdout.write('[OK] Faculty profiles created')

        # 4. Students
        s1_user, _ = User.objects.get_or_create(
            username='student',
            defaults={
                'email': 'student@akmm.edu',
                'first_name': 'Ahmad',
                'last_name': 'Hassan',
                'role': 'student',
                'is_staff': False,
                'phone': '+1 555-1001'
            }
        )
        s1_user.set_password('student123')
        s1_user.save()

        s1, _ = Student.objects.get_or_create(
            user=s1_user,
            defaults={
                'roll_no': 'AKMM2026001',
                'course': 'Higher Secondary 1',
                'batch': '2026-2027',
                'semester': 1,
                'dob': date(2003, 5, 14),
                'address': '45 Peace Avenue, Green Quarter',
                'guardian_name': 'Hassan Ali',
                'guardian_phone': '+1 555-0101'
            }
        )

        s2_user, _ = User.objects.get_or_create(
            username='fatima',
            defaults={
                'email': 'fatima@akmm.edu',
                'first_name': 'Fatima',
                'last_name': 'Zahra',
                'role': 'student',
                'is_staff': False,
                'phone': '+1 555-1002'
            }
        )
        s2_user.set_password('student123')
        s2_user.save()

        s2, _ = Student.objects.get_or_create(
            user=s2_user,
            defaults={
                'roll_no': 'AKMM2026002',
                'course': 'Higher Secondary 2',
                'batch': '2026-2027',
                'semester': 2,
                'dob': date(2004, 3, 22),
                'address': '78 Crescent Road, City Center',
                'guardian_name': 'Zahra Khan',
                'guardian_phone': '+1 555-0102'
            }
        )
        self.stdout.write('[OK] Sample Students created: "student" and "fatima" (password: "student123")')

        # 5. Attendance
        today = date.today()
        subjects_s1 = ['Hadith Sciences', 'Fiqh & Usul', 'Quranic Arabic', 'Islamic History']
        subjects_s2 = ['Data Structures', 'Database Systems', 'Linear Algebra', 'Web Development']

        for i in range(10):
            past_date = today - timedelta(days=i)
            # Student 1
            Attendance.objects.get_or_create(
                student=s1,
                subject=subjects_s1[i % len(subjects_s1)],
                date=past_date,
                defaults={'status': 'P' if i % 4 != 3 else 'A'}
            )
            # Student 2
            Attendance.objects.get_or_create(
                student=s2,
                subject=subjects_s2[i % len(subjects_s2)],
                date=past_date,
                defaults={'status': 'P' if i % 5 != 0 else 'L'}
            )
        self.stdout.write('[OK] Attendance records created')

        # 6. Results
        Result.objects.get_or_create(
            student=s1, subject='Hadith Sciences', semester=1,
            defaults={'internal_marks': 28, 'external_marks': 65, 'grade': 'A+', 'gpa': 4.0}
        )
        Result.objects.get_or_create(
            student=s1, subject='Fiqh & Usul', semester=1,
            defaults={'internal_marks': 25, 'external_marks': 60, 'grade': 'A', 'gpa': 3.75}
        )
        Result.objects.get_or_create(
            student=s1, subject='Quranic Arabic', semester=1,
            defaults={'internal_marks': 29, 'external_marks': 67, 'grade': 'A+', 'gpa': 4.0}
        )

        Result.objects.get_or_create(
            student=s2, subject='Data Structures', semester=1,
            defaults={'internal_marks': 27, 'external_marks': 63, 'grade': 'A', 'gpa': 3.8}
        )
        Result.objects.get_or_create(
            student=s2, subject='Database Systems', semester=2,
            defaults={'internal_marks': 26, 'external_marks': 58, 'grade': 'B+', 'gpa': 3.5}
        )
        self.stdout.write('[OK] Results created')

        # 7. Fees
        Fee.objects.get_or_create(
            student=s1, title='Fall 2024 Tuition Fee',
            defaults={
                'amount': 1500.00,
                'paid_amount': 1500.00,
                'due_date': today + timedelta(days=30),
                'status': 'Paid'
            }
        )
        Fee.objects.get_or_create(
            student=s1, title='Library & Tech Fee',
            defaults={
                'amount': 250.00,
                'paid_amount': 100.00,
                'due_date': today + timedelta(days=15),
                'status': 'Partial'
            }
        )
        Fee.objects.get_or_create(
            student=s2, title='Spring 2025 Semester Fee',
            defaults={
                'amount': 1800.00,
                'paid_amount': 0.00,
                'due_date': today + timedelta(days=20),
                'status': 'Pending'
            }
        )
        self.stdout.write('[OK] Fee records created')

        # 8. Library
        b1, _ = LibraryBook.objects.get_or_create(
            isbn='978-0123456789',
            defaults={
                'title': 'Sahih al-Bukhari (English Translation)',
                'author': 'Imam Al-Bukhari',
                'category': 'Hadith',
                'copies_available': 4,
                'total_copies': 5
            }
        )
        b2, _ = LibraryBook.objects.get_or_create(
            isbn='978-0987654321',
            defaults={
                'title': 'Introduction to Algorithms',
                'author': 'Cormen, Leiserson, Rivest',
                'category': 'Computer Science',
                'copies_available': 2,
                'total_copies': 3
            }
        )
        b3, _ = LibraryBook.objects.get_or_create(
            isbn='978-1122334455',
            defaults={
                'title': 'The Sealed Nectar (Ar-Raheeq Al-Makhtum)',
                'author': 'Safiur Rahman Mubarakpuri',
                'category': 'Seerah',
                'copies_available': 6,
                'total_copies': 6
            }
        )

        BorrowRecord.objects.get_or_create(
            book=b1, student=s1,
            defaults={
                'issue_date': today - timedelta(days=7),
                'due_date': today + timedelta(days=7),
                'status': 'Borrowed'
            }
        )
        self.stdout.write('[OK] Library books and borrow records created')

        # 9. Notices
        Notice.objects.get_or_create(
            title='Mid-Term Examination Schedule - Fall 2024',
            defaults={
                'content': 'The Mid-Term examinations for all undergraduate programs will commence from next Monday. Please review the detailed timetable in your portal.',
                'category': 'Exam',
                'is_pinned': True,
                'created_by': admin_user
            }
        )
        Notice.objects.get_or_create(
            title='Annual Quran Recitation Competition',
            defaults={
                'content': 'Registration is now open for the Annual Quran Recitation & Tajweed Competition. Cash prizes and certificates will be awarded to top winners.',
                'category': 'Event',
                'is_pinned': True,
                'created_by': admin_user
            }
        )
        Notice.objects.get_or_create(
            title='Campus Library Timings Extended for Exam Season',
            defaults={
                'content': 'To assist students preparing for exams, the central library will remain open until 10:00 PM on weekdays.',
                'category': 'General',
                'is_pinned': False,
                'created_by': admin_user
            }
        )
        self.stdout.write('[OK] Notices created')

        # 10. Assignments
        Assignment.objects.get_or_create(
            title='Hadith Methodology Analysis Paper',
            subject='Hadith Sciences',
            defaults={
                'department': 'Islamic Studies',
                'semester': 1,
                'description': 'Submit a 1500-word critical analysis of Isnad verification techniques in classical Hadith literature.',
                'due_date': today + timedelta(days=10),
                'created_by': f2_user
            }
        )
        Assignment.objects.get_or_create(
            title='Binary Search Tree Implementation in Python',
            subject='Data Structures',
            defaults={
                'department': 'Computer Science',
                'semester': 2,
                'description': 'Implement BST with insertion, deletion, and in-order traversal. Include unit tests.',
                'due_date': today + timedelta(days=5),
                'created_by': f2_user
            }
        )
        self.stdout.write('[OK] Assignments created')

        # 11. Gallery Items
        GalleryItem.objects.get_or_create(
            title='AKMM Main Campus Mosque',
            defaults={
                'category': 'Campus',
                'image_url': 'https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=800&q=80',
                'caption': 'Beautiful view of the central mosque during sunset.'
            }
        )
        GalleryItem.objects.get_or_create(
            title='Annual Convocation Ceremony 2024',
            defaults={
                'category': 'Events',
                'image_url': 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80',
                'caption': 'Celebrating our graduating batch of Islamic & Modern Sciences.'
            }
        )
        GalleryItem.objects.get_or_create(
            title='Central Digital Library Hall',
            defaults={
                'category': 'Academics',
                'image_url': 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80',
                'caption': 'State of the art study space equipped with 50,000+ digital and physical volumes.'
            }
        )
        self.stdout.write('[OK] Gallery items created')

        # 12. Events
        Event.objects.get_or_create(
            title='International Seminar on Islamic Ethics in AI',
            defaults={
                'description': 'Guest lecture by distinguished scholars discussing ethics, technology, and Islamic principles.',
                'event_date': timezone.now() + timedelta(days=14),
                'location': 'Grand Auditorium, Block A',
                'category': 'Academic'
            }
        )
        Event.objects.get_or_create(
            title='Inter-College Sports Tournament',
            defaults={
                'description': 'Football, Cricket, and Table Tennis competitions across all departments.',
                'event_date': timezone.now() + timedelta(days=25),
                'location': 'AKMM Sports Complex',
                'category': 'Sports'
            }
        )
        self.stdout.write('[OK] Events created')

        self.stdout.write(self.style.SUCCESS('\nDatabase seeding completed successfully!'))
