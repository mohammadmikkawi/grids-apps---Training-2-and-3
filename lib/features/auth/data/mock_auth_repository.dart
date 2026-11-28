import '../domain/auth_repository.dart';
import '../domain/auth_user.dart';

class MockAuthRepository implements AuthRepository {
  AuthUser? _user;

  @override
  Future<AuthUser> signIn(String email, String password) async {
    if (email.trim().isEmpty || password.length < 6) {
      throw ArgumentError('Enter a valid email and a password of at least 6 characters.');
    }
    _user = AuthUser(id: 'demo-user', email: email.trim());
    return _user!;
  }

  @override
  Future<AuthUser> register(String email, String password) => signIn(email, password);

  @override
  Future<void> signOut() async {
    _user = null;
  }
}
