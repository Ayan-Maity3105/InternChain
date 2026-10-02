import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/landing/screens/landing_screen.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../../auth/providers/auth_provider.dart';
import '../../auth/screens/login_screen.dart';
import '../../enrollment/providers/enrollment_list_provider.dart';
import '../../enrollment/providers/enrollment_selection_provider.dart';
import '../../enrollment/screens/enrollment_selection_screen.dart';
import '../../home/providers/home_provider.dart';

class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final homeAsync = ref.watch(homeDataProvider);
    final enrollmentsAsync = ref.watch(enrollmentListProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      appBar: AppBar(title: const Text('Profile')),
      body: SafeArea(
        child: homeAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (_, __) => Center(child: Text('Could not load profile.', style: AppTextStyles.bodyMedium)),
          data: (data) => ListView(
            padding: const EdgeInsets.all(20),
            children: [
              _buildIdentityCard(data.internProfile.name, data.internProfile.email),
              const SizedBox(height: 24),
              Text('INTERNSHIPS', style: AppTextStyles.label),
              const SizedBox(height: 12),
              enrollmentsAsync.when(
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (_, __) => Text('Could not load stats.', style: AppTextStyles.bodyMedium),
                data: (enrollments) {
                  final total = enrollments.length;
                  final ongoing = enrollments.where((e) => e.enrollment.status == 'ONGOING').length;
                  final completed = enrollments.where((e) =>
                  e.enrollment.status == 'COMPLETED' || e.enrollment.status == 'CERTIFICATE_ISSUED').length;
                  return _buildStatsRow(total, ongoing, completed);
                },
              ),
              const SizedBox(height: 32),
              _buildActionTile(
                icon: Icons.swap_horiz,
                label: 'Switch enrollment',
                onTap: () {
                  ref.read(selectedEnrollmentProvider.notifier).state = null;
                  Navigator.pushAndRemoveUntil(
                    context,
                    MaterialPageRoute(builder: (_) => const EnrollmentSelectionScreen()),
                      (route) => false,
                  );
                },
              ),
              const SizedBox(height: 12),
              _buildActionTile(
                icon: Icons.logout,
                label: 'Logout',
                color: AppColors.scarletRush,
                onTap: () async {
                  await ref.read(authProvider.notifier).logout();
                  ref.read(selectedEnrollmentProvider.notifier).state = null;
                  if (context.mounted) {
                    Navigator.pushAndRemoveUntil(
                      context,
                      MaterialPageRoute(builder: (_) => const LandingScreen()),
                          (route) => false,
                    );
                  }
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildIdentityCard(String name, String email) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        children: [
          CircleAvatar(
            radius: 32,
            backgroundColor: AppColors.blueBell,
            child: Text(
              name.isNotEmpty ? name[0].toUpperCase() : '?',
              style: AppTextStyles.h2.copyWith(color: Colors.white),
            ),
          ),
          const SizedBox(height: 12),
          Text(name, style: AppTextStyles.h3),
          const SizedBox(height: 4),
          Text(email, style: AppTextStyles.bodySmall),
        ],
      ),
    );
  }

  Widget _buildStatsRow(int total, int ongoing, int completed) {
    return Row(
      children: [
        Expanded(child: _statBox('Total', total)),
        const SizedBox(width: 12),
        Expanded(child: _statBox('Ongoing', ongoing)),
        const SizedBox(width: 12),
        Expanded(child: _statBox('Completed', completed)),
      ],
    );
  }

  Widget _statBox(String label, int value) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        children: [
          Text('$value', style: AppTextStyles.statNumber),
          const SizedBox(height: 4),
          Text(label, style: AppTextStyles.bodySmall),
        ],
      ),
    );
  }

  Widget _buildActionTile({
    required IconData icon,
    required String label,
    required VoidCallback onTap,
    Color? color,
  }) {
    final tileColor = color ?? AppColors.textPrimary;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.border),
        ),
        child: Row(
          children: [
            Icon(icon, color: tileColor, size: 20),
            const SizedBox(width: 12),
            Text(label, style: AppTextStyles.bodyLarge.copyWith(color: tileColor, fontWeight: FontWeight.w600)),
          ],
        ),
      ),
    );
  }
}