import 'package:dio/dio.dart';
import 'package:intern_app/core/constants/api_constants.dart';
import 'package:intern_app/features/auth/models/auth_response.dart';

class AuthRepository {
  final Dio _dio;

  AuthRepository(this._dio);

  // login
  Future<AuthResponse> login(String email, String password) async {
    final response = await _dio.post(
      ApiConstants.login,
      data: {'email': email, 'password': password},
    );
    return AuthResponse.fromJson(response.data);
  }

  // reset password
  Future<void> setPassword(String email, String newPassword) async {
    await _dio.post(
      ApiConstants.setPassword,
      data: {'email': email, 'newPassword': newPassword},
    );
  }
}
