import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/reclamos_repository.dart';
import '../../data/models/reclamo.dart';
import '../auth/auth.dart';

class ReclamosState {
  final bool loading;
  final List<Reclamo> items;
  final String? error;

  const ReclamosState(
      {this.loading = false, this.items = const [], this.error});

  ReclamosState copyWith({bool? loading, List<Reclamo>? items, String? error}) {
    return ReclamosState(
      loading: loading ?? this.loading,
      items: items ?? this.items,
      error: error,
    );
  }
}

class ReclamosController extends StateNotifier<ReclamosState> {
  ReclamosController(this._repo, this._ref) : super(const ReclamosState());

  final ReclamosRepository _repo;
  final Ref _ref;

  Future<void> cargar() async {
    final me = _ref.read(authProvider).user;
    final clienteId = me?['cliente_id'] as int?;
    if (clienteId == null) {
      state =
          state.copyWith(error: 'Tu cuenta no está vinculada como Cliente.');
      return;
    }
    state = state.copyWith(loading: true, error: null);
    try {
      final list = await _repo.listarDeCliente(clienteId);
      state = state.copyWith(loading: false, items: list);
    } catch (e) {
      state = state.copyWith(loading: false, error: e.toString());
    }
  }

  Future<void> crear(
      {required String tipo, required String descripcion}) async {
    final me = _ref.read(authProvider).user;
    final clienteId = me?['cliente_id'] as int?;
    if (clienteId == null) throw Exception('No se encontró cliente_id.');

    await _repo.crear(
        clienteId: clienteId, tipo: tipo, descripcion: descripcion);
    await cargar();
  }
}

final reclamosRepoProvider = Provider((_) => ReclamosRepository());

final reclamosProvider =
    StateNotifierProvider<ReclamosController, ReclamosState>((ref) {
  final repo = ref.watch(reclamosRepoProvider);
  return ReclamosController(repo, ref);
});
