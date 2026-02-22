import 'api_client.dart';
import 'models/pago.dart';

class PagosRepository {
  final ApiClient _api;

  PagosRepository(this._api);

  Future<List<Cuota>> getCuotasPendientes() async {
    final response = await _api.get('/api/pagos/cuotas-pendientes/');
    final List list = response.data;
    return list.map((e) => Cuota.fromJson(e)).toList();
  }

  Future<void> pagarCuota({
    required String cuotaId,
    required double monto,
    required String metodo,
    String? referencia,
    String? observacion,
  }) async {
    await _api.post('/api/pagos/registrar-manual/', {
      'cuota_id': cuotaId,
      'monto': monto,
      'metodo': metodo,
      'referencia': referencia,
      'observacion': observacion,
    });
  }
}
