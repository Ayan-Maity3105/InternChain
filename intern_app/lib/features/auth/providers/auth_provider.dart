import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:jwt_decoder/jwt_decoder.dart';
import '../../../core/network/dio_client.dart';
import '../repository/auth_repository.dart';

// --- State ---
enum AuthStatus { initial, loading, authenticated, needsPasswordReset, error }

class AuthState {
  final AuthStatus status;
  final String? errorMessage;
  final String? pendingEmail; // holds email between login -> set-password step

  AuthState({
    this.status = AuthStatus.initial,
    this.errorMessage,
    this.pendingEmail,
  });

  AuthState copyWith({
    AuthStatus? status,
    String? errorMessage,
    String? pendingEmail,
  }) {
    return AuthState(
      status: status ?? this.status,
      errorMessage: errorMessage,
      pendingEmail: pendingEmail ?? this.pendingEmail,
    );
  }
}

// --- Notifier ---
class AuthNotifier extends StateNotifier<AuthState> {
  final AuthRepository _repository;
  final FlutterSecureStorage _storage;

  AuthNotifier(this._repository, this._storage) : super(AuthState());

  Future<void> login(String email, String password) async {
    state = state.copyWith(status: AuthStatus.loading, errorMessage: null);
    try {
      final response = await _repository.login(email, password);
      final claims = JwtDecoder.decode(response.token);
      final bool firstLogin = claims['firstLogin'] ?? false;

      if (firstLogin) {
        state = state.copyWith(
          status: AuthStatus.needsPasswordReset,
          pendingEmail: email,
        );
        return;
      }

      await _storage.write(key: 'jwt_token', value: response.token);
      await _storage.write(key: 'user_role', value: response.role);
      state = state.copyWith(status: AuthStatus.authenticated);
    } catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: 'Invalid email or password',
      );
    }
  }

  Future<void> setPassword(String newPassword) async {
    if (state.pendingEmail == null) return;
    state = state.copyWith(status: AuthStatus.loading, errorMessage: null);
    try {
      await _repository.setPassword(state.pendingEmail!, newPassword);
      // After setting password, log in again with the new password to get the token
      await login(state.pendingEmail!, newPassword);
    } catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: 'Could not set password. Try again.',
      );
    }
  }

  Future<bool> hasValidToken() async {
    final token = await _storage.read(key: 'jwt_token');
    if (token == null) return false;

    final isExpired = JwtDecoder.isExpired(token);
    if (isExpired) {
      await logout(); // clear the stale token so we don't keep re-checking a dead one
      return false;
    }
    return true;
  }

  Future<void> logout() async {
    await _storage.delete(key: 'jwt_token');
    await _storage.delete(key: 'user_role');
    state = AuthState(); // reset to initial
  }
}

final dioProvider = Provider((ref) => DioClient.create());
final secureStorageProvider = Provider((ref) => const FlutterSecureStorage());

final authRepositoryProvider = Provider(
      (ref) => AuthRepository(ref.watch(dioProvider)),
);

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(
    ref.watch(authRepositoryProvider),
    ref.watch(secureStorageProvider),
  );
});