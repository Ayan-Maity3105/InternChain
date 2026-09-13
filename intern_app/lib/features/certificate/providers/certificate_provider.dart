import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../../enrollment/providers/enrollment_selection_provider.dart';
import '../models/certificate.dart';
import '../repository/certificate_repository.dart';

final certificateRepositoryProvider = Provider(
      (ref) => CertificateRepository(ref.watch(dioProvider)),
);

final certificateProvider = FutureProvider<Certificate?>((ref) async {
  final selected = ref.watch(selectedEnrollmentProvider);
  if (selected == null) throw StateError('No enrollment selected');
  return ref.watch(certificateRepositoryProvider).fetchCertificate(selected.enrollment.id);
});