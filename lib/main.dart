import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'app.dart';
import 'core/config/app_config.dart';
import 'features/appointments/data/appointment_repository.dart';
import 'features/appointments/data/firebase_appointment_repository.dart';
import 'features/appointments/data/local_appointment_repository.dart';
import 'features/appointments/presentation/appointment_view_model.dart';
import 'features/doctors/data/doctor_repository.dart';
import 'features/doctors/data/firebase_doctor_repository.dart';
import 'features/doctors/data/mock_doctor_repository.dart';
import 'features/auth/data/auth_repository.dart';
import 'features/auth/data/firebase_auth_repository.dart';
import 'features/auth/data/mock_auth_repository.dart';
import 'features/auth/presentation/auth_view_model.dart';
import 'core/services/notification_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Demo mode works immediately without Firebase configuration.
  // After `flutterfire configure`, set useFirebase = true in app_config.dart.
  if (AppConfig.useFirebase) {
    await AppConfig.initializeFirebase();
    await NotificationService.initialize();
  }

  final AppointmentRepository appointmentRepository = AppConfig.useFirebase
      ? FirebaseAppointmentRepository()
      : LocalAppointmentRepository();

  final DoctorRepository doctorRepository = AppConfig.useFirebase
      ? FirebaseDoctorRepository()
      : MockDoctorRepository();

  final AuthRepository authRepository = AppConfig.useFirebase
      ? FirebaseAuthRepository()
      : MockAuthRepository();

  runApp(
    MultiProvider(
      providers: [
        Provider<AppointmentRepository>.value(value: appointmentRepository),
        Provider<DoctorRepository>.value(value: doctorRepository),
        Provider<AuthRepository>.value(value: authRepository),
        ChangeNotifierProvider(create: (_) => AuthViewModel(authRepository)),
        ChangeNotifierProvider(
          create: (_) => AppointmentViewModel(appointmentRepository),
        ),
      ],
      child: const ClinicBookingApp(),
    ),
  );
}
