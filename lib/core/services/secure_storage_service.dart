import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorageService {
  static const FlutterSecureStorage _storage = FlutterSecureStorage();

  static Future<void> writeToken(String token) =>
      _storage.write(key: 'session_token', value: token);

  static Future<String?> readToken() =>
      _storage.read(key: 'session_token');

  static Future<void> clear() => _storage.deleteAll();
}
