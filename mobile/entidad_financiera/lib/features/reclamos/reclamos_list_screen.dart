import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';

import '../auth/auth.dart';
import 'reclamos_controller.dart';

class ReclamosListScreen extends ConsumerStatefulWidget {
  const ReclamosListScreen({super.key});

  @override
  ConsumerState<ReclamosListScreen> createState() => _ReclamosListScreenState();
}

class _ReclamosListScreenState extends ConsumerState<ReclamosListScreen> {
  @override
  void initState() {
    super.initState();
    Future.microtask(() => ref.read(reclamosProvider.notifier).cargar());
  }

  Future<void> _onRefresh() async {
    await ref.read(reclamosProvider.notifier).cargar();
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final state = ref.watch(reclamosProvider);

    final clienteId = auth.user?['cliente_id'] as int?;
    final noCliente = clienteId == null;

    return Scaffold(
      appBar: AppBar(title: const Text('Mis Reclamos')),
      floatingActionButton: noCliente
          ? null
          : FloatingActionButton.extended(
              onPressed: () => context.push('/reclamos/new'),
              icon: const Icon(Icons.add),
              label: const Text('Nuevo'),
            ),
      body: RefreshIndicator(
        onRefresh: _onRefresh,
        child: Builder(
          builder: (_) {
            if (noCliente) {
              return const Center(
                child: Padding(
                  padding: EdgeInsets.all(24),
                  child: Text(
                    'Tu cuenta no está vinculada como Cliente.\nNo puedes registrar reclamos.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Colors.red),
                  ),
                ),
              );
            }

            if (state.loading) {
              return const Center(child: CircularProgressIndicator());
            }

            if (state.error != null) {
              return ListView(
                padding: const EdgeInsets.all(20),
                children: [
                  Text(state.error!, style: const TextStyle(color: Colors.red)),
                  const SizedBox(height: 8),
                  FilledButton(
                    onPressed: _onRefresh,
                    child: const Text('Reintentar'),
                  ),
                ],
              );
            }

            if (state.items.isEmpty) {
              return ListView(
                padding: const EdgeInsets.all(20),
                children: const [
                  SizedBox(height: 12),
                  Text('No tienes reclamos registrados.'),
                ],
              );
            }

            return ListView.separated(
              padding: const EdgeInsets.all(12),
              itemCount: state.items.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, i) {
                final r = state.items[i];
                final dateStr =
                    DateFormat('dd/MM/yyyy HH:mm').format(r.fechaCreacion);
                final chipColor = _statusColor(r.estado);

                return Card(
                  elevation: 1,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: ListTile(
                    leading: CircleAvatar(
                      child: Icon(_typeIcon(r.tipo), size: 20),
                    ),
                    title: Text(r.tipo),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(r.descripcion,
                            maxLines: 2, overflow: TextOverflow.ellipsis),
                        const SizedBox(height: 4),
                        Text(dateStr,
                            style: Theme.of(context).textTheme.bodySmall),
                      ],
                    ),
                    trailing: Chip(
                      label: Text(
                        r.estado,
                        style: TextStyle(color: chipColor, fontSize: 10),
                      ),
                      backgroundColor: chipColor.withValues(alpha: 0.12),
                      side: BorderSide(color: chipColor.withValues(alpha: 0.4)),
                    ),
                    isThreeLine: true,
                    // onTap: () => context.push('/reclamos/${r.id}'), // Detalle opcional
                  ),
                );
              },
            );
          },
        ),
      ),
    );
  }

  Color _statusColor(String estado) {
    switch (estado.toUpperCase()) {
      case 'RESUELTO':
        return Colors.green;
      case 'CERRADO':
        return Colors.grey;
      case 'EN_PROCESO':
        return Colors.orange;
      default:
        return Colors.blue;
    }
  }

  IconData _typeIcon(String tipo) {
    switch (tipo) {
      case 'ATENCION':
        return Icons.support_agent;
      case 'PRODUCTO':
        return Icons.inventory_2;
      case 'SISTEMA':
        return Icons.computer;
      default:
        return Icons.report;
    }
  }
}
