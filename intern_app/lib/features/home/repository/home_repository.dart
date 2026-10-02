import 'package:dio/dio.dart';
import 'package:intern_app/features/home/models/enrollment.dart';
import 'package:intern_app/features/home/models/home_data.dart';
import 'package:intern_app/features/home/models/intern_profile.dart';
import 'package:intern_app/features/home/models/internship_detail.dart';
import 'package:intern_app/features/home/models/task_summary.dart';

class HomeRepository {
  final Dio _dio;

  HomeRepository(this._dio);

  Future<HomeData> fetchHomeData(int enrollmentId, int internshipId) async {
    final profileRes = await _dio.get('/intern/me');
    final profile = InternProfile.fromJson(profileRes.data);

    final internshipRes = await _dio.get('/internship/$internshipId/detail');
    final internship = InternshipDetail.fromJson(internshipRes.data);

    final summaryRes = await _dio.get(
      '/task/summary',
      queryParameters: {'enrollmentId': enrollmentId},
    );
    final taskSummary = TaskSummary.fromJson(summaryRes.data);

    return HomeData(
      internshipDetail: internship,
      taskSummary: taskSummary,
      internProfile: profile
    );
  }
}
