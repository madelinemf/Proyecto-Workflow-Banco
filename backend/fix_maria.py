import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from django.contrib.auth.models import User
from api.models import UserProfile, Rol, Cliente, Empresa

def fix_maria():
    print("--- FIX START ---")
    
    # 1. Asegurar User
    u, created = User.objects.get_or_create(username='maria')
    if created:
        print("User 'maria' created.")
        u.set_password('cliente123')
        u.first_name = 'María'
        u.last_name = 'Pérez'
        u.email = 'maria@demo.com'
        u.save()
    else:
        print("User 'maria' found.")
        
    # Asegurar is_active
    if not u.is_active:
        u.is_active = True
        u.save()
        print("User 'maria' activated.")

    # 2. Asegurar Rol
    rol, _ = Rol.objects.get_or_create(nombre='Cliente')
    print(f"Rol 'Cliente' ID: {rol.id}")

    # 3. Asegurar UserProfile
    profile, created = UserProfile.objects.get_or_create(user=u)
    if created or profile.rol != rol:
        profile.rol = rol
        profile.save()
        print("UserProfile linked/updated with Rol 'Cliente'.")
    else:
        print("UserProfile already has Rol 'Cliente'.")

    # 4. Asegurar Empresa (si existe alguna default, asignamos la 1ra)
    empresa = Empresa.objects.first()
    if not empresa:
        empresa = Empresa.objects.create(nombre="TuEmpresa", ruc="20100000001", telefono="5550000")
        print("Empresa created default.")
    
    u_empresa = getattr(u, 'empresa', None) # Si el User tiene FK a empresa
    # Revisar si los modelos tienen empresa
    # Cliente model tiene empresa usually
        
    # 5. Asegurar Cliente entry
    cliente, created = Cliente.objects.get_or_create(user=u)
    if created:
        cliente.numero_documento = "10000002"
        cliente.telefono = "999888777"
        cliente.empresa = empresa
        cliente.save()
        print("Cliente entry created.")
    else:
        # Asegurar empresa
        if not cliente.empresa:
            cliente.empresa = empresa
            cliente.save()
            print("Cliente empresa updated.")
        print("Cliente entry found.")

    print("--- FIX END ---")

if __name__ == "__main__":
    fix_maria()
