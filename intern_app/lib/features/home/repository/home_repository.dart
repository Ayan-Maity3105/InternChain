import 'package:dio/dio.dart';
import 'package:intern_app/features/home/models/enrollment.dart';
import 'package:intern_app/features/home/models/home_data.dart';
import 'package:intern_app/features/home/models/intern_profile.dart';
import 'package:intern_app/features/home/models/internship_detail.dart';
import 'package:intern_app/features/home/models/task_summary.dart';

class HomeRepository {
  final Dio _dio;

  HomeRepository(this._dio);

  Future<HomeData> fetchHomeData() async {
    // fetch current active logged in intern
    final profileRes = await _dio.get('/intern/me');
    final profile = InternProfile.fromJson(profileRes.data);

    // get enrollment, take the active one
    final enrollmentResponse = await _dio.get('/enrollment/me');
    final List<Enrollment> enrollments = (enrollmentResponse.data as List)
        .map((enrollment) => Enrollment.fromJson(enrollment))
        .toList();

    final activeEnrollment = enrollments.firstWhere(
      (enrollment) => enrollment.status == "ONGOING",
      orElse: () => enrollments.first, // fallback if no ONGOING status exists
    );

    // get internship details from active enrollment
    final internshipResponse = await _dio.get(
      '/internship/${activeEnrollment.internshipId}/detail',
    );

    final internhsip = InternshipDetail.fromJson(internshipResponse.data);

    final taskResponse = await _dio.get(
      '/task/summary',
      queryParameters: {'enrollmentId': activeEnrollment.id},
    );

    final taskSummary = TaskSummary.fromJson(taskResponse.data);

    return HomeData(
      enrollment: activeEnrollment,
      internshipDetail: internhsip,
      taskSummary: taskSummary,
      internProfile: profile,
    );
  }
}
