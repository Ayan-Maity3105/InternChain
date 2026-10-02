import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../models/task.dart';
import '../repository/task_repository.dart';

final taskRepositoryProvider = Provider(
      (ref) => TaskRepository(ref.watch(dioProvider)),
);

// List of all tasks — FutureProvider since it's a fetch-and-display case
final tasksListProvider = FutureProvider<List<Task>>((ref) async {
  return ref.watch(taskRepositoryProvider).fetchMyTasks();
});

// Selected filter tab state — simple enough for StateProvider (just one value, no logic)
enum TaskFilter { all, inProgress, submitted, completed }

final taskFilterProvider = StateProvider<TaskFilter>((ref) => TaskFilter.all);