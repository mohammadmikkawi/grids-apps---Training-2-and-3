import 'auth_user.dart';

abstract class AuthRepository {
  Future<AuthUser> signIn(String email, String password);
  Future<AuthUser> register(String email, String password);
  Future<void> signOut();
}
