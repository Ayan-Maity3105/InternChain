import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/api_constants.dart';
import '../navigation/navigation_service.dart';
import '../../features/auth/screens/login_screen.dart';
import 'dart:io' show Platform;

class DioClient {
  static final FlutterSecureStorage _storage = const FlutterSecureStorage();

  static Dio create() {
    final dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 10),
        headers: {'X-Client-Platform': Platform.operatingSystem},
      ),
    );

    dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) async {
          final token = await _storage.read(key: 'jwt_token');
          if (token != null) {
            options.headers['Authorization'] = 'Bearer $token';
          }
          handler.next(options);
        },
        onError: (DioException error, handler) async {
          if (error.response?.statusCode == 401 || error.response?.statusCode == 403) {
            await _storage.delete(key: 'jwt_token');
            await _storage.delete(key: 'user_role');

            final context = NavigationService.context;
            if (context != null) {
              Navigator.of(context).pushAndRemoveUntil(
                MaterialPageRoute(builder: (_) => const LoginScreen()),
                    (route) => false, // clear the entire navigation stack
              );
            }
          }
          handler.next(error);
        },
      ),
    );

    return dio;
  }
}