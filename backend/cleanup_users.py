import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from django.contrib.auth.models import User

def cleanup_users():
    keep_users = ['admin', 'maria', 'carlos', 'luis']
    print(f"--- CLEANUP START ---")
    print(f"Keeping users: {keep_users}")
    
    users = User.objects.all()
    count = 0
    for u in users:
        if u.username not in keep_users:
            print(f"Deleting user: {u.username} (ID: {u.id})")
            u.delete()
            count += 1
        else:
            print(f"Keeping user: {u.username}")

    print(f"--- CLEANUP END ---")
    print(f"Total deleted: {count}")

if __name__ == "__main__":
    cleanup_users()
