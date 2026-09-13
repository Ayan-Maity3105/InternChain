enum ReportCategory { excellent, good, average, needsImprovement }

ReportCategory reportCategoryFromString(String value) {
  switch (value) {
    case 'EXCELLENT':
      return ReportCategory.excellent;
    case 'GOOD':
      return ReportCategory.good;
    case 'AVERAGE':
      return ReportCategory.average;
    case 'NEEDS_IMPROVEMENT':
      return ReportCategory.needsImprovement;
    default:
      throw ArgumentError('Unknown ReportCategory: $value');
  }
}

class PerformanceReport {
  final int id;
  final int enrollmentId;
  final int readinessScore;
  final ReportCategory category;
  final String strengths;
  final String improvements;
  final String summary;
  final DateTime generatedAt;

  PerformanceReport({
    required this.id,
    required this.enrollmentId,
    required this.readinessScore,
    required this.category,
    required this.strengths,
    required this.improvements,
    required this.summary,
    required this.generatedAt,
  });

  factory PerformanceReport.fromJson(Map<String, dynamic> json) {
    return PerformanceReport(
      id: json['id'],
      enrollmentId: json['enrollmentId'],
      readinessScore: json['readinessScore'],
      category: reportCategoryFromString(json['category']),
      strengths: json['strengths'],
      improvements: json['improvements'],
      summary: json['summary'],
      generatedAt: DateTime.parse(json['generatedAt']),
    );
  }
}