class Certificate {
  final int id;
  final int enrollmentId;
  final String internName;
  final String companyName;
  final String internshipTitle;
  final String domain;
  final DateTime startDate;
  final DateTime endDate;
  final DateTime issuedAt;
  final String sha256Hash;
  final String transactionHash;
  final String qrCodeBase64;

  Certificate({
    required this.id,
    required this.enrollmentId,
    required this.internName,
    required this.companyName,
    required this.internshipTitle,
    required this.domain,
    required this.startDate,
    required this.endDate,
    required this.issuedAt,
    required this.sha256Hash,
    required this.transactionHash,
    required this.qrCodeBase64,
  });

  factory Certificate.fromJson(Map<String, dynamic> json) {
    return Certificate(
      id: json['id'],
      enrollmentId: json['enrollmentId'],
      internName: json['internName'],
      companyName: json['companyName'],
      internshipTitle: json['internshipTitle'],
      domain: json['domain'],
      startDate: DateTime.parse(json['startDate']),
      endDate: DateTime.parse(json['endDate']),
      issuedAt: DateTime.parse(json['issuedAt']),
      sha256Hash: json['sha256Hash'],
      transactionHash: json['transactionHash'],
      qrCodeBase64: json['qrCodeBase64'],
    );
  }
}