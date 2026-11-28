import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../domain/appointment.dart';
import '../domain/appointment_repository.dart';

class FirebaseAppointmentRepository implements AppointmentRepository {
  final CollectionReference<Map<String, dynamic>> _collection =
      FirebaseFirestore.instance.collection('appointments');

  String get _uid {
    final user = FirebaseAuth.instance.currentUser;
    if (user == null) throw StateError('Sign in before accessing appointments.');
    return user.uid;
  }

  @override
  Future<List<Appointment>> getAppointments() async {
    final snapshot = await _collection
        .where('patientId', isEqualTo: _uid)
        .orderBy('dateTime')
        .get();
    return snapshot.docs
        .map((doc) => Appointment.fromMap(doc.id, doc.data()))
        .toList();
  }

  @override
  Future<void> addAppointment(Appointment appointment) async {
    // Demo-level duplicate check. For production, use a transaction or
    // deterministic slot document ID to prevent race conditions.
    final query = await _collection
        .where('patientId', isEqualTo: _uid)
        .where('doctorId', isEqualTo: appointment.doctorId)
        .where('dateTime', isEqualTo: appointment.dateTime.toIso8601String())
        .where('status', isNotEqualTo: 'cancelled')
        .get();
    if (query.docs.isNotEmpty) {
      throw StateError('This time slot is already booked.');
    }
    await _collection.doc(appointment.id).set({
      ...appointment.toMap(),
      'patientId': _uid,
    });
  }

  @override
  Future<void> cancelAppointment(String id) async {
    await _collection.doc(id).update({'status': 'cancelled'});
  }

  @override
  Stream<List<Appointment>> watchAppointments() {
    return _collection
        .where('patientId', isEqualTo: _uid)
        .orderBy('dateTime')
        .snapshots()
        .map(
          (snapshot) => snapshot.docs
              .map((doc) => Appointment.fromMap(doc.id, doc.data()))
              .toList(),
        );
  }
}
