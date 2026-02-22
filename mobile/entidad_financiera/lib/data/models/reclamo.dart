class Reclamo {
  final int id;
  final int cliente;
  final String clienteNombre;
  final String tipo;
  final String descripcion;
  final String estado;
  final String? resolucion;
  final DateTime fechaCreacion;
  final DateTime? fechaResolucion;

  Reclamo({
    required this.id,
    required this.cliente,
    required this.clienteNombre,
    required this.tipo,
    required this.descripcion,
    required this.estado,
    this.resolucion,
    required this.fechaCreacion,
    this.fechaResolucion,
  });

  factory Reclamo.fromJson(Map<String, dynamic> json) {
    return Reclamo(
      id: json['id'],
      cliente: json['cliente'] ?? 0,
      clienteNombre: json['cliente_nombre'] ?? '',
      tipo: json['tipo'] ?? '',
      descripcion: json['descripcion'] ?? '',
      estado: json['estado'] ?? '',
      resolucion: json['resolucion'],
      fechaCreacion:
          DateTime.tryParse(json['fecha_creacion'] ?? '') ?? DateTime.now(),
      fechaResolucion: json['fecha_resolucion'] != null
          ? DateTime.tryParse(json['fecha_resolucion'])
          : null,
    );
  }
}
