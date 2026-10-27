import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../models/verification_result.dart';
import '../providers/verify_provider.dart';
import 'verification_result_screen.dart';

class QrScannerScreen extends ConsumerStatefulWidget {
  const QrScannerScreen({super.key});

  @override
  ConsumerState<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends ConsumerState<QrScannerScreen> {
  final MobileScannerController _scanner = MobileScannerController(
    detectionSpeed: DetectionSpeed.noDuplicates,
    formats: [BarcodeFormat.qrCode],
  );

  bool _handled = false;
  DateTime? _lastErrorAt;

  @override
  void dispose() {
    _scanner.dispose();
    super.dispose();
  }

  Future<void> _onDetect(BarcodeCapture capture) async {
    if (_handled) return;
    final code = capture.barcodes.isEmpty ? null : capture.barcodes.first.rawValue;
    if (code == null || code.trim().isEmpty) return;

    setState(() => _handled = true);

    final hash = _extractHash(code.trim());

    // Not an InternChain certificate QR -> show as not verified (forged/foreign)
    if (hash == null) {
      await _showResult(VerificationResult(
        verified: false,
        message: 'This QR code is not a valid InternChain certificate. Do not trust this document.',
      ));
      return;
    }

    try {
      final result = await ref.read(verifyRepositoryProvider).verifyHash(hash);
      await _showResult(result);
    } on DioException {
      _showErrorOnce('Could not reach the server. Check your connection and try again.');
    } catch (_) {
      _showErrorOnce('Something went wrong. Try scanning again.');
    }
  }

  Future<void> _showResult(VerificationResult result) async {
    await _scanner.stop();
    if (!mounted) return;
    Navigator.pushReplacement(
      context,
      MaterialPageRoute(builder: (_) => VerificationResultScreen(result: result)),
    );
  }

  // Real failures only (network/server). Cooldown stops snackbar spam.
  void _showErrorOnce(String message) {
    final now = DateTime.now();
    final recentlyShown = _lastErrorAt != null && now.difference(_lastErrorAt!) < const Duration(seconds: 4);
    if (!recentlyShown && mounted) {
      _lastErrorAt = now;
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(content: Text(message)));
    }
    // Allow a retry after a short pause instead of instantly
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) setState(() => _handled = false);
    });
  }

  // Accepts only internchain://verify?hash=<64 hex chars>
  String? _extractHash(String scanned) {
    final uri = Uri.tryParse(scanned);
    if (uri == null || uri.scheme != 'internchain' || uri.host != 'verify') return null;
    final hash = uri.queryParameters['hash'];
    if (hash == null || !RegExp(r'^[a-fA-F0-9]{64}$').hasMatch(hash)) return null;
    return hash;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(title: const Text('Scan certificate'), backgroundColor: Colors.black),
      body: Stack(
        children: [
          MobileScanner(controller: _scanner, onDetect: _onDetect),
          Center(
            child: Container(
              width: 240,
              height: 240,
              decoration: BoxDecoration(
                border: Border.all(color: AppColors.blueBell, width: 3),
                borderRadius: BorderRadius.circular(16),
              ),
            ),
          ),
          Positioned(
            bottom: 60,
            left: 0,
            right: 0,
            child: Center(
              child: Text(
                _handled ? 'Verifying certificate...' : 'Point camera at a certificate QR code',
                style: AppTextStyles.bodyMedium.copyWith(color: Colors.white),
              ),
            ),
          ),
        ],
      ),
    );
  }
}