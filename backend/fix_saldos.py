import os
import sys
import django

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from api.models import PlanCuota

def fix_saldos():
    print("Corrigiendo saldos de cuotas...")
    # Actualizar todas las cuotas pendientes para que su saldo sea igual al monto de la cuota
    # Esto asume que no hay pagos parciales válidos que queramos conservar (dado que el usuario pidió resetear)
    cuotas = PlanCuota.objects.all()
    count = 0
    for c in cuotas:
        # Si el saldo es igual al saldo capital (que solía ser enorme o diferente a la cuota)
        # O simplemente reseteamos para asegurar consistencia
        c.saldo = c.cuota
        c.estado = 'PENDIENTE'
        c.fecha_pago = None
        c.save()
        count += 1
    
    print(f"✅ Se actualizaron {count} cuotas. Ahora el saldo es igual al monto de la cuota.")

if __name__ == '__main__':
    fix_saldos()
