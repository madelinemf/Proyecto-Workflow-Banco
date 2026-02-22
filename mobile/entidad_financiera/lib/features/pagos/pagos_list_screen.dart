import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'pagos_controller.dart';
import '../../data/models/pago.dart';

class PagosListScreen extends ConsumerWidget {
  const PagosListScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(pagosControllerProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Pagos Pendientes')),
      body: state.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (cuotas) {
          if (cuotas.isEmpty) {
            return const Center(child: Text('No tienes pagos pendientes 🎉'));
          }
          return RefreshIndicator(
            onRefresh: () async =>
                ref.read(pagosControllerProvider.notifier).fetchCuotas(),
            child: ListView.builder(
              itemCount: cuotas.length,
              itemBuilder: (context, index) {
                final cuota = cuotas[index];
                final producto =
                    cuota.productoInfo?['nombre'] ?? 'Crédito Personal';
                bool isOverdue = cuota.diasVencimiento > 0 &&
                    DateTime.parse(cuota.fechaVencimiento)
                        .isBefore(DateTime.now());

                return Card(
                  margin:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  child: Padding(
                    padding: const EdgeInsets.all(16.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(producto,
                                style: const TextStyle(
                                    fontWeight: FontWeight.bold)),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(
                                color: isOverdue
                                    ? Colors.red[100]
                                    : Colors.blue[100],
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(
                                isOverdue ? 'Vencido' : 'Pendiente',
                                style: TextStyle(
                                  color: isOverdue
                                      ? Colors.red[900]
                                      : Colors.blue[900],
                                  fontSize: 12,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text('Cuota #${cuota.nroCuota}'),
                        Text('Vence: ${cuota.fechaVencimiento}',
                            style: TextStyle(color: Colors.grey[600])),
                        const Divider(),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text('Monto a pagar',
                                    style: TextStyle(fontSize: 12)),
                                Text(
                                  '${cuota.saldo.toStringAsFixed(2)} BOB',
                                  style: const TextStyle(
                                      fontSize: 20,
                                      fontWeight: FontWeight.bold,
                                      color: Colors.green),
                                ),
                              ],
                            ),
                            FilledButton.icon(
                              onPressed: () => _pagar(context, ref, cuota),
                              icon: const Icon(Icons.payment),
                              label: const Text('Pagar'),
                            ),
                          ],
                        )
                      ],
                    ),
                  ),
                );
              },
            ),
          );
        },
      ),
    );
  }

  void _pagar(BuildContext context, WidgetRef ref, Cuota cuota) {
    showDialog(
      context: context,
      builder: (_) => _PaymentFormDialog(cuota: cuota, ref: ref),
    );
  }
}

class _PaymentFormDialog extends StatefulWidget {
  final Cuota cuota;
  final WidgetRef ref;

  const _PaymentFormDialog({required this.cuota, required this.ref});

  @override
  State<_PaymentFormDialog> createState() => _PaymentFormDialogState();
}

class _PaymentFormDialogState extends State<_PaymentFormDialog> {
  late TextEditingController _montoCtrl;
  final _referenciaCtrl = TextEditingController();
  final _observacionCtrl = TextEditingController();
  String _metodo = 'EFECTIVO'; // Default
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _montoCtrl =
        TextEditingController(text: widget.cuota.saldo.toStringAsFixed(2));
  }

  @override
  void dispose() {
    _montoCtrl.dispose();
    _referenciaCtrl.dispose();
    _observacionCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final monto = double.tryParse(_montoCtrl.text);
    if (monto == null || monto <= 0) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Monto inválido')));
      return;
    }

    if (monto > widget.cuota.saldo) {
      ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('El monto excede el saldo pendiente')));
      return;
    }

    setState(() => _isLoading = true);

    final success =
        await widget.ref.read(pagosControllerProvider.notifier).pagarCuota(
              cuotaId: widget.cuota.id,
              monto: monto,
              metodo: _metodo,
              referencia: _referenciaCtrl.text,
              observacion: _observacionCtrl.text,
            );

    if (mounted) {
      setState(() => _isLoading = false);
      Navigator.pop(context); // Close dialog

      if (success) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Pago registrado exitosamente ✅')),
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Error al registrar pago ❌')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Center(
          child: Text('Registrar Pago Manual',
              style: TextStyle(fontWeight: FontWeight.bold))),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
                'Cuota #${widget.cuota.nroCuota} - Saldo Pendiente: Bs. ${widget.cuota.saldo.toStringAsFixed(2)}',
                style: TextStyle(color: Colors.grey[700], fontSize: 13)),
            const SizedBox(height: 16),

            // Monto
            const Text('Monto a Pagar (Bs)',
                style: TextStyle(color: Colors.grey, fontSize: 12)),
            TextField(
              controller: _montoCtrl,
              keyboardType:
                  const TextInputType.numberWithOptions(decimal: true),
              decoration: const InputDecoration(
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
            const SizedBox(height: 8),
            Text('Máximo a pagar: ${widget.cuota.saldo.toStringAsFixed(2)}',
                style: const TextStyle(color: Colors.grey, fontSize: 11)),

            const SizedBox(height: 16),

            // Metodo
            const Text('Método de Pago',
                style: TextStyle(color: Colors.grey, fontSize: 12)),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey),
                borderRadius: BorderRadius.circular(4),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: _metodo,
                  isExpanded: true,
                  items: ['EFECTIVO', 'TRANSFERENCIA', 'QR', 'OTRO']
                      .map((m) => DropdownMenuItem(value: m, child: Text(m)))
                      .toList(),
                  onChanged: (val) {
                    if (val != null) setState(() => _metodo = val);
                  },
                ),
              ),
            ),

            const SizedBox(height: 16),

            // Referencia
            const Text('Referencia / Nro. Recibo',
                style: TextStyle(color: Colors.grey, fontSize: 12)),
            TextField(
              controller: _referenciaCtrl,
              decoration: const InputDecoration(
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),

            const SizedBox(height: 16),

            // Observacion
            const Text('Observación',
                style: TextStyle(color: Colors.grey, fontSize: 12)),
            TextField(
              controller: _observacionCtrl,
              maxLines: 2,
              decoration: const InputDecoration(
                border: OutlineInputBorder(),
                isDense: true,
              ),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: _isLoading ? null : () => Navigator.pop(context),
          child: const Text('CANCELAR', style: TextStyle(color: Colors.teal)),
        ),
        FilledButton(
          onPressed: _isLoading ? null : _submit,
          style: FilledButton.styleFrom(backgroundColor: Colors.teal),
          child: _isLoading
              ? const SizedBox(
                  width: 20,
                  height: 20,
                  child: CircularProgressIndicator(
                      color: Colors.white, strokeWidth: 2))
              : const Text('REGISTRAR PAGO'),
        ),
      ],
    );
  }
}
