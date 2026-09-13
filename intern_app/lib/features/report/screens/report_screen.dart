import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:open_filex/open_filex.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../models/performance_report.dart';
import '../providers/report_provider.dart';

class ReportScreen extends ConsumerStatefulWidget {
  const ReportScreen({super.key});

  @override
  ConsumerState<ReportScreen> createState() => _ReportScreenState();
}

class _ReportScreenState extends ConsumerState<ReportScreen> {
  bool _downloading = false;

  Future<void> _downloadPdf(int enrollmentId) async {
    setState(() => _downloading = true);
    try {
      final path = await ref.read(reportRepositoryProvider).downloadReportPdf(enrollmentId);
      if (mounted) await OpenFilex.open(path);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Could not download report. Try again.')),
        );
      }
    } finally {
      if (mounted) setState(() => _downloading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final reportAsync = ref.watch(reportProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      appBar: AppBar(title: const Text('Performance report')),
      body: SafeArea(
        child: reportAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, stack) => Center(
            child: Text('Could not load report.', style: AppTextStyles.bodyMedium),
          ),
          data: (report) => report == null
              ? _buildEmptyState()
              : RefreshIndicator(
            onRefresh: () => ref.refresh(reportProvider.future),
            child: _buildReport(report),
          ),
        ),
      ),
    );
  }


  Widget _buildEmptyState() {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AppColors.surface,
              ),
              child: const Icon(Icons.access_time, color: AppColors.amberFlame, size: 32),
            ),
            const SizedBox(height: 20),
            Text('Not available yet', style: AppTextStyles.h3),
            const SizedBox(height: 8),
            Text(
              'Your performance report will be available once your internship is completed and reviewed.',
              textAlign: TextAlign.center,
              style: AppTextStyles.bodyMedium,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildReport(PerformanceReport report) {
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Text(
          'Generated ${DateFormat('dd MMM yyyy').format(report.generatedAt)}',
          style: AppTextStyles.bodySmall,
        ),
        const SizedBox(height: 20),
        _buildScoreCard(report),
        const SizedBox(height: 24),
        Text('SUMMARY', style: AppTextStyles.label),
        const SizedBox(height: 8),
        Text(report.summary, style: AppTextStyles.bodyMedium),
        const SizedBox(height: 24),
        _buildBulletSection('STRENGTHS', report.strengths, AppColors.radioactiveGrass),
        const SizedBox(height: 20),
        _buildBulletSection('AREAS TO IMPROVE', report.improvements, AppColors.amberFlame),
        const SizedBox(height: 28),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.amberFlame),
            onPressed: _downloading ? null : () => _downloadPdf(report.enrollmentId),
            icon: _downloading
                ? const SizedBox(
              height: 18, width: 18,
              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
            )
                : const Icon(Icons.download),
            label: Text(_downloading ? 'Downloading...' : 'Download report PDF'),
          ),
        ),
      ],
    );
  }

  Widget _buildScoreCard(PerformanceReport report) {
    final categoryColor = _categoryColor(report.category);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        children: [
          Text('READINESS SCORE', style: AppTextStyles.label),
          const SizedBox(height: 8),
          Text(
            '${report.readinessScore}',
            style: AppTextStyles.statNumber.copyWith(fontSize: 48, color: categoryColor),
          ),
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
            decoration: BoxDecoration(
              color: categoryColor.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              _categoryLabel(report.category),
              style: AppTextStyles.badge.copyWith(color: categoryColor),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBulletSection(String title, String content, Color accentColor) {
    // Splits on newlines; falls back to the whole string as one bullet if no newlines exist
    final points = content.split('\n').where((line) => line.trim().isNotEmpty).toList();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: AppTextStyles.label.copyWith(color: accentColor)),
        const SizedBox(height: 10),
        ...points.map((point) => Padding(
          padding: const EdgeInsets.only(bottom: 6),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('•  ', style: AppTextStyles.bodyMedium.copyWith(color: accentColor)),
              Expanded(
                child: Text(point.trim(), style: AppTextStyles.bodyMedium),
              ),
            ],
          ),
        )),
      ],
    );
  }

  Color _categoryColor(ReportCategory category) {
    switch (category) {
      case ReportCategory.excellent:
        return AppColors.radioactiveGrass;
      case ReportCategory.good:
        return AppColors.blueBell;
      case ReportCategory.average:
        return AppColors.amberFlame;
      case ReportCategory.needsImprovement:
        return AppColors.scarletRush;
    }
  }

  String _categoryLabel(ReportCategory category) {
    switch (category) {
      case ReportCategory.excellent:
        return 'Excellent';
      case ReportCategory.good:
        return 'Good';
      case ReportCategory.average:
        return 'Average';
      case ReportCategory.needsImprovement:
        return 'Needs Improvement';
    }
  }
}