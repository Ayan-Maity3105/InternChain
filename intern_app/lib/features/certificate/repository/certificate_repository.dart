import 'dart:io';
import 'package:dio/dio.dart';
import 'package:path_provider/path_provider.dart';
import '../models/certificate.dart';

class CertificateRepository {
  final Dio _dio;

  CertificateRepository(this._dio);

  Future<Certificate?> fetchCertificate(int enrollmentId) async {
    try {
      final response = await _dio.get('/certificate/$enrollmentId');
      return Certificate.fromJson(response.data);
    } on DioException catch (e) {
      if (e.response?.statusCode == 404) return null; // not issued yet
      rethrow;
    }
  }

  Future<String> downloadCertificatePdf(int enrollmentId) async {
    final response = await _dio.get<List<int>>(
      '/certificate/$enrollmentId/pdf',
      options: Options(responseType: ResponseType.bytes),
    );

    final dir = await getApplicationDocumentsDirectory();
    final filePath = '${dir.path}/certificate-$enrollmentId.pdf';
    final file = File(filePath);
    await file.writeAsBytes(response.data!);

    return filePath;
  }
}