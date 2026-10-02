import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/enrollment/providers/enrollment_selection_provider.dart';
import '../../auth/providers/auth_provider.dart';
import '../../home/providers/home_provider.dart';
import '../models/performance_report.dart';
import '../repository/report_repository.dart';

final reportRepositoryProvider = Provider(
      (ref) => ReportRepository(ref.watch(dioProvider)),
);

final reportProvider = FutureProvider<PerformanceReport?>((ref) async {
  final selected = ref.watch(selectedEnrollmentProvider);
  if (selected == null) throw StateError('No enrollment selected');
  return ref.watch(reportRepositoryProvider).fetchReport(selected.enrollment.id);
});