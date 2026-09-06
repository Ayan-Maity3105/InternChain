class TaskSummary {
  final int total;
  final int pending;
  final int inProgress;
  final int submitted;
  final int completed;

  TaskSummary({
    required this.total,
    required this.pending,
    required this.inProgress,
    required this.submitted,
    required this.completed,
  });

  factory TaskSummary.fromJson(Map<String, dynamic> json) {
    return TaskSummary(
      total: json['total'],
      pending: json['pending'],
      inProgress: json['inProgress'],
      submitted: json['submitted'],
      completed: json['completed'],
    );
  }
}