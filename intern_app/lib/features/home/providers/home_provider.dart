import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/enrollment/providers/enrollment_selection_provider.dart';
import '../../auth/providers/auth_provider.dart';
import '../models/home_data.dart';
import '../repository/home_repository.dart';

final homeRepositoryProvider = Provider(
      (ref) => HomeRepository(ref.watch(dioProvider)),
);

final homeDataProvider = FutureProvider<HomeData>((ref) async {
  final selected = ref.watch(selectedEnrollmentProvider);
  if (selected == null) {
    throw StateError('No enrollment selected'); // shouldn't happen if navigation flow is enforced correctly
  }
  return ref.watch(homeRepositoryProvider).fetchHomeData(
    selected.enrollment.id,
    selected.enrollment.internshipId,
  );
});