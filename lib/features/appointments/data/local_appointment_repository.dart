import 'dart:async';
import 'package:shared_preferences/shared_preferences.dart';
import '../domain/appointment.dart';
import '../domain/appointment_repository.dart';

class LocalAppointmentRepository implements AppointmentRepository {
  static const _storageKey = 'clinic_appointments_v1';
  final StreamController<List<Appointment>> _controller =
      StreamController<List<Appointment>>.broadcast();
  List<Appointment> _items = [];
  bool _loaded = false;

  Future<void> _ensureLoaded() async {
    if (_loaded) return;
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getStringList(_storageKey) ?? [];
    _items = raw.map((value) {
      final parts = value.split('|');
      return Appointment(
        id: parts[0],
        doctorId: parts[1],
        doctorName: parts[2],
        patientName: parts[3],
        dateTime: DateTime.parse(parts[4]),
        status: AppointmentStatus.values.firstWhere(
          (s) => s.name == parts[5],
          orElse: () => AppointmentStatus.pending,
        ),
      );
    }).toList();
    _loaded = true;
  }

  Future<void> _save() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(
      _storageKey,
      _items.map((a) => [
        a.id, a.doctorId, a.doctorName, a.patientName,
        a.dateTime.toIso8601String(), a.status.name,
      ].join('|')).toList(),
    );
    _controller.add(List.unmodifiable(_items));
  }

  @override
  Future<List<Appointment>> getAppointments() async {
    await _ensureLoaded();
    return List.unmodifiable(_items);
  }

  @override
  Future<void> addAppointment(Appointment appointment) async {
    await _ensureLoaded();
    final alreadyBooked = _items.any((a) =>
        a.doctorId == appointment.doctorId &&
        a.dateTime.isAtSameMomentAs(appointment.dateTime) &&
        a.status != AppointmentStatus.cancelled);
    if (alreadyBooked) {
      throw StateError('This time slot is already booked.');
    }
    _items = [..._items, appointment];
    await _save();
  }

  @override
  Future<void> cancelAppointment(String id) async {
    await _ensureLoaded();
    _items = _items
        .map((a) => a.id == id
            ? a.copyWith(status: AppointmentStatus.cancelled)
            : a)
        .toList();
    await _save();
  }

  @override
  Stream<List<Appointment>> watchAppointments() async* {
    await _ensureLoaded();
    yield List.unmodifiable(_items);
    yield* _controller.stream;
  }
}
