from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

admin.site.site_header  = 'PaperVault Admin'
admin.site.site_title   = 'PaperVault'
admin.site.index_title  = 'Welcome to PaperVault Admin Panel'

def home(request):
    return JsonResponse({"message": "PaperVault API Running 🚀"})

urlpatterns = [
    path('', home),
    path('admin/', admin.site.urls),
    path('api/auth/',        include('users.urls')),
    path('api/papers/',      include('papers.urls')),
    path('api/examiner/',    include('examiner.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)