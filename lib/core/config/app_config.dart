import 'package:firebase_core/firebase_core.dart';
import 'package:clinic_booking_app/firebase_options.dart';

class AppConfig {
  // Keep false for the first run. The app starts with local demo data.
  // Set true only after running `flutterfire configure` and generating
  // firebase_options.dart for your own Firebase project.
  static const bool useFirebase = false;

  // Paste the Web Push certificate key from Firebase Console for FCM Web.
  static const String webVapidKey = '';

  static Future<void> initializeFirebase() async {
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
  }
}
