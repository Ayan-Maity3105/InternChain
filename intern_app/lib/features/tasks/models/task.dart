enum TaskStatus { pending, inProgress, submitted, completed }

TaskStatus taskStatusFromString(String value) {
  switch (value) {
    case 'PENDING':
      return TaskStatus.pending;
    case 'IN_PROGRESS':
      return TaskStatus.inProgress;
    case 'SUBMITTED':
      return TaskStatus.submitted;
    case 'COMPLETED':
      return TaskStatus.completed;
    default:
      throw ArgumentError('Unknown TaskStatus: $value');
  }
}

String taskStatusToApiString(TaskStatus status) {
  switch (status) {
    case TaskStatus.pending:
      return 'PENDING';
    case TaskStatus.inProgress:
      return 'IN_PROGRESS';
    case TaskStatus.submitted:
      return 'SUBMITTED';
    case TaskStatus.completed:
      return 'COMPLETED';
  }
}

class Task {
  final int id;
  final int enrollmentId;
  final String title;
  final String description;
  final DateTime dueDate;
  final TaskStatus status;
  final int? rating;
  final String? reviewNote;
  final DateTime assignedAt;
  final DateTime? completedAt;

  Task({
    required this.id,
    required this.enrollmentId,
    required this.title,
    required this.description,
    required this.dueDate,
    required this.status,
    this.rating,
    this.reviewNote,
    required this.assignedAt,
    this.completedAt,
  });

  factory Task.fromJson(Map<String, dynamic> json) {
    return Task(
      id: json['id'],
      enrollmentId: json['enrollmentId'],
      title: json['title'],
      description: json['description'],
      dueDate: DateTime.parse(json['dueDate']),
      status: taskStatusFromString(json['status']),
      rating: json['rating'],
      reviewNote: json['reviewNote'],
      assignedAt: DateTime.parse(json['assignedAt']),
      completedAt: json['completedAt'] != null ? DateTime.parse(json['completedAt']) : null,
    );
  }
}