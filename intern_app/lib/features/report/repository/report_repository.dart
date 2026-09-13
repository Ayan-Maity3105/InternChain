import 'dart:io';
import 'package:dio/dio.dart';
import 'package:path_provider/path_provider.dart';
import '../models/performance_report.dart';

class ReportNotAvailableException implements Exception {}

class ReportRepository {
  final Dio _dio;

  ReportRepository(this._dio);

  Future<PerformanceReport?> fetchReport(int enrollmentId) async {
    try {
      final response = await _dio.get('/reports/$enrollmentId');
      return PerformanceReport.fromJson(response.data);
    } on DioException catch (e) {
      if (e.response?.statusCode == 404) {
        return null; // not generated yet — expected, not an error
      }
      rethrow; // any other error (network, 500, etc.) is a real failure
    }
  }

  Future<String> downloadReportPdf(int enrollmentId) async {
    final response = await _dio.get<List<int>>(
      '/reports/$enrollmentId/pdf',
      options: Options(responseType: ResponseType.bytes),
    );

    final dir = await getApplicationDocumentsDirectory();
    final filePath = '${dir.path}/performance-report-$enrollmentId.pdf';
    final file = File(filePath);
    await file.writeAsBytes(response.data!);

    return filePath;
  }
}