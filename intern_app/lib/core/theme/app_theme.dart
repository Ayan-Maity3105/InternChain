import 'package:flutter/material.dart';
import 'app_colors.dart';
import 'app_text_styles.dart';

class AppTheme {
  AppTheme._();

  static ThemeData get darkTheme {
    return ThemeData(
      brightness: Brightness.dark,
      scaffoldBackgroundColor: AppColors.inkBlack,
      primaryColor: AppColors.blueBell,
      colorScheme: const ColorScheme.dark(
        primary: AppColors.blueBell,
        secondary: AppColors.amberFlame,
        error: AppColors.scarletRush,
        surface: AppColors.surface,
      ),
      fontFamily: AppTextStyles.bodyMedium.fontFamily,

      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.inkBlack,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: AppTextStyles.h3,
        iconTheme: const IconThemeData(color: AppColors.textPrimary),
      ),

      textTheme: TextTheme(
        headlineLarge: AppTextStyles.h1,
        headlineMedium: AppTextStyles.h2,
        headlineSmall: AppTextStyles.h3,
        bodyLarge: AppTextStyles.bodyLarge,
        bodyMedium: AppTextStyles.bodyMedium,
        bodySmall: AppTextStyles.bodySmall,
        labelLarge: AppTextStyles.button,
      ),

      // Input fields (email, password, task fields — matches rounded dark inputs in mockups)
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        hintStyle: AppTextStyles.bodyMedium.copyWith(color: AppColors.textMuted),
        labelStyle: AppTextStyles.label,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.blueBell, width: 1.5),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.scarletRush),
        ),
      ),

      // Primary button (Login, Submit task — blue in login mockup, amber for CTA actions)
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.blueBell,
          foregroundColor: Colors.white,
          minimumSize: const Size.fromHeight(52),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: AppTextStyles.button,
          elevation: 0,
        ),
      ),

      // Card theme (internship card, task cards on Home/Tasks)
      cardTheme: CardThemeData(
        color: AppColors.surface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: const BorderSide(color: AppColors.border),
        ),
        margin: EdgeInsets.zero,
      ),

      // Bottom nav (Home, Tasks, Report, Cert)
      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: AppColors.inkBlack,
        selectedItemColor: AppColors.blueBell,
        unselectedItemColor: AppColors.textMuted,
        type: BottomNavigationBarType.fixed,
        selectedLabelStyle: AppTextStyles.bodySmall.copyWith(fontSize: 11),
        unselectedLabelStyle: AppTextStyles.bodySmall.copyWith(fontSize: 11),
        elevation: 0,
      ),

      dividerTheme: const DividerThemeData(color: AppColors.border, thickness: 1),
    );
  }
}