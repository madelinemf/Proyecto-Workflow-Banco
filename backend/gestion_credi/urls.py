# gestion_credi/urls.py
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.shortcuts import redirect

# Importamos las vistas de Simple JWT para re-utilizar el login/refresh
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('', lambda request: redirect('api/')),
    path('admin/', admin.site.urls),

    # Djoser URLs (Contiene /users/me/, /users/, etc.)
    # Se incluirá bajo el prefijo 'api/'
    # path('api/', include('djoser.urls')),
    
    # Rutas de login/token que ya tenías con Simple JWT
    # ⚠️ Nota: Djoser también proporciona estas rutas, pero podemos dejar estas
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # API principal y otras aplicaciones
    path('api/', include('api.urls')),
    path('api/', include('bitacora.urls')),
]

# Media en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)