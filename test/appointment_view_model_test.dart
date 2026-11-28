import 'package:flutter_test/flutter_test.dart';
import 'package:clinic_booking_app/features/appointments/domain/appointment.dart';
import 'package:clinic_booking_app/features/appointments/domain/appointment_repository.dart';
import 'package:clinic_booking_app/features/appointments/presentation/appointment_view_model.dart';

class FakeAppointmentRepository implements AppointmentRepository {
  final List<Appointment> items = [];

  @override
  Future<List<Appointment>> getAppointments() async => List.of(items);

  @override
  Future<void> addAppointment(Appointment appointment) async {
    if (items.any((a) => a.doctorId == appointment.doctorId &&
        a.dateTime == appointment.dateTime &&
        a.status != AppointmentStatus.cancelled)) {
      throw StateError('This time slot is already booked.');
    }
    items.add(appointment);
  }

  @override
  Future<void> cancelAppointment(String id) async {
    final index = items.indexWhere((a) => a.id == id);
    if (index >= 0) items[index] = items[index].copyWith(status: AppointmentStatus.cancelled);
  }

  @override
  Stream<List<Appointment>> watchAppointments() => Stream.value(items);
}

void main() {
  late FakeAppointmentRepository repository;
  late AppointmentViewModel viewModel;

  setUp(() {
    repository = FakeAppointmentRepository();
    viewModel = AppointmentViewModel(repository);
  });

  test('booking adds an appointment to state', () async {
    await viewModel.book(
      doctorId: 'doc-1',
      doctorName: 'Dr Test',
      patientName: 'Patient',
      dateTime: DateTime.now().add(const Duration(days: 1)),
    );
    expect(viewModel.appointments, hasLength(1));
    expect(viewModel.appointments.first.doctorName, 'Dr Test');
  });

  test('cancelling changes appointment status', () async {
    await viewModel.book(
      doctorId: 'doc-1',
      doctorName: 'Dr Test',
      patientName: 'Patient',
      dateTime: DateTime.now().add(const Duration(days: 1)),
    );
    final id = viewModel.appointments.first.id;
    await viewModel.cancel(id);
    expect(viewModel.appointments.first.status, AppointmentStatus.cancelled);
  });
}
