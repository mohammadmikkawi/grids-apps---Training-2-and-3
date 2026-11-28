import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import '../config/app_config.dart';
import '../navigation/app_navigator.dart';

class NotificationService {
  static Future<void> initialize() async {
    final messaging = FirebaseMessaging.instance;
    await messaging.requestPermission(alert: true, badge: true, sound: true);

    if (kIsWeb && AppConfig.webVapidKey.isNotEmpty) {
      final token = await messaging.getToken(vapidKey: AppConfig.webVapidKey);
      debugPrint('FCM Web token: $token');
    } else if (!kIsWeb) {
      final token = await messaging.getToken();
      debugPrint('FCM device token: $token');
    } else {
      debugPrint('Set AppConfig.webVapidKey to enable FCM Web token retrieval.');
    }

    FirebaseMessaging.onMessage.listen((message) {
      debugPrint('Foreground push: ${message.notification?.title}');
    });
    FirebaseMessaging.onMessageOpenedApp.listen(_openNotificationTarget);

    final initialMessage = await messaging.getInitialMessage();
    if (initialMessage != null) _openNotificationTarget(initialMessage);
  }

  static Future<String?> requestPermissionAndToken() async {
    final messaging = FirebaseMessaging.instance;
    await messaging.requestPermission(alert: true, badge: true, sound: true);
    if (kIsWeb) {
      if (AppConfig.webVapidKey.isEmpty) return null;
      return messaging.getToken(vapidKey: AppConfig.webVapidKey);
    }
    return messaging.getToken();
  }

  static void _openNotificationTarget(RemoteMessage message) {
    final appointmentId = message.data['appointmentId']?.toString();
    appNavigatorKey.currentState?.pushNamed(
      '/appointment-notification',
      arguments: appointmentId,
    );
  }
}
