import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:open_filex/open_filex.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../models/certificate.dart';
import '../providers/certificate_provider.dart';

class CertificateScreen extends ConsumerStatefulWidget {
  const CertificateScreen({super.key});

  @override
  ConsumerState<CertificateScreen> createState() => _CertificateScreenState();
}

class _CertificateScreenState extends ConsumerState<CertificateScreen> {
  bool _downloading = false;

  Future<void> _downloadPdf(int enrollmentId) async {
    setState(() => _downloading = true);
    try {
      final path = await ref.read(certificateRepositoryProvider).downloadCertificatePdf(enrollmentId);
      if (mounted) await OpenFilex.open(path);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Could not download certificate. Try again.')),
        );
      }
    } finally {
      if (mounted) setState(() => _downloading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final certAsync = ref.watch(certificateProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      appBar: AppBar(title: const Text('My certificate')),
      body: SafeArea(
        child: certAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, stack) => Center(
            child: Text('Could not load certificate.', style: AppTextStyles.bodyMedium),
          ),
          data: (cert) => cert == null
              ? _buildEmptyState()
              : RefreshIndicator(
            onRefresh: () => ref.refresh(certificateProvider.future),
            child: _buildCertificate(cert),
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
              decoration: BoxDecoration(shape: BoxShape.circle, color: AppColors.surface),
              child: const Icon(Icons.qr_code_2, color: AppColors.amberFlame, size: 32),
            ),
            const SizedBox(height: 20),
            Text('Not issued yet', style: AppTextStyles.h3),
            const SizedBox(height: 8),
            Text(
              'Your certificate will be issued by your company once your internship is completed.',
              textAlign: TextAlign.center,
              style: AppTextStyles.bodyMedium,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCertificate(Certificate cert) {
    final dateFmt = DateFormat('dd MMM yyyy');
    final qrBytes = base64Decode(cert.qrCodeBase64);

    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(16),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            children: [
              Text(cert.internName, style: AppTextStyles.h3),
              const SizedBox(height: 2),
              Text(cert.companyName, style: AppTextStyles.bodySmall),
              const Divider(height: 28),
              Text(cert.internshipTitle, style: AppTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.w600)),
              const SizedBox(height: 2),
              Text(cert.domain, style: AppTextStyles.bodySmall),
              const SizedBox(height: 10),
              Text(
                '${dateFmt.format(cert.startDate)} → ${dateFmt.format(cert.endDate)} · Issued ${dateFmt.format(cert.issuedAt)}',
                style: AppTextStyles.bodySmall,
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Image.memory(qrBytes, width: 180, height: 180),
              ),
              const SizedBox(height: 12),
              Text('Scan to verify on any device', style: AppTextStyles.bodySmall),
              const SizedBox(height: 10),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
                decoration: BoxDecoration(
                  color: AppColors.radioactiveGrass.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(Icons.verified, color: AppColors.radioactiveGrass, size: 14),
                    const SizedBox(width: 6),
                    Text(
                      'Verified on blockchain',
                      style: AppTextStyles.badge.copyWith(color: AppColors.radioactiveGrass),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),
        SizedBox(
          width: double.infinity,
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.amberFlame),
            onPressed: _downloading ? null : () => _downloadPdf(cert.enrollmentId),
            icon: _downloading
                ? const SizedBox(
              height: 18, width: 18,
              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
            )
                : const Icon(Icons.download),
            label: Text(_downloading ? 'Downloading...' : 'Download certificate PDF'),
          ),
        ),
      ],
    );
  }
}