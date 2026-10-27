import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/landing/screens/landing_screen.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../../auth/providers/auth_provider.dart';
import '../../../shared/widgets/main_nav_shell.dart';
import '../models/verification_result.dart';
import 'qr_scanner_screen.dart';

class VerificationResultScreen extends ConsumerWidget {
  final VerificationResult result;
  const VerificationResultScreen({super.key, required this.result});

  Future<void> _handleDone(BuildContext context, WidgetRef ref) async {
    final hasToken = await ref.read(authProvider.notifier).hasValidToken();
    if (!context.mounted) return;

    Navigator.pushAndRemoveUntil(
      context,
      MaterialPageRoute(
        builder: (_) => hasToken ? const MainNavShell() : const LandingScreen(),
      ),
          (route) => false,
    );
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      body: SafeArea(
        child: result.verified ? _buildVerified(context, ref) : _buildNotVerified(context, ref),
      ),
    );
  }

  Widget _buildNotVerified(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.all(32),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.cancel, color: AppColors.scarletRush, size: 64),
          const SizedBox(height: 20),
          Text('Certificate not verified', style: AppTextStyles.h2, textAlign: TextAlign.center),
          const SizedBox(height: 8),
          Text(result.message, textAlign: TextAlign.center, style: AppTextStyles.bodyMedium),
          const SizedBox(height: 32),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () => _handleDone(context, ref),
              child: const Text('Done'),
            ),
          ),
          const SizedBox(height: 10),
          SizedBox(
            width: double.infinity,
            child: TextButton(
              onPressed: () => Navigator.pushReplacement(
                context,
                MaterialPageRoute(builder: (_) => const QrScannerScreen()),
              ),
              child: const Text('Scan another'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVerified(BuildContext context, WidgetRef ref) {
    final cert = result.certificate!;
    final dateFmt = DateFormat('MMM yyyy');

    return Padding(
      padding: const EdgeInsets.all(32),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Icon(Icons.verified, color: AppColors.radioactiveGrass, size: 64),
          const SizedBox(height: 16),
          Text('Certificate verified', style: AppTextStyles.h2.copyWith(color: AppColors.radioactiveGrass)),
          const SizedBox(height: 24),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: AppColors.surface,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _row('Intern', cert.internName),
                _row('Company', cert.companyName),
                _row('Internship', cert.internshipTitle),
                _row('Domain', cert.domain),
                _row('Duration', '${dateFmt.format(cert.startDate)} → ${dateFmt.format(cert.endDate)}'),
                _row('Issued', DateFormat('dd MMM yyyy').format(cert.issuedAt)),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Text('Verified on the InternChain blockchain', style: AppTextStyles.bodySmall),
          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton(
              onPressed: () => _handleDone(context, ref),
              child: const Text('Done'),
            ),
          ),
          const SizedBox(height: 10),
          SizedBox(
            width: double.infinity,
            child: TextButton(
              onPressed: () => Navigator.pushReplacement(
                context,
                MaterialPageRoute(builder: (_) => const QrScannerScreen()),
              ),
              child: const Text('Scan another'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _row(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTextStyles.bodyMedium),
          Flexible(
            child: Text(
              value,
              textAlign: TextAlign.right,
              style: AppTextStyles.bodyMedium.copyWith(fontWeight: FontWeight.w600),
            ),
          ),
        ],
      ),
    );
  }
}