enum AppointmentStatus { pending, confirmed, cancelled }

class Appointment {
  const Appointment({
    required this.id,
    required this.doctorId,
    required this.doctorName,
    required this.patientName,
    required this.dateTime,
    this.status = AppointmentStatus.pending,
  });

  final String id;
  final String doctorId;
  final String doctorName;
  final String patientName;
  final DateTime dateTime;
  final AppointmentStatus status;

  Appointment copyWith({AppointmentStatus? status}) => Appointment(
        id: id,
        doctorId: doctorId,
        doctorName: doctorName,
        patientName: patientName,
        dateTime: dateTime,
        status: status ?? this.status,
      );

  Map<String, dynamic> toMap() => {
        'doctorId': doctorId,
        'doctorName': doctorName,
        'patientName': patientName,
        'dateTime': dateTime.toIso8601String(),
        'status': status.name,
      };

  factory Appointment.fromMap(String id, Map<String, dynamic> map) {
    final statusName = map['status'] as String? ?? 'pending';
    return Appointment(
      id: id,
      doctorId: map['doctorId'] as String? ?? '',
      doctorName: map['doctorName'] as String? ?? '',
      patientName: map['patientName'] as String? ?? '',
      dateTime: DateTime.parse(map['dateTime'] as String),
      status: AppointmentStatus.values.firstWhere(
        (value) => value.name == statusName,
        orElse: () => AppointmentStatus.pending,
      ),
    );
  }
}
