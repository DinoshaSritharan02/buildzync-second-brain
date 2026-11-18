import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/localization.dart';
import '../../core/theme.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final locale = context.watch<AppState>().currentLocale;
    final l10n = AppLocalization(locale);

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light,
      child: Scaffold(
        backgroundColor: Colors.white,
      body: AppBackground(
        blueprintOpacity: 0.10,
        child: Column(
          children: [
            // Curved Bottom Dark Navy Header with Left-Aligned Logo
            Container(
              decoration: BoxDecoration(
                color: AppColors.navy,
                borderRadius: const BorderRadius.vertical(
                  bottom: Radius.circular(22),
                ),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.navy.withValues(alpha: 0.16),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: SafeArea(
                bottom: false,
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(18, 12, 16, 16),
                  child: Row(
                    children: [
                      // Left-aligned BuildZync logo
                      Image.asset(
                        'assets/brand/buildzync_logo.png',
                        height: 32,
                        fit: BoxFit.contain,
                        errorBuilder: (context, error, stackTrace) =>
                            const Text(
                              'BuildZync',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 18,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                      ),
                      const Spacer(),
                      InkWell(
                        borderRadius: BorderRadius.circular(18),
                        onTap: () => context.push('/language'),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 9,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(18),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.2),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(
                                Icons.translate_rounded,
                                color: AppColors.primary,
                                size: 13,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                locale.toUpperCase(),
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      Container(
                        height: 16,
                        width: 1,
                        margin: const EdgeInsets.symmetric(horizontal: 8),
                        color: Colors.white.withValues(alpha: 0.18),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 5,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.25),
                          ),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.verified_user_outlined,
                              color: AppColors.primary,
                              size: 13,
                            ),
                            SizedBox(width: 5),
                            Text(
                              'Owner Portal',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),

            Expanded(
              child: SafeArea(
                top: false,
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(24, 20, 24, 24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // Hero Image card with real photographic asset from reference
                      Container(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.1),
                              blurRadius: 16,
                              offset: const Offset(0, 6),
                            ),
                          ],
                        ),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(20),
                          child: const SafeAssetImage(
                            assetPath: 'assets/images/hero_team.jpg',
                            height: 220,
                            fit: BoxFit.cover,
                            borderRadius: 20,
                            fallbackIcon: Icons.engineering_rounded,
                          ),
                        ),
                      ),
                      const SizedBox(height: 24),

                      // Subhead and Main Heading
                      const Text(
                        'PROJECT OWNER APP',
                        style: TextStyle(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 1.2,
                          color: AppColors.primary,
                        ),
                      ),
                      const SizedBox(height: 8),
                      RichText(
                        text: const TextSpan(
                          style: TextStyle(
                            fontSize: 30,
                            fontWeight: FontWeight.w800,
                            color: AppColors.navy,
                            height: 1.15,
                            fontFamily: 'Inter',
                          ),
                          children: [
                            TextSpan(text: 'Plan. Build.\n'),
                            TextSpan(
                              text: 'Stay in control.',
                              style: TextStyle(color: AppColors.primary),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      const Text(
                        'Find contractors and manage your construction journey in one place.',
                        style: TextStyle(
                          fontSize: 14.5,
                          color: AppColors.textSecondary,
                          height: 1.4,
                        ),
                      ),
                      const SizedBox(height: 28),

                      // CTA 1: Explore Contractors (Guest Browse)
                      BuildZyncButton(
                        text: l10n.translate('explore_contractors'),
                        icon: Icons.search,
                        onPressed: () {
                          context.read<AppState>().setGuestSession();
                          context.go('/explore');
                        },
                      ),
                      const SizedBox(height: 12),

                      // CTA 2: Sign In
                      BuildZyncButton(
                        text: l10n.translate('sign_in'),
                        icon: Icons.person_outline,
                        isOutlined: true,
                        onPressed: () {
                          context.push('/auth');
                        },
                      ),
                      const SizedBox(height: 20),

                      // Create Account Link
                      Center(
                        child: Wrap(
                          alignment: WrapAlignment.center,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            const Text(
                              'New to BuildZync? ',
                              style: TextStyle(
                                color: AppColors.textSecondary,
                                fontSize: 13.5,
                              ),
                            ),
                            GestureDetector(
                              onTap: () {
                                context.push('/auth?mode=register');
                              },
                              child: Text(
                                l10n.translate('register'),
                                style: const TextStyle(
                                  color: AppColors.primary,
                                  fontWeight: FontWeight.w700,
                                  fontSize: 13.5,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    ),
    );
  }
}
