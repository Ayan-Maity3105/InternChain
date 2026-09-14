import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/home/screens/home_screen.dart';
import 'package:intern_app/shared/widgets/main_nav_shell.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../providers/auth_provider.dart';

class SetPasswordScreen extends ConsumerStatefulWidget {
  const SetPasswordScreen({super.key});

  @override
  ConsumerState<SetPasswordScreen> createState() => _SetPasswordScreenState();
}

class _SetPasswordScreenState extends ConsumerState<SetPasswordScreen> {
  final _newPasswordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  bool get _hasMinLength => _newPasswordController.text.length >= 8;
  bool get _hasNumber => RegExp(r'[0-9]').hasMatch(_newPasswordController.text);
  bool get _hasSpecialChar =>
      RegExp(r'[!@#$%^&*(),.?":{}|<>]').hasMatch(_newPasswordController.text);
  bool get _passwordsMatch =>
      _newPasswordController.text.isNotEmpty &&
      _newPasswordController.text == _confirmPasswordController.text;

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    ref.listen(authProvider, (previous, next) {
      if (next.status == AuthStatus.authenticated) {
        Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => const MainNavShell()));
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
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text('Set a new password', style: AppTextStyles.h1),
                      const SizedBox(height: 4),
                      Text(
                        'Your company created this account. Choose your own password to continue.',
                        style: AppTextStyles.bodyMedium,
                      ),
                      const SizedBox(height: 32),

                      Text('NEW PASSWORD', style: AppTextStyles.label),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _newPasswordController,
                        obscureText: true,
                        style: AppTextStyles.bodyLarge,
                        onChanged: (_) => setState(() {}),
                      ),
                      const SizedBox(height: 20),

                      Text('CONFIRM PASSWORD', style: AppTextStyles.label),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _confirmPasswordController,
                        obscureText: true,
                        style: AppTextStyles.bodyLarge,
                        onChanged: (_) => setState(() {}),
                      ),
                      const SizedBox(height: 20),

                      _buildRequirement('At least 8 characters', _hasMinLength),
                      _buildRequirement('One number', _hasNumber),
                      _buildRequirement(
                        'One special character',
                        _hasSpecialChar,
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
                        child: ElevatedButton(
                          onPressed:
                              (_hasMinLength &&
                                  _hasNumber &&
                                  _hasSpecialChar &&
                                  _passwordsMatch &&
                                  authState.status != AuthStatus.loading)
                              ? () => ref
                                    .read(authProvider.notifier)
                                    .setPassword(_newPasswordController.text)
                              : null,
                          child: authState.status == AuthStatus.loading
                              ? const SizedBox(
                                  height: 20,
                                  width: 20,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Text('Save & continue'),
                        ),
                      ),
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

  Widget _buildRequirement(String label, bool met) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Icon(
            met ? Icons.check_circle : Icons.circle_outlined,
            size: 18,
            color: met ? AppColors.radioactiveGrass : AppColors.textMuted,
          ),
          const SizedBox(width: 8),
          Text(
            label,
            style: AppTextStyles.bodySmall.copyWith(
              color: met ? AppColors.radioactiveGrass : AppColors.textMuted,
            ),
          ),
        ],
      ),
    );
  }
}
