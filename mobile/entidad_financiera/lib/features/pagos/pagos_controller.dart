import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../data/api_client.dart';
import '../../data/pagos_repository.dart';
import '../../data/models/pago.dart';

final pagosRepositoryProvider = Provider<PagosRepository>((ref) {
  return PagosRepository(ref.watch(apiClientProvider));
});

final pagosControllerProvider =
    StateNotifierProvider<PagosController, AsyncValue<List<Cuota>>>((ref) {
  return PagosController(ref.watch(pagosRepositoryProvider));
});

class PagosController extends StateNotifier<AsyncValue<List<Cuota>>> {
  final PagosRepository _repo;

  PagosController(this._repo) : super(const AsyncValue.loading()) {
    fetchCuotas();
  }

  Future<void> fetchCuotas() async {
    state = const AsyncValue.loading();
    try {
      final cuotas = await _repo.getCuotasPendientes();
      state = AsyncValue.data(cuotas);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<bool> pagarCuota({
    required String cuotaId,
    required double monto,
    required String metodo,
    String? referencia,
    String? observacion,
  }) async {
    try {
      await _repo.pagarCuota(
        cuotaId: cuotaId,
        monto: monto,
        metodo: metodo,
        referencia: referencia,
        observacion: observacion,
      );
      // Recargar la lista después de pagar
      await fetchCuotas();
      return true;
    } catch (e) {
      return false;
    }
  }
}
