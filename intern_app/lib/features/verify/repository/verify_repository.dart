import 'package:dio/dio.dart';
import '../models/verification_result.dart';

class VerifyRepository {
  final Dio _dio;
  VerifyRepository(this._dio);

  Future<VerificationResult> verifyHash(String hash) async {
    final response = await _dio.get('/certificate/verify', queryParameters: {'hash': hash});
    return VerificationResult.fromJson(response.data);
  }
}