import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'reclamos_controller.dart';

class ReclamoCreateScreen extends ConsumerStatefulWidget {
  const ReclamoCreateScreen({super.key});

  @override
  ConsumerState<ReclamoCreateScreen> createState() =>
      _ReclamoCreateScreenState();
}

class _ReclamoCreateScreenState extends ConsumerState<ReclamoCreateScreen> {
  final _formKey = GlobalKey<FormState>();
  final _descCtrl = TextEditingController();

  String _tipo = 'ATENCION';
  bool _submitting = false;

  final List<Map<String, String>> _tipos = [
    {'value': 'ATENCION', 'label': 'Atención al Cliente'},
    {'value': 'PRODUCTO', 'label': 'Producto Financiero'},
    {'value': 'SISTEMA', 'label': 'Falla de Sistema'},
    {'value': 'OTRO', 'label': 'Otro'},
  ];

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _submitting = true);
    try {
      await ref.read(reclamosProvider.notifier).crear(
            tipo: _tipo,
            descripcion: _descCtrl.text,
          );
      if (mounted) {
        context.pop(); // Volver a la lista
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Reclamo registrado correctamente')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Nuevo Reclamo')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              DropdownButtonFormField<String>(
                initialValue: _tipo,
                decoration: const InputDecoration(labelText: 'Tipo de Reclamo'),
                items: _tipos.map((t) {
                  return DropdownMenuItem(
                    value: t['value'],
                    child: Text(t['label']!),
                  );
                }).toList(),
                onChanged: (val) {
                  if (val != null) setState(() => _tipo = val);
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _descCtrl,
                decoration: const InputDecoration(
                  labelText: 'Descripción',
                  alignLabelWithHint: true,
                  border: OutlineInputBorder(),
                ),
                maxLines: 5,
                validator: (v) => v == null || v.isEmpty ? 'Requerido' : null,
              ),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _submitting ? null : _submit,
                child: _submitting
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(
                            strokeWidth: 2, color: Colors.white),
                      )
                    : const Text('Registrar Reclamo'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
