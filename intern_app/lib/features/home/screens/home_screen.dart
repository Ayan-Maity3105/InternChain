import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../models/home_data.dart';
import '../providers/home_provider.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  String _greeting() {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  String _initials(String name) {
    final parts = name.trim().split(' ');
    if (parts.length == 1) return parts[0].substring(0, 1).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final homeAsync = ref.watch(homeDataProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      body: SafeArea(
        child: homeAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, stack) => Center(
            child: Text(
              'Could not load your dashboard.\nPull down to retry.',
              textAlign: TextAlign.center,
              style: AppTextStyles.bodyMedium,
            ),
          ),
          data: (data) => RefreshIndicator(
            onRefresh: () => ref.refresh(homeDataProvider.future),
            child: ListView(
              padding: const EdgeInsets.all(20),
              children: [
                _buildGreetingRow(data),
                const SizedBox(height: 24),
                _buildInternshipCard(data),
                const SizedBox(height: 24),
                Text('TASK SUMMARY', style: AppTextStyles.label),
                const SizedBox(height: 12),
                _buildTaskSummaryRow(data),
                const SizedBox(height: 24),
                _buildTeaserCard(
                  title: 'Performance report',
                  subtitle: 'Not yet generated',
                ),
                const SizedBox(height: 12),
                _buildTeaserCard(
                  title: 'Certificate',
                  subtitle: 'Not yet issued',
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildGreetingRow(HomeData data) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(_greeting() + ',', style: AppTextStyles.bodyMedium),
              Text(data.internProfile.name, style: AppTextStyles.h2),
            ],
          ),
        ),
        CircleAvatar(
          radius: 22,
          backgroundColor: AppColors.blueBell,
          child: Text(
            _initials(data.internProfile.name),
            style: AppTextStyles.bodyMedium.copyWith(
              color: Colors.white,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildInternshipCard(HomeData data) {
    final dateFmt = DateFormat('dd MMM yyyy');
    return Container(
      padding: const EdgeInsets.all(18),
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
              Text('CURRENT INTERNSHIP', style: AppTextStyles.label),
              _buildStatusPill(data.enrollment.status),
            ],
          ),
          const SizedBox(height: 8),
          Text(data.internshipDetail.title, style: AppTextStyles.h3),
          const SizedBox(height: 4),
          Text(
            '${data.internshipDetail.companyName} · ${data.internshipDetail.domain}',
            style: AppTextStyles.bodySmall,
          ),
          const Divider(height: 24),
          Text(
            '${dateFmt.format(data.internshipDetail.startDate)} → ${dateFmt.format(data.internshipDetail.endDate)}',
            style: AppTextStyles.bodySmall,
          ),
        ],
      ),
    );
  }

  Widget _buildStatusPill(String status) {
    final color = status == 'ONGOING' ? AppColors.blueBell : AppColors.radioactiveGrass;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        status,
        style: AppTextStyles.badge.copyWith(color: color),
      ),
    );
  }

  Widget _buildTaskSummaryRow(HomeData data) {
    final summary = data.taskSummary;
    return Row(
      children: [
        Expanded(child: _statBox('Total', summary.total, AppColors.textPrimary)),
        const SizedBox(width: 12),
        Expanded(child: _statBox('Done', summary.completed, AppColors.radioactiveGrass)),
        const SizedBox(width: 12),
        Expanded(child: _statBox('Pending', summary.pending, AppColors.amberFlame)),
      ],
    );
  }

  Widget _statBox(String label, int value, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        children: [
          Text('$value', style: AppTextStyles.statNumber.copyWith(color: color)),
          const SizedBox(height: 4),
          Text(label, style: AppTextStyles.bodySmall),
        ],
      ),
    );
  }

  Widget _buildTeaserCard({required String title, required String subtitle}) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: AppTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.w600)),
              Text(subtitle, style: AppTextStyles.bodySmall),
            ],
          ),
          const Icon(Icons.access_time, color: AppColors.amberFlame, size: 20),
        ],
      ),
    );
  }
}