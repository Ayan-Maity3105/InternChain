import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/auth/providers/auth_provider.dart';
import 'package:intern_app/features/auth/screens/login_screen.dart';
import 'package:intern_app/features/enrollment/screens/enrollment_selection_screen.dart';
import 'package:intern_app/features/home/screens/home_screen.dart';
import 'package:intern_app/features/landing/screens/landing_screen.dart';
import 'package:intern_app/shared/widgets/main_nav_shell.dart';
import '../../../core/theme/app_colors.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen>
    with TickerProviderStateMixin {
  late final AnimationController _entryController;
  late final AnimationController _pulseController;

  late final Animation<double> _fadeAnimation;
  late final Animation<double> _scaleAnimation;
  late final Animation<double> _pulseAnimation;

  @override
  void initState() {
    super.initState();

    // Entry animation: fade + scale in
    _entryController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 500),
    );
    _fadeAnimation = CurvedAnimation(
      parent: _entryController,
      curve: Curves.easeOut,
    );
    _scaleAnimation = Tween<double>(begin: 0.85, end: 1.0).animate(
      CurvedAnimation(parent: _entryController, curve: Curves.easeOutCubic),
    );

    // Pulse animation: loops after entry completes
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1500),
    );
    _pulseAnimation = Tween<double>(begin: 1.0, end: 1.05).animate(
      CurvedAnimation(parent: _pulseController, curve: Curves.easeInOut),
    );

    _entryController.forward().then((_) {
      _pulseController.repeat(reverse: true);
    });

    _checkAuthAndNavigate();
  }

  Future<void> _checkAuthAndNavigate() async {
    final minDisplay = Future.delayed(const Duration(milliseconds: 1800));
    final hasValidToken = await ref.read(authProvider.notifier).hasValidToken();
    await minDisplay;

    if (!mounted) return;

    if (hasValidToken) {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => const EnrollmentSelectionScreen()),
      );
    } else {
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => const LandingScreen()),
      );
    }
  }

  @override
  void dispose() {
    _entryController.dispose();
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      body: Center(
        child: AnimatedBuilder(
          animation: Listenable.merge([_entryController, _pulseController]),
          builder: (context, child) {
            final scale =
                _scaleAnimation.value *
                (_pulseController.isAnimating ? _pulseAnimation.value : 1.0);
            return Opacity(
              opacity: _fadeAnimation.value,
              child: Transform.scale(scale: scale, child: child),
            );
          },
          child: Image.asset('assets/images/logo.png', width: 140, height: 140),
        ),
      ),
    );
  }
}
