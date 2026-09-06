class InternProfile {
  final int id;
  final String name;
  final String email;

  InternProfile({required this.id, required this.name, required this.email});

  factory InternProfile.fromJson(Map<String, dynamic> json) {
    return InternProfile(
      id: json['id'],
      name: json['name'],
      email: json['email'],
    );
  }
}