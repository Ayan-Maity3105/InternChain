import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/certificate/providers/certificate_provider.dart';
import 'package:intern_app/features/verify/screens/qr_scanner_screen.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../../enrollment/providers/enrollment_selection_provider.dart';
import '../../report/providers/report_provider.dart';
import '../../profile/screens/profile_screen.dart';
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
    final selected = ref.watch(selectedEnrollmentProvider);
    final reportAsync = ref.watch(reportProvider);
    final certAsync = ref.watch(certificateProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      body: SafeArea(
        child: homeAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, stack) => RefreshIndicator(
            onRefresh: () => _refresh(ref),
            child: ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              children: [
                SizedBox(height: MediaQuery.of(context).size.height * 0.3),
                Center(
                  child: Text(
                    'Could not load your dashboard.\nPull down to retry.',
                    textAlign: TextAlign.center,
                    style: AppTextStyles.bodyMedium,
                  ),
                ),
                const SizedBox(height: 16),
                Center(
                  child: TextButton(
                    onPressed: () => _refresh(ref),
                    child: const Text('Retry'),
                  ),
                ),
              ],
            ),
          ),
          data: (data) => RefreshIndicator(
            onRefresh: () => _refresh(ref),
            child: ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(20),
              children: [
                _buildGreetingRow(context, data),
                const SizedBox(height: 24),
                _buildInternshipCard(data, selected?.enrollment.status ?? ''),
                const SizedBox(height: 24),
                Text('TASK SUMMARY', style: AppTextStyles.label),
                const SizedBox(height: 12),
                _buildTaskSummaryRow(data),
                const SizedBox(height: 24),
                _buildReportTeaser(reportAsync),
                const SizedBox(height: 12),
                _buildCertTeaser(
                  certAsync,
                ), // wired properly once certificate module exists
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildGreetingRow(BuildContext context, HomeData data) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('${_greeting()},', style: AppTextStyles.bodyMedium),
              Text(data.internProfile.name, style: AppTextStyles.h2),
            ],
          ),
        ),
        GestureDetector(
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => const ProfileScreen()),
            );
          },
          child: CircleAvatar(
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
        ),

        IconButton(
          icon: const Icon(Icons.qr_code_scanner),
          onPressed: () => Navigator.push(
            context,
            MaterialPageRoute(builder: (_) => const QrScannerScreen()),
          ),
        ),
      ],
    );
  }

  Widget _buildInternshipCard(HomeData data, String status) {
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
              _buildStatusPill(status),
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
    final color = status == 'ONGOING'
        ? AppColors.blueBell
        : AppColors.radioactiveGrass;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(status, style: AppTextStyles.badge.copyWith(color: color)),
    );
  }

  Widget _buildTaskSummaryRow(HomeData data) {
    final summary = data.taskSummary;
    return Row(
      children: [
        Expanded(
          child: _statBox('Total', summary.total, AppColors.textPrimary),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _statBox(
            'Done',
            summary.completed,
            AppColors.radioactiveGrass,
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _statBox('Pending', summary.pending, AppColors.amberFlame),
        ),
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
          Text(
            '$value',
            style: AppTextStyles.statNumber.copyWith(color: color),
          ),
          const SizedBox(height: 4),
          Text(label, style: AppTextStyles.bodySmall),
        ],
      ),
    );
  }

  Widget _buildReportTeaser(AsyncValue reportAsync) {
    return reportAsync.when(
      loading: () => _teaserCard(
        title: 'Performance report',
        subtitle: 'Loading...',
        ready: false,
      ),
      error: (_, __) => _teaserCard(
        title: 'Performance report',
        subtitle: 'Not yet generated',
        ready: false,
      ),
      data: (report) => report == null
          ? _teaserCard(
              title: 'Performance report',
              subtitle: 'Not yet generated',
              ready: false,
            )
          : _teaserCard(
              title: 'Performance report',
              subtitle: 'Ready to download',
              ready: true,
            ),
    );
  }

  Widget _buildCertTeaser(AsyncValue certAsync) {
    return certAsync.when(
      loading: () => _teaserCard(
        title: 'Certificate',
        subtitle: 'Loading...',
        ready: false,
      ),
      error: (_, __) => _teaserCard(
        title: 'Certificate',
        subtitle: 'Not yet issued',
        ready: false,
      ),
      data: (cert) => cert == null
          ? _teaserCard(
              title: 'Certificate',
              subtitle: 'Not yet issued',
              ready: false,
            )
          : _teaserCard(
              title: 'Certificate',
              subtitle: 'Ready to download',
              ready: true,
            ),
    );
  }

  Widget _teaserCard({
    required String title,
    required String subtitle,
    required bool ready,
  }) {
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
              Text(
                title,
                style: AppTextStyles.bodyLarge.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              Text(
                subtitle,
                style: AppTextStyles.bodySmall.copyWith(
                  color: ready
                      ? AppColors.radioactiveGrass
                      : AppColors.textSecondary,
                ),
              ),
            ],
          ),
          Icon(
            ready ? Icons.download : Icons.access_time,
            color: ready ? AppColors.radioactiveGrass : AppColors.amberFlame,
            size: 20,
          ),
        ],
      ),
    );
  }

  Future<void> _refresh(WidgetRef ref) async {
    ref.invalidate(homeDataProvider);
    try {
      await ref.read(homeDataProvider.future);
    } catch (_) {} // error state is shown by the provider itself
  }
}
