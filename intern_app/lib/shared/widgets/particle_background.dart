import 'dart:math';
import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';

class ParticleBackground extends StatefulWidget {
  const ParticleBackground({super.key});

  @override
  State<ParticleBackground> createState() => _ParticleBackgroundState();
}

class _ParticleBackgroundState extends State<ParticleBackground>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  final List<_Particle> _particles = [];
  final Random _random = Random();
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(vsync: this, duration: const Duration(seconds: 1))
      ..repeat();
  }

  void _initParticles(Size size) {
    if (_initialized) return;
    for (int i = 0; i < 40; i++) {
      _particles.add(_Particle(
        x: _random.nextDouble() * size.width,
        y: _random.nextDouble() * size.height,
        vx: (_random.nextDouble() - 0.5) * 0.4,
        vy: (_random.nextDouble() - 0.5) * 0.4,
        radius: _random.nextDouble() * 1.5 + 1,
      ));
    }
    _initialized = true;
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final size = Size(constraints.maxWidth, constraints.maxHeight);
        _initParticles(size);
        return AnimatedBuilder(
          animation: _controller,
          builder: (context, _) {
            for (final p in _particles) {
              p.x += p.vx;
              p.y += p.vy;
              if (p.x < 0 || p.x > size.width) p.vx *= -1;
              if (p.y < 0 || p.y > size.height) p.vy *= -1;
            }
            return CustomPaint(
              size: size,
              painter: _ParticlePainter(_particles),
            );
          },
        );
      },
    );
  }
}

class _Particle {
  double x, y, vx, vy, radius;
  _Particle({required this.x, required this.y, required this.vx, required this.vy, required this.radius});
}

class _ParticlePainter extends CustomPainter {
  final List<_Particle> particles;
  _ParticlePainter(this.particles);

  @override
  void paint(Canvas canvas, Size size) {
    final dotPaint = Paint()..color = AppColors.radioactiveGrass;
    final linePaint = Paint()..strokeWidth = 0.8;

    for (int i = 0; i < particles.length; i++) {
      final p = particles[i];
      canvas.drawCircle(Offset(p.x, p.y), p.radius, dotPaint);

      for (int j = i + 1; j < particles.length; j++) {
        final p2 = particles[j];
        final dist = sqrt(pow(p.x - p2.x, 2) + pow(p.y - p2.y, 2));
        if (dist < 120) {
          linePaint.color = AppColors.radioactiveGrass.withValues(alpha: 0.18 * (1 - dist / 120));
          canvas.drawLine(Offset(p.x, p.y), Offset(p2.x, p2.y), linePaint);
        }
      }
    }
  }

  @override
  bool shouldRepaint(_ParticlePainter oldDelegate) => true;
}