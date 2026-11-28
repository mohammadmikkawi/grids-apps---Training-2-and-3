import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:intl/intl.dart';

import '../../appointments/domain/appointment.dart';
import '../../appointments/presentation/appointment_view_model.dart';
import '../../doctors/domain/doctor.dart';
import '../../doctors/domain/doctor_repository.dart';
import '../../auth/domain/auth_repository.dart';
import '../../auth/presentation/auth_view_model.dart';
import '../../../core/services/notification_service.dart';
import '../../../core/config/app_config.dart';
import '../../../core/services/secure_storage_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<List<Doctor>> _doctorsFuture;
  int _page = 0;
  bool _loadingMore = false;
  final List<Doctor> _doctors = [];
  final _scrollController = ScrollController();
  final _patientController = TextEditingController(text: 'Demo Patient');

  @override
  void initState() {
    super.initState();
    _doctorsFuture = _loadFirstPage();
    _scrollController.addListener(_onScroll);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppointmentViewModel>().load();
    });
  }

  Future<List<Doctor>> _loadFirstPage() async {
    final repo = context.read<DoctorRepository>();
    final first = await repo.getDoctors(page: 0, pageSize: 6);
    _doctors
      ..clear()
      ..addAll(first);
    _page = 0;
    return first;
  }

  void _onScroll() {
    if (_scrollController.position.extentAfter < 250 && !_loadingMore) {
      _loadMore();
    }
  }

  Future<void> _loadMore() async {
    setState(() => _loadingMore = true);
    try {
      final next = await context.read<DoctorRepository>().getDoctors(
            page: _page + 1,
            pageSize: 6,
          );
      if (next.isNotEmpty) {
        _page++;
        _doctors.addAll(next);
      }
    } finally {
      if (mounted) setState(() => _loadingMore = false);
    }
  }

  @override
  void dispose() {
    _scrollController.dispose();
    _patientController.dispose();
    super.dispose();
  }

  Future<void> _bookDoctor(Doctor doctor) async {
    final date = DateTime.now().add(const Duration(days: 1));
    final selected = DateTime(date.year, date.month, date.day, 10);
    try {
      await context.read<AppointmentViewModel>().book(
            doctorId: doctor.id,
            doctorName: doctor.name,
            patientName: _patientController.text.trim(),
            dateTime: selected,
          );
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Appointment booked with ${doctor.name}')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceAll('Bad state: ', ''))),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final appointments = context.watch<AppointmentViewModel>().appointments;
    final width = MediaQuery.sizeOf(context).width;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Clinic Booking', style: TextStyle(fontWeight: FontWeight.w800)),
        actions: [
          IconButton(
            tooltip: 'Test notification setup',
            onPressed: () async {
              if (!AppConfig.useFirebase) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Enable Firebase mode and configure FCM before testing push notifications.')),
                );
                return;
              }
              await NotificationService.requestPermissionAndToken();
              if (!context.mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Notification setup attempted. See console / Firebase setup notes.')),
              );
            },
            icon: const Icon(Icons.notifications_outlined),
          ),
          IconButton(
            tooltip: 'Sign out demo',
            onPressed: () async {
              await context.read<AuthViewModel>().signOut();
              await SecureStorageService.clear();
              if (!context.mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Signed out (demo action).')),
              );
            },
            icon: const Icon(Icons.logout),
          ),
          const SizedBox(width: 8),
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1100),
          child: ListView(
            controller: _scrollController,
            padding: const EdgeInsets.all(22),
            children: [
              _buildWelcome(),
              const SizedBox(height: 22),
              _buildSummary(appointments),
              const SizedBox(height: 28),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Find a doctor', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                  Text('${_doctors.length} loaded', style: const TextStyle(color: Colors.grey)),
                ],
              ),
              const SizedBox(height: 14),
              FutureBuilder<List<Doctor>>(
                future: _doctorsFuture,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting && _doctors.isEmpty) {
                    return const Center(child: Padding(
                      padding: EdgeInsets.all(30),
                      child: CircularProgressIndicator(),
                    ));
                  }
                  if (snapshot.hasError) {
                    return Text('Could not load doctors: ${snapshot.error}');
                  }
                  final crossAxisCount = width > 850 ? 3 : (width > 570 ? 2 : 1);
                  return GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _doctors.length,
                    gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: crossAxisCount,
                      crossAxisSpacing: 14,
                      mainAxisSpacing: 14,
                      mainAxisExtent: 190,
                    ),
                    itemBuilder: (context, index) => _doctorCard(_doctors[index]),
                  );
                },
              ),
              if (_loadingMore)
                const Padding(
                  padding: EdgeInsets.all(20),
                  child: Center(child: CircularProgressIndicator()),
                ),
              const SizedBox(height: 28),
              const Text('My appointments', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
              if (appointments.isEmpty)
                const Text('No appointments yet. Book an appointment above.')
              else
                ...appointments.map(_appointmentTile),
              const SizedBox(height: 30),
              const _TrainingNote(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildWelcome() => Container(
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          gradient: const LinearGradient(colors: [Color(0xFF17324D), Color(0xFF24627A)]),
          borderRadius: BorderRadius.circular(24),
        ),
        child: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('YOUR HEALTH, OUR PRIORITY', style: TextStyle(color: Color(0xFF9DE2DE), letterSpacing: 1.4, fontSize: 11, fontWeight: FontWeight.bold)),
            SizedBox(height: 10),
            Text('Book your next\nmedical appointment.', style: TextStyle(color: Colors.white, fontSize: 27, height: 1.2, fontWeight: FontWeight.bold)),
            SizedBox(height: 8),
            Text('Choose a specialist and reserve a convenient time.', style: TextStyle(color: Colors.white70)),
          ],
        ),
      );

  Widget _buildSummary(List<Appointment> appointments) {
    final active = appointments.where((a) => a.status != AppointmentStatus.cancelled).length;
    return Row(
      children: [
        Expanded(child: _statCard('Appointments', '$active', Icons.calendar_month_outlined)),
        const SizedBox(width: 12),
        Expanded(child: _statCard('Specialists', '12', Icons.medical_services_outlined)),
        const SizedBox(width: 12),
        Expanded(child: _statCard('Status', 'Demo', Icons.cloud_done_outlined)),
      ],
    );
  }

  Widget _statCard(String title, String value, IconData icon) => Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Icon(icon, color: const Color(0xFF16A6A1)),
            const SizedBox(height: 12),
            Text(value, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
            Text(title, style: const TextStyle(color: Colors.grey, fontSize: 12)),
          ]),
        ),
      );

  Widget _doctorCard(Doctor doctor) => Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(children: [
                CircleAvatar(
                  backgroundColor: const Color(0xFFE4F5F3),
                  child: Text(doctor.name.split(' ').last[0], style: const TextStyle(color: Color(0xFF167C78), fontWeight: FontWeight.bold)),
                ),
                const SizedBox(width: 10),
                Expanded(child: Text(doctor.name, style: const TextStyle(fontWeight: FontWeight.bold))),
                const Icon(Icons.star, color: Colors.amber, size: 17),
                Text(doctor.rating.toString()),
              ]),
              const SizedBox(height: 12),
              Text(doctor.specialty, style: const TextStyle(color: Color(0xFF168E89), fontWeight: FontWeight.w600)),
              const SizedBox(height: 5),
              Text(doctor.clinic, style: const TextStyle(color: Colors.grey, fontSize: 12)),
              const Spacer(),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: doctor.available ? () => _bookDoctor(doctor) : null,
                  icon: const Icon(Icons.add, size: 17),
                  label: const Text('Book tomorrow 10:00'),
                ),
              ),
            ],
          ),
        ),
      );

  Widget _appointmentTile(Appointment appointment) => Card(
        child: ListTile(
          leading: const CircleAvatar(child: Icon(Icons.event_available)),
          title: Text(appointment.doctorName),
          subtitle: Text('${DateFormat('EEE, d MMM • HH:mm').format(appointment.dateTime)} • ${appointment.status.name}'),
          trailing: appointment.status == AppointmentStatus.cancelled
              ? const Icon(Icons.cancel_outlined, color: Colors.grey)
              : IconButton(
                  tooltip: 'Cancel appointment',
                  icon: const Icon(Icons.close, color: Colors.redAccent),
                  onPressed: () => context.read<AppointmentViewModel>().cancel(appointment.id),
                ),
        ),
      );
}

class _TrainingNote extends StatelessWidget {
  const _TrainingNote();

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: const Color(0xFFEAF4F6),
          borderRadius: BorderRadius.circular(16),
        ),
        child: const Text(
          'Training demo: Provider manages appointment state. Demo mode uses local persistence. Firebase mode can be enabled after configuring your own Firebase project.',
          style: TextStyle(fontSize: 12, color: Color(0xFF315366)),
        ),
      );
}
