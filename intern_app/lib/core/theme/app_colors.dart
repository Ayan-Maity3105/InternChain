import 'package:flutter/material.dart';

class AppColors {
  AppColors._();

  // Base
  static const Color inkBlack = Color(0xFF0A0E1A); // deeper navy, matches web bg
  static const Color surface = Color(0xFF131825);
  static const Color surfaceElevated = Color(0xFF1A2133);

  // Gradient accent (replaces single blueBell as primary)
  static const Color gradientStart = Color(0xFF8B5CF6); // purple
  static const Color gradientEnd = Color(0xFF3B82F6);   // blue
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [gradientStart, gradientEnd],
    begin: Alignment.centerLeft,
    end: Alignment.centerRight,
  );

  // Kept names for backward compatibility across existing screens
  static const Color blueBell = gradientEnd;
  static const Color amberFlame = Color(0xFFFFBA0A); // unchanged, still used for pending/warning
  static const Color scarletRush = Color(0xFFD4353A); // unchanged, still used for error
  static const Color radioactiveGrass = Color(0xFF34D399); // emerald, matches web's "Verified" badges + particles

  // Text
  static const Color textPrimary = Color(0xFFF5F6F8);
  static const Color textSecondary = Color(0xFF9CA3AF);
  static const Color textMuted = Color(0xFF6B7280);

  // Borders
  static const Color border = Color(0xFF232B3D);
}