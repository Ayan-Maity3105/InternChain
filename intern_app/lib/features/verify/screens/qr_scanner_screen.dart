import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../providers/verify_provider.dart';
import 'verification_result_screen.dart';

class QrScannerScreen extends ConsumerStatefulWidget {
  const QrScannerScreen({super.key});

  @override
  ConsumerState<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends ConsumerState<QrScannerScreen> {
  bool _handled = false; // guards against firing multiple times per scan

  Future<void> _onDetect(BarcodeCapture capture) async {
    if (_handled) return;
    final code = capture.barcodes.first.rawValue;
    if (code == null) return;

    setState(() => _handled = true);

    try {
      final hash = _extractHash(code);
      if (hash == null) {
        throw Exception('QR code does not contain a valid certificate hash');
      }

      final result = await ref.read(verifyRepositoryProvider).verifyHash(hash);
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => VerificationResultScreen(result: result)),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Verification failed. Try scanning again.')),
      );
      setState(() => _handled = false);
    }
  }

  String? _extractHash(String scannedValue) {
    try {
      final uri = Uri.parse(scannedValue);
      return uri.queryParameters['hash'];
    } catch (e) {
      return null; // not a valid URI at all
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(title: const Text('Scan certificate'), backgroundColor: Colors.black),
      body: Stack(
        children: [
          MobileScanner(onDetect: _onDetect),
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
                _handled ? 'Verifying certificate on blockchain...' : 'Point camera at a certificate QR code',
                style: AppTextStyles.bodyMedium.copyWith(color: Colors.white),
              ),
            ),
          ),
        ],
      ),
    );
  }
}