import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/enrollment_with_internship.dart';

final selectedEnrollmentProvider = StateProvider<EnrollmentWithInternship?>((ref) => null);