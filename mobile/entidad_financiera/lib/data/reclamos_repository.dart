import 'package:dio/dio.dart';
import 'api_client.dart';
import 'models/reclamo.dart';

class ReclamosRepository {
  final Dio _dio = ApiClient.I.dio;

  Future<List<Reclamo>> listarDeCliente(int clienteId) async {
    final resp = await _dio.get(
      '/api/reclamos/',
      queryParameters: {'cliente': clienteId},
    );
    final raw = resp.data;
    final List listJson = raw is List ? raw : (raw['results'] as List);

    return listJson
        .map((e) => Reclamo.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<void> crear({
    required int clienteId,
    required String tipo, // ATENCION, PRODUCTO, SISTEMA, OTRO
    required String descripcion,
  }) async {
    await _dio.post('/api/reclamos/', data: {
      'cliente': clienteId,
      'tipo': tipo,
      'descripcion': descripcion,
    });
  }
}
