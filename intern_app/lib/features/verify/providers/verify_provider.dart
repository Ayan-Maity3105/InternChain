import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../repository/verify_repository.dart';

final verifyRepositoryProvider = Provider((ref) => VerifyRepository(ref.watch(dioProvider)));