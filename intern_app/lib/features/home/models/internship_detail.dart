class InternshipDetail {
  final int id;
  final String title;
  final String domain;
  final String companyName;
  final DateTime startDate;
  final DateTime endDate;

  InternshipDetail({
    required this.id,
    required this.title,
    required this.domain,
    required this.companyName,
    required this.startDate,
    required this.endDate,
  });

  factory InternshipDetail.fromJson(Map<String, dynamic> json) {
    return InternshipDetail(
      id: json['id'],
      title: json['title'],
      domain: json['domain'],
      companyName: json['companyName'],
      startDate: DateTime.parse(json['startDate']),
      endDate: DateTime.parse(json['endDate']),
    );
  }
}
