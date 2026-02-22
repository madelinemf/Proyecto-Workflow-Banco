import os
import django
import sys

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import UserProfile, Rol, Cliente
from api.serializers import UserDetailSerializer
from rest_framework.renderers import JSONRenderer

def debug_list_view():
    print("--- DEBUG VIEW LIST START ---")
    
    # 1. Simular QuerySet original
    qs = User.objects.all()
    print(f"Total Users: {qs.count()}")
    
    # 2. Buscar a maria specifically
    try:
        maria = qs.get(username='maria')
        print(f"\n[DB Check]")
        print(f"User: {maria.username}")
        print(f"  ID: {maria.id}")
        print(f"  Active: {maria.is_active}")
        print(f"  Names: '{maria.first_name}' '{maria.last_name}'")
        
        if hasattr(maria, 'userprofile'):
            print(f"  Profile: {maria.userprofile} (Rol: {maria.userprofile.rol})")
        else:
            print(f"  Profile: MISSING")
            
        # Simular Serializer
        ser = UserDetailSerializer(maria)
        d = ser.data
        
        with open('debug_result.txt', 'w', encoding='utf-8') as f:
            f.write(f"username:   {d.get('username')}\n")
            f.write(f"first_name: {d.get('first_name')}\n")
            f.write(f"last_name:  {d.get('last_name')}\n")
            f.write(f"rol_nombre: {d.get('rol_nombre')}\n")
            f.write(f"is_active:  {d.get('is_active')}\n")
            f.write(f"rol_id:     {d.get('rol_id')}\n")
            
        print("Debug written to debug_result.txt")

        
    except User.DoesNotExist:
        print("User maria not found in DB.")

    print("--- DEBUG VIEW LIST END ---")

if __name__ == "__main__":
    debug_list_view()
