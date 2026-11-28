import 'appointment.dart';
import 'appointment_repository.dart';

class BookAppointmentUseCase {
  BookAppointmentUseCase(this._repository);
  final AppointmentRepository _repository;

  Future<void> call(Appointment appointment) {
    if (appointment.patientName.trim().isEmpty) {
      throw ArgumentError('Patient name is required.');
    }
    if (appointment.dateTime.isBefore(DateTime.now())) {
      throw ArgumentError('Appointment date must be in the future.');
    }
    return _repository.addAppointment(appointment);
  }
}
