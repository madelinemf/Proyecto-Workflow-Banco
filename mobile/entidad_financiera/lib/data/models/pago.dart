class Cuota {
  final String id;
  final int nroCuota;
  final String fechaVencimiento;
  final double? capital;
  final double? interes;
  final double cuota;
  final double saldo;
  final String estado;
  final int diasVencimiento;
  final Map<String, dynamic>? solicitudInfo;
  final Map<String, dynamic>? productoInfo;

  Cuota({
    required this.id,
    required this.nroCuota,
    required this.fechaVencimiento,
    this.capital,
    this.interes,
    required this.cuota,
    required this.saldo,
    required this.estado,
    required this.diasVencimiento,
    this.solicitudInfo,
    this.productoInfo,
  });

  factory Cuota.fromJson(Map<String, dynamic> json) {
    return Cuota(
      id: json['id'],
      nroCuota: json['nro_cuota'] ?? 0,
      fechaVencimiento: json['fecha_vencimiento'] ?? '',
      capital: double.tryParse(json['capital']?.toString() ?? '0'),
      interes: double.tryParse(json['interes']?.toString() ?? '0'),
      cuota: double.tryParse(json['cuota']?.toString() ?? '0') ?? 0.0,
      saldo: double.tryParse(json['saldo']?.toString() ?? '0') ?? 0.0,
      estado: json['estado'] ?? '',
      diasVencimiento: json['dias_vencimiento'] ?? 0,
      solicitudInfo: json['solicitud_info'],
      productoInfo: json['producto_info'],
    );
  }
}
