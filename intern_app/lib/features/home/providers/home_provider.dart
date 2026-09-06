import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../models/home_data.dart';
import '../repository/home_repository.dart';

final homeRepositoryProvider = Provider(
      (ref) => HomeRepository(ref.watch(dioProvider)),
);

final homeDataProvider = FutureProvider<HomeData>((ref) async {
  return ref.watch(homeRepositoryProvider).fetchHomeData();
});