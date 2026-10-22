import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/enrollment/screens/enrollment_selection_screen.dart';
import 'package:intern_app/features/home/screens/home_screen.dart';
import 'package:intern_app/shared/widgets/gradient_button.dart';
import 'package:intern_app/shared/widgets/main_nav_shell.dart';
import 'package:intern_app/shared/widgets/particle_background.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../providers/auth_provider.dart';
import 'set_password_screen.dart';
// import '../../home/screens/home_screen.dart'; // once Home exists

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _obscurePassword = true;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);
    // 1. Fetch current keyboard inset height dynamically
    final keyboardHeight = MediaQuery.of(context).viewInsets.bottom;

    // React to state changes: navigate once login succeeds or needs reset
    ref.listen(authProvider, (previous, next) {
      if (next.status == AuthStatus.needsPasswordReset) {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const SetPasswordScreen()),
        );
      } else if (next.status == AuthStatus.authenticated) {
        Navigator.pushAndRemoveUntil(
          context,
          MaterialPageRoute(builder: (_) => const EnrollmentSelectionScreen()),
          (route) => false,
        );
      }
    });

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      body: SafeArea(
        child: LayoutBuilder(
          builder: (context, viewportConstraints) {
            return SingleChildScrollView(
              padding: EdgeInsets.fromLTRB(24, 0, 24, 24),
              child: ConstrainedBox(
                constraints: BoxConstraints(
                  // Forces the Column to stretch full-screen for true centering
                  minHeight: viewportConstraints.maxHeight,
                ),
                child: IntrinsicHeight(
                  child: Column(
                    mainAxisSize: MainAxisSize.max,
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Adding top padding padding safety if viewport completely shrinks
                      const SizedBox(height: 24),
                      Image.asset(
                        'assets/images/logo.png',
                        width: 72,
                        height: 72,
                      ),
                      const SizedBox(height: 24),
                      Text('Welcome back', style: AppTextStyles.h1),
                      const SizedBox(height: 4),
                      Text(
                        'Sign in to your account',
                        style: AppTextStyles.bodyMedium,
                      ),
                      const SizedBox(height: 32),

                      Text('EMAIL', style: AppTextStyles.label),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _emailController,
                        keyboardType: TextInputType.emailAddress,
                        style: AppTextStyles.bodyLarge,
                        decoration: const InputDecoration(
                          hintText: 'you@mail.com',
                        ),
                      ),
                      const SizedBox(height: 20),

                      Text('PASSWORD', style: AppTextStyles.label),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _passwordController,
                        obscureText: _obscurePassword,
                        style: AppTextStyles.bodyLarge,
                        decoration: InputDecoration(
                          hintText: '••••••••',
                          suffixIcon: IconButton(
                            icon: Icon(
                              _obscurePassword
                                  ? Icons.visibility_off
                                  : Icons.visibility,
                              color: AppColors.textMuted,
                            ),
                            onPressed: () => setState(
                              () => _obscurePassword = !_obscurePassword,
                            ),
                          ),
                        ),
                      ),

                      if (authState.status == AuthStatus.error) ...[
                        const SizedBox(height: 12),
                        Text(
                          authState.errorMessage ?? '',
                          style: AppTextStyles.bodySmall.copyWith(
                            color: AppColors.scarletRush,
                          ),
                        ),
                      ],

                      const SizedBox(height: 28),
                      SizedBox(
                        width: double.infinity,
                        child: GradientButton(
                          label: 'Login',
                          loading: authState.status == AuthStatus.loading,
                          onPressed: authState.status == AuthStatus.loading
                              ? null
                              : () => ref
                                    .read(authProvider.notifier)
                                    .login(
                                      _emailController.text.trim(),
                                      _passwordController.text,
                                    ),
                        ),
                      ),
                      const SizedBox(height: 16),
                      Center(
                        child: Text(
                          'Trouble signing in? Contact your company admin.',
                          style: AppTextStyles.bodySmall,
                        ),
                      ),
                      const SizedBox(height: 24),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}
