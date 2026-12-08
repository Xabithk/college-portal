from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/students/', include('students.urls')),
    path('api/faculty/', include('faculty.urls')),
    path('api/attendance/', include('attendance.urls')),
    path('api/results/', include('results.urls')),
    path('api/fees/', include('fees.urls')),
    path('api/library/', include('library.urls')),
    path('api/notices/', include('notices.urls')),
    path('api/assignments/', include('assignments.urls')),
    path('api/gallery/', include('gallery.urls')),
    path('api/events/', include('events.urls')),
    path('api/settings/', include('settings_app.urls')),
    path('api/wallet/', include('wallet.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
