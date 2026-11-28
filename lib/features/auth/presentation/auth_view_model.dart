import 'package:flutter/foundation.dart';
import '../domain/auth_repository.dart';
import '../domain/auth_user.dart';

class AuthViewModel extends ChangeNotifier {
  AuthViewModel(this._repository);
  final AuthRepository _repository;
  AuthUser? user;
  bool loading = false;
  String? error;

  Future<void> signIn(String email, String password) async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      user = await _repository.signIn(email, password);
    } catch (e) {
      error = e.toString();
      rethrow;
    } finally {
      loading = false;
      notifyListeners();
    }
  }

  Future<void> register(String email, String password) async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      user = await _repository.register(email, password);
    } catch (e) {
      error = e.toString();
      rethrow;
    } finally {
      loading = false;
      notifyListeners();
    }
  }

  Future<void> signOut() async {
    await _repository.signOut();
    user = null;
    notifyListeners();
  }
}
