import os
import sys
import django

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import Empresa, SolicitudCredito

def check():
    print("--- DIAGNOSTICO DE USUARIOS Y EMPRESAS ---")
    users = User.objects.all()
    for u in users:
        perfil = getattr(u, 'perfil', None)
        empresa_id = perfil.empresa_id if perfil else "NO PERFIL"
        print(f"User: {u.username} | Superuser: {u.is_superuser} | Empresa ID: {empresa_id}")
    
    print("\n--- EMPRESAS ---")
    empresas = Empresa.objects.all()
    if not empresas.exists():
        print("CRITICO: No hay ninguna empresa en la BD.")
    for e in empresas:
        print(f"ID: {e.id} | Nombre: {e.nombre}")

    print("\n--- SOLICITUDES RECIENTES ---")
    sols = SolicitudCredito.objects.all().order_by('-created_at')[:5]
    for s in sols:
        print(f"ID: {s.id} | Estado: {s.estado}")

if __name__ == "__main__":
    check()
