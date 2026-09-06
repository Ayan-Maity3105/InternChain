class Enrollment {
  final int id;
  final int internId;
  final int internshipId;
  final String status;

  Enrollment({
    required this.id,
    required this.internId,
    required this.internshipId,
    required this.status,
  });

  factory Enrollment.fromJson(Map<String, dynamic> json) {
    return Enrollment(
      id: json['id'],
      internId: json['internId'],
      internshipId: json['internshipId'],
      status: json['status'],
    );
  }
}
