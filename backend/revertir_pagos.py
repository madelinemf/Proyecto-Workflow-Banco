import os
import sys
import django

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from api.models import TransaccionPago, PlanCuota

def revertir():
    print("Revirtiendo todos los pagos activos...")
    # Obtenemos todas las transacciones
    txs = TransaccionPago.objects.all()
    count = 0
    for tx in txs:
        try:
            c = tx.cuota
            print(f"Revirtiendo pago de Cuota #{c.nro_cuota}...")
            
            # Resetear la cuota a su estado original
            # Asumimos que si se revierte, se debe todo el monto original de la cuota
            c.saldo = c.cuota 
            c.estado = 'PENDIENTE'
            c.fecha_pago = None
            c.save()
            
            # Borrar la transacción
            tx.delete()
            count += 1
        except Exception as e:
            print(f"Error revirtiendo tx {tx.id}: {e}")
            
    print(f"✅ Listo. Se han eliminado {count} pagos y las cuotas están como PENDIENTES.")

if __name__ == "__main__":
    revertir()
