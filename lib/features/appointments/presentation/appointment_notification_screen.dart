import 'package:flutter/material.dart';

class AppointmentNotificationScreen extends StatelessWidget {
  const AppointmentNotificationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final appointmentId = ModalRoute.of(context)?.settings.arguments as String?;
    return Scaffold(
      appBar: AppBar(title: const Text('Appointment notification')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.notifications_active_outlined, size: 56, color: Color(0xFF16A6A1)),
              const SizedBox(height: 16),
              const Text('Appointment notification opened', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              Text(appointmentId == null || appointmentId.isEmpty
                  ? 'No appointment ID was included in the notification.'
                  : 'Appointment ID: $appointmentId'),
            ],
          ),
        ),
      ),
    );
  }
}
