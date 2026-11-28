import 'package:firebase_auth/firebase_auth.dart';
import '../domain/auth_repository.dart';
import '../domain/auth_user.dart';

class FirebaseAuthRepository implements AuthRepository {
  final FirebaseAuth _auth = FirebaseAuth.instance;

  AuthUser _map(User user) => AuthUser(id: user.uid, email: user.email ?? '');

  @override
  Future<AuthUser> signIn(String email, String password) async {
    final result = await _auth.signInWithEmailAndPassword(
      email: email.trim(),
      password: password,
    );
    return _map(result.user!);
  }

  @override
  Future<AuthUser> register(String email, String password) async {
    final result = await _auth.createUserWithEmailAndPassword(
      email: email.trim(),
      password: password,
    );
    return _map(result.user!);
  }

  @override
  Future<void> signOut() => _auth.signOut();
}
