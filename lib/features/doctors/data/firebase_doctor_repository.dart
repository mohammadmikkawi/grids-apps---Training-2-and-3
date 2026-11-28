import 'package:cloud_firestore/cloud_firestore.dart';
import '../domain/doctor.dart';
import '../domain/doctor_repository.dart';

class FirebaseDoctorRepository implements DoctorRepository {
  final CollectionReference<Map<String, dynamic>> _collection =
      FirebaseFirestore.instance.collection('doctors');

  @override
  Future<List<Doctor>> getDoctors({int page = 0, int pageSize = 10}) async {
    Query<Map<String, dynamic>> query =
        _collection.orderBy('name').limit(pageSize);
    if (page > 0) {
      final previous = await _collection
          .orderBy('name')
          .limit(page * pageSize)
          .get();
      if (previous.docs.isEmpty) return [];
      query = _collection
          .orderBy('name')
          .startAfterDocument(previous.docs.last)
          .limit(pageSize);
    }
    final snapshot = await query.get();
    return snapshot.docs.map((d) => Doctor.fromMap(d.id, d.data())).toList();
  }

  @override
  Stream<List<Doctor>> watchDoctors() => _collection
      .orderBy('name')
      .snapshots()
      .map((s) => s.docs.map((d) => Doctor.fromMap(d.id, d.data())).toList());
}
