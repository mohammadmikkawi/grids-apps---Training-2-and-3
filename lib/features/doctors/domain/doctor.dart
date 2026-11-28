class Doctor {
  const Doctor({
    required this.id,
    required this.name,
    required this.specialty,
    required this.clinic,
    required this.rating,
    required this.available,
  });

  final String id;
  final String name;
  final String specialty;
  final String clinic;
  final double rating;
  final bool available;

  Map<String, dynamic> toMap() => {
        'name': name,
        'specialty': specialty,
        'clinic': clinic,
        'rating': rating,
        'available': available,
      };

  factory Doctor.fromMap(String id, Map<String, dynamic> map) => Doctor(
        id: id,
        name: map['name'] as String? ?? '',
        specialty: map['specialty'] as String? ?? '',
        clinic: map['clinic'] as String? ?? '',
        rating: (map['rating'] as num?)?.toDouble() ?? 0,
        available: map['available'] as bool? ?? true,
      );
}
