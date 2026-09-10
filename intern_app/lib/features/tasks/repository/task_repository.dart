import 'package:dio/dio.dart';
import '../models/task.dart';

class TaskRepository {
  final Dio _dio;

  TaskRepository(this._dio);

  Future<List<Task>> fetchMyTasks() async {
    final response = await _dio.get('/task/me');
    return (response.data as List).map((t) => Task.fromJson(t)).toList();
  }

  Future<Task> fetchTaskDetail(int taskId) async {
    final response = await _dio.get('/task/$taskId');
    return Task.fromJson(response.data);
  }

  Future<Task> updateTaskStatus(int taskId, TaskStatus newStatus) async {
    final response = await _dio.patch(
      '/task/$taskId/status',
      data: {'status': taskStatusToApiString(newStatus)},
    );
    return Task.fromJson(response.data);
  }
}