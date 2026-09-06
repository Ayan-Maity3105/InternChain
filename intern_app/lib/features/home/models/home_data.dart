import 'package:intern_app/features/home/models/enrollment.dart';
import 'package:intern_app/features/home/models/intern_profile.dart';
import 'package:intern_app/features/home/models/internship_detail.dart';
import 'package:intern_app/features/home/models/task_summary.dart';

class HomeData {
  final Enrollment enrollment;
  final InternshipDetail internshipDetail;
  final TaskSummary taskSummary;
  final InternProfile internProfile;

  HomeData({
    required this.enrollment,
    required this.internshipDetail,
    required this.taskSummary,
    required this.internProfile,
  });
}
