import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import UserProfile, Rol, Cliente

def check_maria():
    print("--- DIAGNOSTIC START ---")
    try:
        u = User.objects.get(username='maria')
        print(f"User found: {u.username} (ID: {u.id})")
        print(f"  Email: {u.email}")
        print(f"  Is Active: {u.is_active}")
        
        # Check Profile
        try:
            profile = UserProfile.objects.get(user=u)
            print(f"  UserProfile found: ID {profile.id}")
            if profile.rol:
                print(f"    Rol: {profile.rol.nombre} (ID: {profile.rol.id})")
            else:
                print("    Rol: None")
        except UserProfile.DoesNotExist:
            print("  FAIL: UserProfile does NOT exist.")

        # Check Cliente
        try:
            cliente = Cliente.objects.get(user=u)
            print(f"  Cliente found: ID {cliente.id}")
        except Cliente.DoesNotExist:
            print("  FAIL: Cliente entry does NOT exist.")

    except User.DoesNotExist:
        print("FAIL: User 'maria' does not exist.")
    
    # Check Roles available
    print("--- ROLES ---")
    for r in Rol.objects.all():
        print(f"  Rol: {r.nombre} (ID: {r.id})")

    print("--- DIAGNOSTIC END ---")

if __name__ == "__main__":
    check_maria()
