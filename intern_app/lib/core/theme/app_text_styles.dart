import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'app_colors.dart';

class AppTextStyles {
  AppTextStyles._();

  static TextStyle get _base => GoogleFonts.inter(color: AppColors.textPrimary);

  // Headings
  static TextStyle get h1 => _base.copyWith(fontSize: 28, fontWeight: FontWeight.w700, height: 1.2);
  static TextStyle get h2 => _base.copyWith(fontSize: 22, fontWeight: FontWeight.w700, height: 1.25);
  static TextStyle get h3 => _base.copyWith(fontSize: 18, fontWeight: FontWeight.w600, height: 1.3);

  // Body
  static TextStyle get bodyLarge => _base.copyWith(fontSize: 16, fontWeight: FontWeight.w400, height: 1.4);
  static TextStyle get bodyMedium => _base.copyWith(fontSize: 14, fontWeight: FontWeight.w400, height: 1.4);
  static TextStyle get bodySmall => _base.copyWith(
    fontSize: 12,
    fontWeight: FontWeight.w400,
    height: 1.4,
    color: AppColors.textSecondary,
  );

  // Labels (form fields, e.g. "EMAIL", "PASSWORD" in mockups — uppercase, small, muted)
  static TextStyle get label => _base.copyWith(
    fontSize: 12,
    fontWeight: FontWeight.w500,
    letterSpacing: 0.5,
    color: AppColors.textSecondary,
  );

  // Buttons
  static TextStyle get button => _base.copyWith(fontSize: 16, fontWeight: FontWeight.w600);

  // Status pill / badge text (SUBMITTED, IN PROGRESS, etc.)
  static TextStyle get badge => _base.copyWith(
    fontSize: 11,
    fontWeight: FontWeight.w600,
    letterSpacing: 0.3,
  );

  // Numeric stat display (task counts, readiness score)
  static TextStyle get statNumber => _base.copyWith(fontSize: 32, fontWeight: FontWeight.w700, height: 1.1);
}