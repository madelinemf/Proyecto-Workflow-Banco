from rest_framework.views import APIView
from rest_framework.response import Response
from .models import SolicitudCredito
from rest_framework.permissions import AllowAny

class FixLuisView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        qs = SolicitudCredito.objects.filter(cliente__user__first_name__icontains='Luis')
        count = qs.count()
        qs.update(estado='EVALUADA')
        return Response({'status': 'ok', 'updated': count})
