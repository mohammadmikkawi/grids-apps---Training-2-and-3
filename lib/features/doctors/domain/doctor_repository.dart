import 'doctor.dart';

abstract class DoctorRepository {
  Future<List<Doctor>> getDoctors({int page = 0, int pageSize = 10});
  Stream<List<Doctor>> watchDoctors();
}
