import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import UserProfile, Rol, Cliente, Empresa

def fix_all_seed_users():
    print("--- FIX ALL START ---")
    
    # Asegurar Rol Cliente
    rol, _ = Rol.objects.get_or_create(nombre='Cliente')
    print(f"Rol 'Cliente' ID: {rol.id}")
    
    empresa = Empresa.objects.first()
    if not empresa:
        empresa = Empresa.objects.create(nombre="TuEmpresa", ruc="20100000001", telefono="5550000")

    users_data = [
        ("maria", "María", "Pérez", "maria@demo.com", "10000002"),
        ("carlos", "Carlos", "Rojas", "carlos@demo.com", "10000001"),
        ("luis", "Luis", "Fernández", "luis@demo.com", "10000003"),
    ]

    for username, first, last, email, doc_num in users_data:
        print(f"\nProcessing {username}...")
        u, created = User.objects.get_or_create(username=username)
        if created:
            u.set_password('cliente123')
            u.first_name = first
            u.last_name = last
            u.email = email
            u.save()
            print(f"  User created.")
        
        if not u.is_active:
            u.is_active = True
            u.save()
            print(f"  User activated.")

        profile, created = UserProfile.objects.get_or_create(user=u)
        if created or profile.rol != rol:
            profile.rol = rol
            profile.save()
            print(f"  UserProfile updated.")
        
        cliente, created = Cliente.objects.get_or_create(user=u)
        if created or not cliente.empresa:
            cliente.numero_documento = doc_num
            cliente.telefono = "70000000"
            cliente.empresa = empresa
            cliente.save()
            print(f"  Cliente entry updated.")
        else:
            print(f"  Cliente OK.")

    print("\n--- FIX ALL END ---")

if __name__ == "__main__":
    fix_all_seed_users()
