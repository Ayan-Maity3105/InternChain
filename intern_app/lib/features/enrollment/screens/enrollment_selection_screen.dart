import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../../../shared/widgets/main_nav_shell.dart';
import '../models/enrollment_with_internship.dart';
import '../providers/enrollment_list_provider.dart';
import '../providers/enrollment_selection_provider.dart';

class EnrollmentSelectionScreen extends ConsumerWidget {
  const EnrollmentSelectionScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final enrollmentsAsync = ref.watch(enrollmentListProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      appBar: AppBar(title: const Text('Internship Enrollments')),
      body: SafeArea(
        child: enrollmentsAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, stack) => Center(
            child: Text('Could not load your enrollments.', style: AppTextStyles.bodyMedium),
          ),
          data: (enrollments) {
            if (enrollments.isEmpty) {
              return Center(
                child: Text('No enrollments found.', style: AppTextStyles.bodyMedium),
              );
            }
            return ListView.separated(
              padding: const EdgeInsets.all(20),
              itemCount: enrollments.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) => _buildEnrollmentCard(context, ref, enrollments[index]),
            );
          },
        ),
      ),
    );
  }

  Widget _buildEnrollmentCard(BuildContext context, WidgetRef ref, EnrollmentWithInternship item) {
    final dateFmt = DateFormat('dd MMM yyyy');
    final statusColor = _statusColor(item.enrollment.status);

    return InkWell(
      onTap: () {
        ref.read(selectedEnrollmentProvider.notifier).state = item;
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(builder: (_) => const MainNavShell()),
            (route) => false,
        );
      },
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(item.internship.title, style: AppTextStyles.h3),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: statusColor.withValues(alpha: 0.15),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    item.enrollment.status,
                    style: AppTextStyles.badge.copyWith(color: statusColor),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              '${item.internship.companyName} · ${item.internship.domain}',
              style: AppTextStyles.bodySmall,
            ),
            const SizedBox(height: 8),
            Text(
              '${dateFmt.format(item.internship.startDate)} → ${dateFmt.format(item.internship.endDate)}',
              style: AppTextStyles.bodySmall,
            ),
          ],
        ),
      ),
    );
  }

  Color _statusColor(String status) {
    switch (status) {
      case 'ONGOING':
        return AppColors.blueBell;
      case 'COMPLETED':
        return AppColors.radioactiveGrass;
      case 'CERTIFICATE_ISSUED':
        return AppColors.radioactiveGrass;
      case 'TERMINATED':
        return AppColors.scarletRush;
      default:
        return AppColors.textMuted;
    }
  }
}