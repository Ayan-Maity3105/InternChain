import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/core/navigation/navigation_service.dart';
import 'package:intern_app/features/splash/screens/splash_screen.dart';
import 'core/theme/app_theme.dart';

void main() {
  runApp(
    ProviderScope(
        child: MaterialApp(
          navigatorKey: NavigationService.navigatorKey,
          theme: AppTheme.darkTheme,
          debugShowCheckedModeBanner: false,
          home: const SplashScreen(),
        ),
    ),
  );
}