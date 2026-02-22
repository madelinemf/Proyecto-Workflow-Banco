import os
import sys
import django

# Setup Django environment
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'gestion_credi.settings')
django.setup()

from api.models import TransaccionPago, PlanCuota

def revertir_pagos():
    print("Iniciando reversión de pagos...")
    transacciones = TransaccionPago.objects.all().select_related('cuota')
    
    count = 0
    for t in transacciones:
        cuota = t.cuota
        print(f"Revirtiendo transacción {t.id} - Cuota {cuota.nro_cuota} - Monto: {t.monto}")
        
        # Restaurar saldo
        cuota.saldo = float(cuota.saldo) + float(t.monto)
        
        # Restaurar estado
        cuota.estado = 'PENDIENTE'
        cuota.fecha_pago = None
        
        # Corrección por si el saldo flotante excede ligeramente
        if cuota.saldo > float(cuota.cuota):
            cuota.saldo = float(cuota.cuota)
            
        cuota.save()
        t.delete()
        count += 1
        
    print(f"✅ Se han revertido y eliminado {count} pagos exitosamente.")

if __name__ == '__main__':
    revertir_pagos()
