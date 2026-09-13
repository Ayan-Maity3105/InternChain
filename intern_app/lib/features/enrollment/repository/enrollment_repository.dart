import 'package:dio/dio.dart';
import '../../home/models/enrollment.dart';
import '../../home/models/internship_detail.dart';
import '../models/enrollment_with_internship.dart';

class EnrollmentRepository {
  final Dio _dio;

  EnrollmentRepository(this._dio);

  Future<List<EnrollmentWithInternship>> fetchAllEnrollmentsWithDetails() async {
    final enrollmentRes = await _dio.get('/enrollment/me');
    final enrollments = (enrollmentRes.data as List).map((e) => Enrollment.fromJson(e)).toList();

    // Fetch each enrollment's internship detail in parallel, not sequentially
    final futures = enrollments.map((enrollment) async {
      final internshipRes = await _dio.get('/internship/${enrollment.internshipId}/detail');
      return EnrollmentWithInternship(
        enrollment: enrollment,
        internship: InternshipDetail.fromJson(internshipRes.data),
      );
    });

    return Future.wait(futures);
  }
}