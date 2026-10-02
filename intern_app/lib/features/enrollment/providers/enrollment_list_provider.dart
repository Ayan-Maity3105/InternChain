import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../models/enrollment_with_internship.dart';
import '../repository/enrollment_repository.dart';

final enrollmentRepositoryProvider = Provider(
      (ref) => EnrollmentRepository(ref.watch(dioProvider)),
);

final enrollmentListProvider = FutureProvider<List<EnrollmentWithInternship>>((ref) async {
  return ref.watch(enrollmentRepositoryProvider).fetchAllEnrollmentsWithDetails();
});