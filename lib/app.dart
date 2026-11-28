import 'package:flutter/material.dart';
import 'features/home/presentation/home_screen.dart';
import 'package:provider/provider.dart';
import 'features/auth/presentation/auth_view_model.dart';
import 'features/auth/presentation/auth_screen.dart';
import 'core/navigation/app_navigator.dart';
import 'features/appointments/presentation/appointment_notification_screen.dart';

class ClinicBookingApp extends StatelessWidget {
  const ClinicBookingApp({super.key});

  @override
  Widget build(BuildContext context) {
    const navy = Color(0xFF17324D);
    const teal = Color(0xFF16A6A1);

    return MaterialApp(
      title: 'Clinic Booking',
      navigatorKey: appNavigatorKey,
      routes: {
        '/appointment-notification': (_) => const AppointmentNotificationScreen(),
      },
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: teal,
          primary: navy,
          secondary: teal,
          surface: const Color(0xFFF7F9FC),
        ),
        scaffoldBackgroundColor: const Color(0xFFF7F9FC),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFFF7F9FC),
          foregroundColor: navy,
          centerTitle: false,
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: Colors.white,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0xFFE0E7EF)),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: const BorderSide(color: Color(0xFFE0E7EF)),
          ),
        ),
      ),
      home: Consumer<AuthViewModel>(
        builder: (context, auth, _) => auth.user == null
            ? const AuthScreen()
            : const HomeScreen(),
      ),
    );
  }
}
