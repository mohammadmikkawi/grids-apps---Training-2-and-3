import '../domain/doctor.dart';
import '../domain/doctor_repository.dart';

class MockDoctorRepository implements DoctorRepository {
  static const _doctors = [
    Doctor(id: 'd1', name: 'Dr. Sarah Ahmad', specialty: 'Cardiology', clinic: 'Hope Medical Center', rating: 4.9, available: true),
    Doctor(id: 'd2', name: 'Dr. Omar Khalil', specialty: 'Dermatology', clinic: 'Skin Care Clinic', rating: 4.8, available: true),
    Doctor(id: 'd3', name: 'Dr. Lina Saleh', specialty: 'Pediatrics', clinic: 'Family Health Clinic', rating: 4.7, available: true),
    Doctor(id: 'd4', name: 'Dr. Adam Nasser', specialty: 'Dentistry', clinic: 'Bright Smile Center', rating: 4.6, available: true),
    Doctor(id: 'd5', name: 'Dr. Maya Sami', specialty: 'Neurology', clinic: 'Hope Medical Center', rating: 4.8, available: true),
    Doctor(id: 'd6', name: 'Dr. Yazan Hani', specialty: 'Orthopedics', clinic: 'Al-Shifa Clinic', rating: 4.5, available: true),
    Doctor(id: 'd7', name: 'Dr. Noor Tareq', specialty: 'Ophthalmology', clinic: 'Vision Clinic', rating: 4.9, available: true),
    Doctor(id: 'd8', name: 'Dr. Sami Adel', specialty: 'Cardiology', clinic: 'Heart Center', rating: 4.4, available: true),
    Doctor(id: 'd9', name: 'Dr. Hala Fadi', specialty: 'Pediatrics', clinic: 'Family Health Clinic', rating: 4.7, available: true),
    Doctor(id: 'd10', name: 'Dr. Basel Rami', specialty: 'Dentistry', clinic: 'Bright Smile Center', rating: 4.6, available: true),
    Doctor(id: 'd11', name: 'Dr. Rawan Nabil', specialty: 'Dermatology', clinic: 'Skin Care Clinic', rating: 4.8, available: true),
    Doctor(id: 'd12', name: 'Dr. Fadi Amin', specialty: 'Neurology', clinic: 'Hope Medical Center', rating: 4.5, available: true),
  ];

  @override
  Future<List<Doctor>> getDoctors({int page = 0, int pageSize = 10}) async {
    await Future<void>.delayed(const Duration(milliseconds: 250));
    final start = page * pageSize;
    if (start >= _doctors.length) return [];
    final end = (start + pageSize).clamp(0, _doctors.length).toInt();
    return _doctors.sublist(start, end);
  }

  @override
  Stream<List<Doctor>> watchDoctors() => Stream.value(_doctors);
}
