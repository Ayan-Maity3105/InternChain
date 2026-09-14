import '../../certificate/models/certificate.dart';

class VerificationResult {
  final bool verified;
  final String message;
  final Certificate? certificate;

  VerificationResult({required this.verified, required this.message, this.certificate});

  factory VerificationResult.fromJson(Map<String, dynamic> json) {
    return VerificationResult(
      verified: json['verified'],
      message: json['message'],
      certificate: json['certificate'] != null ? Certificate.fromJson(json['certificate']) : null,
    );
  }
}