import '../../home/models/enrollment.dart';
import '../../home/models/internship_detail.dart';

class EnrollmentWithInternship {
  final Enrollment enrollment;
  final InternshipDetail internship;

  EnrollmentWithInternship({required this.enrollment, required this.internship});
}