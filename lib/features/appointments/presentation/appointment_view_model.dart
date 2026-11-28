import 'package:flutter/foundation.dart';
import '../domain/appointment.dart';
import '../domain/appointment_repository.dart';

class AppointmentViewModel extends ChangeNotifier {
  AppointmentViewModel(this._repository);

  final AppointmentRepository _repository;
  List<Appointment> _appointments = [];
  bool _isLoading = false;
  String? _error;

  List<Appointment> get appointments => List.unmodifiable(_appointments);
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> load() async {
    _isLoading = true;
    _error = null;
    notifyListeners();
    try {
      _appointments = await _repository.getAppointments();
    } catch (e) {
      _error = e.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> book({
    required String doctorId,
    required String doctorName,
    required String patientName,
    required DateTime dateTime,
  }) async {
    _error = null;
    try {
      final appointment = Appointment(
        id: DateTime.now().microsecondsSinceEpoch.toString(),
        doctorId: doctorId,
        doctorName: doctorName,
        patientName: patientName,
        dateTime: dateTime,
      );
      await _repository.addAppointment(appointment);
      _appointments = await _repository.getAppointments();
      notifyListeners();
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      rethrow;
    }
  }

  Future<void> cancel(String id) async {
    await _repository.cancelAppointment(id);
    _appointments = await _repository.getAppointments();
    notifyListeners();
  }
}
