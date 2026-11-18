import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../core/theme.dart';
import '../state/app_state.dart';

/// Global Authenticated Header:
/// EXACT white-and-orange BuildZync logo at left, notification bell and account icon at right in navy.
class GlobalAppHeader extends StatelessWidget implements PreferredSizeWidget {
  final bool showBack;
  final VoidCallback? onBack;

  const GlobalAppHeader({super.key, this.showBack = false, this.onBack});

  @override
  Size get preferredSize => const Size.fromHeight(60);

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();

    return AppBar(
      backgroundColor: AppColors.navy,
      elevation: 0,
      automaticallyImplyLeading: false,
      titleSpacing: 16,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(bottom: Radius.circular(20)),
      ),
      title: Row(
        children: [
          if (showBack) ...[
            IconButton(
              icon: const Icon(Icons.arrow_back, color: Colors.white),
              onPressed: onBack ?? () => Navigator.of(context).maybePop(),
              padding: EdgeInsets.zero,
              constraints: const BoxConstraints(),
            ),
            const SizedBox(width: 12),
          ],
          // EXACT white-and-orange logo
          Image.asset(
            'assets/brand/buildzync_logo.png',
            height: 34,
            fit: BoxFit.contain,
            errorBuilder: (context, error, stackTrace) => const Text(
              'BuildZync',
              style: TextStyle(
                color: Colors.white,
                fontSize: 18,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
      actions: [
        // Notification bell with unread badge
        Stack(
          children: [
            IconButton(
              icon: const Icon(
                Icons.notifications_none,
                color: Colors.white,
                size: 24,
              ),
              onPressed: () {
                context.push('/notifications');
              },
            ),
            if (!appState.isGuest && appState.unreadNotificationCount > 0)
              Positioned(
                right: 12,
                top: 12,
                child: Container(
                  width: 8,
                  height: 8,
                  decoration: const BoxDecoration(
                    color: AppColors.primary,
                    shape: BoxShape.circle,
                  ),
                ),
              ),
          ],
        ),
        // Subtle vertical separator between Bell and Profile
        Center(
          child: Container(
            height: 18,
            width: 1,
            margin: const EdgeInsets.symmetric(horizontal: 2),
            color: Colors.white.withValues(alpha: 0.16),
          ),
        ),
        // Account avatar
        IconButton(
          icon: const Icon(
            Icons.account_circle_outlined,
            color: Colors.white,
            size: 24,
          ),
          onPressed: () {
            context.push('/account');
          },
        ),
        const SizedBox(width: 8),
      ],
    );
  }
}

/// Project Context Header:
/// Back button + "Project Overview" + Project Title/Status + Bell icon.
class ProjectContextHeader extends StatelessWidget
    implements PreferredSizeWidget {
  final String title;
  final String status;
  final VoidCallback? onBack;
  final bool hasAttachedTabBar;

  const ProjectContextHeader({
    super.key,
    required this.title,
    required this.status,
    this.onBack,
    this.hasAttachedTabBar = true,
  });

  @override
  Size get preferredSize => const Size.fromHeight(64);

  @override
  Widget build(BuildContext context) {
    return AppBar(
      backgroundColor: AppColors.navy,
      elevation: 0,
      automaticallyImplyLeading: false,
      titleSpacing: 16,
      shape: hasAttachedTabBar
          ? const RoundedRectangleBorder()
          : const RoundedRectangleBorder(
              borderRadius: BorderRadius.vertical(bottom: Radius.circular(20)),
            ),
      title: Row(
        children: [
          IconButton(
            icon: const Icon(Icons.arrow_back, color: Colors.white),
            onPressed: onBack ?? () => context.go('/my-projects'),
            padding: EdgeInsets.zero,
            constraints: const BoxConstraints(),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Text(
                  'Project Overview',
                  style: TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(height: 2),
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        title,
                        style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w400,
                          color: AppColors.textMutedOnDark,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const Text(
                      ' • ',
                      style: TextStyle(
                        color: AppColors.textMutedOnDark,
                        fontSize: 12,
                      ),
                    ),
                    Text(
                      status,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: _statusColor(status),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
      actions: [
        IconButton(
          icon: const Icon(Icons.notifications_none, color: Colors.white),
          onPressed: () => context.push('/notifications'),
        ),
        const SizedBox(width: 8),
      ],
    );
  }

  static Color _statusColor(String status) {
    final normalized = status.trim().toLowerCase();
    if (normalized.contains('active') ||
        normalized.contains('approved') ||
        normalized.contains('agreed')) {
      return const Color(0xFF4ADE80);
    }
    if (normalized.contains('handed') || normalized.contains('completed')) {
      return const Color(0xFF38BDF8);
    }
    if (normalized.contains('tender') ||
        normalized.contains('pending') ||
        normalized.contains('hold') ||
        normalized.contains('review') ||
        normalized.contains('submit')) {
      return const Color(0xFFFBBF24);
    }
    return const Color(0xFFCBD5E1);
  }
}

/// Global Authenticated Bottom Navigation Bar:
/// Modern Floating Dock Capsule: Home | Explore | Projects
class GlobalBottomBar extends StatelessWidget {
  final int selectedIndex;
  final ValueChanged<int> onItemTapped;

  const GlobalBottomBar({
    super.key,
    required this.selectedIndex,
    required this.onItemTapped,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Colors.transparent,
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
          child: Container(
            height: 66,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [Color(0xFF1E293B), Color(0xFF0F172A)],
              ),
              borderRadius: BorderRadius.circular(33),
              border: Border.all(
                color: Colors.white.withValues(alpha: 0.14),
                width: 1.2,
              ),
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFF0F172A).withValues(alpha: 0.30),
                  blurRadius: 22,
                  offset: const Offset(0, 8),
                  spreadRadius: 1,
                ),
                BoxShadow(
                  color: AppColors.primary.withValues(alpha: 0.16),
                  blurRadius: 16,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 6),
            child: Row(
              children: [
                Expanded(
                  child: _buildNavItem(
                    index: 0,
                    icon: Icons.home_rounded,
                    label: 'Home',
                    isSelected: selectedIndex == 0,
                  ),
                ),
                Expanded(
                  child: _buildNavItem(
                    index: 1,
                    icon: Icons.explore_rounded,
                    label: 'Explore',
                    isSelected: selectedIndex == 1,
                  ),
                ),
                Expanded(
                  child: _buildNavItem(
                    index: 2,
                    icon: Icons.domain_rounded,
                    label: 'Projects',
                    isSelected: selectedIndex == 2,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem({
    required int index,
    required IconData icon,
    required String label,
    required bool isSelected,
  }) {
    return InkWell(
      onTap: () => onItemTapped(index),
      borderRadius: BorderRadius.circular(24),
      splashColor: Colors.transparent,
      highlightColor: Colors.transparent,
      child: Center(
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 220),
          curve: Curves.easeOutCubic,
          padding: isSelected
              ? const EdgeInsets.symmetric(horizontal: 14, vertical: 8)
              : const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
          decoration: BoxDecoration(
            gradient: isSelected
                ? const LinearGradient(
                    colors: [Color(0xFFFF8514), Color(0xFFFF5E00)],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  )
                : null,
            color: isSelected ? null : Colors.transparent,
            borderRadius: BorderRadius.circular(22),
            boxShadow: isSelected
                ? [
                    BoxShadow(
                      color: const Color(0xFFFF7A00).withValues(alpha: 0.42),
                      blurRadius: 10,
                      offset: const Offset(0, 3),
                    ),
                  ]
                : null,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                icon,
                color: isSelected ? Colors.white : const Color(0xFF94A3B8),
                size: 20,
              ),
              const SizedBox(width: 6),
              Text(
                label,
                style: TextStyle(
                  color: isSelected ? Colors.white : const Color(0xFF94A3B8),
                  fontSize: 12.5,
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  letterSpacing: 0.2,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Project Context 5 Tabs:
/// Overview | Progress | Documents | Finance | Actions
class ProjectContextTabBar extends StatelessWidget {
  final int selectedIndex;
  final ValueChanged<int> onTabSelected;

  const ProjectContextTabBar({
    super.key,
    required this.selectedIndex,
    required this.onTabSelected,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.navy,
        borderRadius: const BorderRadius.vertical(
          bottom: Radius.circular(20),
        ),
        boxShadow: [
          BoxShadow(
            color: AppColors.navy.withValues(alpha: 0.14),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      padding: const EdgeInsets.fromLTRB(4, 2, 4, 10),
      child: Row(
        children: [
          Expanded(child: _buildTab(0, Icons.grid_view, 'Overview')),
          Expanded(child: _buildTab(1, Icons.bar_chart, 'Progress')),
          Expanded(child: _buildTab(2, Icons.description_outlined, 'Docs')),
          Expanded(child: _buildTab(3, Icons.account_balance_wallet_outlined, 'Finance')),
          Expanded(child: _buildTab(4, Icons.checklist_outlined, 'Actions')),
        ],
      ),
    );
  }

  Widget _buildTab(int index, IconData icon, String label) {
    final isSelected = selectedIndex == index;
    return InkWell(
      onTap: () => onTabSelected(index),
      borderRadius: BorderRadius.circular(12),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 2, vertical: 4),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              curve: Curves.easeOutCubic,
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: BoxDecoration(
                color: isSelected
                    ? AppColors.primary.withValues(alpha: 0.18)
                    : Colors.transparent,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(
                icon,
                color: isSelected ? AppColors.primary : const Color(0xFF94A3B8),
                size: 20,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 10.5,
                fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                color: isSelected ? Colors.white : const Color(0xFF94A3B8),
                letterSpacing: 0.1,
              ),
            ),
            const SizedBox(height: 3),
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              curve: Curves.easeOutCubic,
              height: 2.5,
              width: isSelected ? 24 : 0,
              decoration: BoxDecoration(
                color: isSelected ? AppColors.primary : Colors.transparent,
                borderRadius: BorderRadius.circular(2),
                boxShadow: isSelected
                    ? [
                        BoxShadow(
                          color: AppColors.primary.withValues(alpha: 0.6),
                          blurRadius: 4,
                          offset: const Offset(0, 1),
                        ),
                      ]
                    : null,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Status badge pill with text
class StatusPill extends StatelessWidget {
  final String label;
  final Color backgroundColor;
  final Color textColor;
  final IconData? icon;

  const StatusPill({
    super.key,
    required this.label,
    required this.backgroundColor,
    required this.textColor,
    this.icon,
  });

  factory StatusPill.active() => const StatusPill(
    label: 'Active',
    backgroundColor: AppColors.successLight,
    textColor: AppColors.success,
    icon: Icons.circle,
  );

  factory StatusPill.directRequest({String label = 'Direct Request'}) => StatusPill(
    label: label,
    backgroundColor: const Color(0xFFEDE9FE),
    textColor: const Color(0xFF6D28D9),
    icon: Icons.person_pin_circle_outlined,
  );

  factory StatusPill.tendering() => const StatusPill(
    label: 'Tendering',
    backgroundColor: AppColors.infoLight,
    textColor: AppColors.info,
  );

  factory StatusPill.draft() => const StatusPill(
    label: 'Draft',
    backgroundColor: AppColors.neutralLight,
    textColor: AppColors.neutral,
  );

  factory StatusPill.completed() => const StatusPill(
    label: 'Completed',
    backgroundColor: AppColors.successLight,
    textColor: AppColors.success,
  );

  factory StatusPill.warning(String text) => StatusPill(
    label: text,
    backgroundColor: AppColors.warningLight,
    textColor: AppColors.warning,
  );

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 8, color: textColor),
            const SizedBox(width: 4),
          ],
          Text(
            label,
            style: TextStyle(
              color: textColor,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}

/// Architectural Blueprint Body Background Wrapper:
/// Integrates the architectural blueprint & construction drawing as the body background
/// with subtle watermark opacity and solid color base for readability.
class AppBackground extends StatelessWidget {
  final Widget child;
  final bool showBlueprint;
  final double blueprintOpacity;

  const AppBackground({
    super.key,
    required this.child,
    this.showBlueprint = true,
    this.blueprintOpacity = 0.08,
  });

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        // Solid light background
        Container(color: AppColors.background),
        // Subtle architectural blueprint & crane drawing watermark
        if (showBlueprint)
          Positioned.fill(
            child: IgnorePointer(
              child: Opacity(
                opacity: blueprintOpacity,
                child: Image.asset(
                  'assets/images/blueprint_bg.jpg',
                  fit: BoxFit.cover,
                  alignment: Alignment.topCenter,
                  errorBuilder: (context, error, stackTrace) =>
                      const SizedBox.shrink(),
                ),
              ),
            ),
          ),
        child,
      ],
    );
  }
}

/// Interactive Pressable Card with Micro-Scale Tap Animation:
class PressableCard extends StatefulWidget {
  final Widget child;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry padding;
  final EdgeInsetsGeometry margin;
  final Color? color;
  final double borderRadius;
  final Border? border;
  final List<BoxShadow>? boxShadow;

  const PressableCard({
    super.key,
    required this.child,
    this.onTap,
    this.padding = const EdgeInsets.all(16),
    this.margin = const EdgeInsets.symmetric(vertical: 6),
    this.color,
    this.borderRadius = 16,
    this.border,
    this.boxShadow,
  });

  @override
  State<PressableCard> createState() => _PressableCardState();
}

class _PressableCardState extends State<PressableCard> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    return AnimatedScale(
      scale: _isPressed && widget.onTap != null ? 0.985 : 1.0,
      duration: const Duration(milliseconds: 120),
      curve: Curves.easeOutCubic,
      child: Container(
        margin: widget.margin,
        decoration: BoxDecoration(
          color: widget.color ?? AppColors.surface,
          borderRadius: BorderRadius.circular(widget.borderRadius),
          border:
              widget.border ??
              Border.all(color: AppColors.cardBorder, width: 1),
          boxShadow:
              widget.boxShadow ??
              [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.03),
                  blurRadius: 10,
                  offset: const Offset(0, 4),
                ),
              ],
        ),
        child: Material(
          color: Colors.transparent,
          borderRadius: BorderRadius.circular(widget.borderRadius),
          child: InkWell(
            onTap: widget.onTap,
            onTapDown: widget.onTap != null
                ? (_) => setState(() => _isPressed = true)
                : null,
            onTapUp: widget.onTap != null
                ? (_) => setState(() => _isPressed = false)
                : null,
            onTapCancel: widget.onTap != null
                ? () => setState(() => _isPressed = false)
                : null,
            borderRadius: BorderRadius.circular(widget.borderRadius),
            child: Padding(padding: widget.padding, child: widget.child),
          ),
        ),
      ),
    );
  }
}

/// Animated Smooth Progress Bar:
class AnimatedProgressBar extends StatelessWidget {
  final double progress; // 0.0 to 1.0
  final Color progressColor;
  final Color backgroundColor;
  final double height;
  final BorderRadius? borderRadius;

  const AnimatedProgressBar({
    super.key,
    required this.progress,
    this.progressColor = AppColors.primary,
    this.backgroundColor = const Color(0xFFE2E8F0),
    this.height = 8,
    this.borderRadius,
  });

  @override
  Widget build(BuildContext context) {
    final radius = borderRadius ?? BorderRadius.circular(height / 2);
    return Container(
      height: height,
      decoration: BoxDecoration(color: backgroundColor, borderRadius: radius),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final clampedProgress = progress.clamp(0.0, 1.0);
          return Stack(
            children: [
              TweenAnimationBuilder<double>(
                tween: Tween<double>(begin: 0.0, end: clampedProgress),
                duration: const Duration(milliseconds: 650),
                curve: Curves.easeOutCubic,
                builder: (context, value, _) {
                  return Container(
                    width: constraints.maxWidth * value,
                    height: height,
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        colors: [
                          progressColor,
                          progressColor.withValues(alpha: 0.85),
                        ],
                      ),
                      borderRadius: radius,
                    ),
                  );
                },
              ),
            ],
          );
        },
      ),
    );
  }
}

/// Tactile Premium Action Button:
class BuildZyncButton extends StatefulWidget {
  final String text;
  final VoidCallback? onPressed;
  final bool isSecondary;
  final bool isOutlined;
  final bool isLoading;
  final IconData? icon;
  final double height;
  final double? width;
  final EdgeInsetsGeometry? padding;
  final bool shrinkWrap;

  const BuildZyncButton({
    super.key,
    required this.text,
    this.onPressed,
    this.isSecondary = false,
    this.isOutlined = false,
    this.isLoading = false,
    this.icon,
    this.height = 44,
    this.width,
    this.padding,
    this.shrinkWrap = false,
  });

  @override
  State<BuildZyncButton> createState() => _BuildZyncButtonState();
}

class _BuildZyncButtonState extends State<BuildZyncButton> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    final isEnabled = widget.onPressed != null && !widget.isLoading;

    Color bgColor;
    Color fgColor;
    Border? border;

    if (widget.isOutlined) {
      bgColor = Colors.transparent;
      fgColor = isEnabled ? AppColors.navy : AppColors.textMuted;
      border = Border.all(
        color: isEnabled
            ? AppColors.cardBorder
            : AppColors.cardBorder.withValues(alpha: 0.5),
        width: 1.25,
      );
    } else if (widget.isSecondary) {
      bgColor = isEnabled ? AppColors.navy : AppColors.cardBorder;
      fgColor = Colors.white;
    } else {
      bgColor = isEnabled ? AppColors.primary : AppColors.cardBorder;
      fgColor = Colors.white;
    }

    return AnimatedScale(
      scale: _isPressed && isEnabled ? 0.98 : 1.0,
      duration: const Duration(milliseconds: 100),
      curve: Curves.easeOutQuad,
      child: Container(
        height: widget.height,
        width: widget.width ?? (widget.shrinkWrap ? null : double.infinity),
        decoration: BoxDecoration(
          color: bgColor,
          borderRadius: BorderRadius.circular(11),
          border: border,
          boxShadow: !widget.isOutlined && isEnabled
              ? [
                  BoxShadow(
                    color: bgColor.withValues(alpha: 0.18),
                    blurRadius: 6,
                    offset: const Offset(0, 2),
                  ),
                ]
              : null,
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: isEnabled ? widget.onPressed : null,
            onTapDown: isEnabled
                ? (_) => setState(() => _isPressed = true)
                : null,
            onTapUp: isEnabled
                ? (_) => setState(() => _isPressed = false)
                : null,
            onTapCancel: isEnabled
                ? () => setState(() => _isPressed = false)
                : null,
            borderRadius: BorderRadius.circular(11),
            child: Center(
              widthFactor: widget.shrinkWrap ? 1.0 : null,
              child: widget.isLoading
                  ? SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2.2,
                        valueColor: AlwaysStoppedAnimation<Color>(fgColor),
                      ),
                    )
                  : Padding(
                      padding: widget.padding ??
                          EdgeInsets.symmetric(
                            horizontal: widget.shrinkWrap ? 14 : 12,
                          ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          if (widget.icon != null) ...[
                            Icon(widget.icon, color: fgColor, size: 16),
                            const SizedBox(width: 6),
                          ],
                          Flexible(
                            child: Text(
                              widget.text,
                              style: TextStyle(
                                fontFamily: 'Inter',
                                fontSize: 13.5,
                                fontWeight: FontWeight.w600,
                                color: fgColor,
                                letterSpacing: 0.15,
                              ),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Metric Stat Card:
class MetricStatCard extends StatelessWidget {
  final String label;
  final String value;
  final String? subtitle;
  final IconData icon;
  final Color color;
  final VoidCallback? onTap;

  const MetricStatCard({
    super.key,
    required this.label,
    required this.value,
    this.subtitle,
    required this.icon,
    this.color = AppColors.primary,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return PressableCard(
      onTap: onTap,
      padding: const EdgeInsets.all(14),
      margin: EdgeInsets.zero,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: color, size: 20),
              ),
              if (onTap != null)
                const Icon(
                  Icons.arrow_forward_ios,
                  size: 12,
                  color: AppColors.textMuted,
                ),
            ],
          ),
          const SizedBox(height: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                value,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                  color: AppColors.navy,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w500,
                  color: AppColors.textSecondary,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              if (subtitle != null) ...[
                const SizedBox(height: 2),
                Text(
                  subtitle!,
                  style: TextStyle(
                    fontSize: 10,
                    color: color,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

/// Section Header:
class SectionHeader extends StatelessWidget {
  final String title;
  final String? actionText;
  final VoidCallback? onAction;
  final Widget? trailing;

  const SectionHeader({
    super.key,
    required this.title,
    this.actionText,
    this.onAction,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w700,
              color: AppColors.navy,
              letterSpacing: -0.2,
            ),
          ),
          if (trailing != null)
            trailing!
          else if (actionText != null)
            InkWell(
              onTap: onAction,
              borderRadius: BorderRadius.circular(8),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                child: Text(
                  actionText!,
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primary,
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Empty State View:
class EmptyStateView extends StatelessWidget {
  final IconData icon;
  final String title;
  final String description;
  final String? actionLabel;
  final VoidCallback? onAction;

  const EmptyStateView({
    super.key,
    required this.icon,
    required this.title,
    required this.description,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.primaryLight.withValues(alpha: 0.3),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: AppColors.primary, size: 40),
            ),
            const SizedBox(height: 18),
            Text(
              title,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                color: AppColors.navy,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              description,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 13,
                color: AppColors.textSecondary,
                height: 1.4,
              ),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 20),
              BuildZyncButton(
                text: actionLabel!,
                onPressed: onAction,
                width: 200,
                height: 44,
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Official Google 4-Color Vector Logo Painter
class GoogleLogoPainter extends CustomPainter {
  const GoogleLogoPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final double w = size.width;
    final double h = size.height;
    final double cx = w / 2;
    final double cy = h / 2;
    final double r = w * 0.46;
    final double stroke = w * 0.22;

    const Color blue = Color(0xFF4285F4);
    const Color green = Color(0xFF34A853);
    const Color yellow = Color(0xFFFBBC05);
    const Color red = Color(0xFFEA4335);

    final rect = Rect.fromCircle(
      center: Offset(cx, cy),
      radius: r - stroke / 2,
    );
    final paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.butt;

    // Blue arc (right & upper-right)
    paint.color = blue;
    canvas.drawArc(rect, -0.6, 1.2, false, paint);

    // Green arc (bottom & bottom-right)
    paint.color = green;
    canvas.drawArc(rect, 0.6, 1.6, false, paint);

    // Yellow arc (bottom-left)
    paint.color = yellow;
    canvas.drawArc(rect, 2.2, 1.0, false, paint);

    // Red arc (top & top-left)
    paint.color = red;
    canvas.drawArc(rect, 3.2, 2.5, false, paint);

    // Blue horizontal bar
    final barPaint = Paint()
      ..color = blue
      ..style = PaintingStyle.fill;
    final barRect = Rect.fromLTWH(cx - 1, cy - stroke / 2, r + 1, stroke);
    canvas.drawRect(barRect, barPaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class GoogleLogoWidget extends StatelessWidget {
  final double size;
  const GoogleLogoWidget({super.key, this.size = 20});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: const CustomPaint(painter: GoogleLogoPainter()),
    );
  }
}

/// Official Style Google Sign-In Button
class GoogleSignInButton extends StatelessWidget {
  final VoidCallback onPressed;
  final String text;
  final bool isLoading;

  const GoogleSignInButton({
    super.key,
    required this.onPressed,
    this.text = 'Continue with Google',
    this.isLoading = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 48,
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFE2E8F0), width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x0A000000),
            blurRadius: 8,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: isLoading ? null : onPressed,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                if (isLoading)
                  const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: AppColors.navy,
                    ),
                  )
                else ...[
                  const GoogleLogoWidget(size: 20),
                  const SizedBox(width: 12),
                  Text(
                    text,
                    style: const TextStyle(
                      fontFamily: 'Inter',
                      fontSize: 14.5,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF1F2937),
                      letterSpacing: 0.1,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Safe asset image widget with bounded sizing and graceful fallback placeholder.
class SafeAssetImage extends StatelessWidget {
  final String? assetPath;
  final double? width;
  final double? height;
  final BoxFit fit;
  final double borderRadius;
  final IconData fallbackIcon;
  final Color fallbackColor;

  const SafeAssetImage({
    super.key,
    required this.assetPath,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
    this.borderRadius = 0,
    this.fallbackIcon = Icons.apartment_rounded,
    this.fallbackColor = AppColors.primary,
  });

  Widget _buildFallback() {
    return Container(
      width: width,
      height: height,
      color: const Color(0xFFF1F5F9),
      alignment: Alignment.center,
      child: Icon(
        fallbackIcon,
        color: fallbackColor.withValues(alpha: 0.65),
        size: (height != null && height! < 64) ? 24 : 32,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final path = assetPath;
    final Widget imageWidget = (path == null || path.isEmpty)
        ? _buildFallback()
        : Image.asset(
            path,
            width: width,
            height: height,
            fit: fit,
            errorBuilder: (context, error, stackTrace) => _buildFallback(),
          );

    if (borderRadius > 0) {
      return ClipRRect(
        borderRadius: BorderRadius.circular(borderRadius),
        child: imageWidget,
      );
    }
    return imageWidget;
  }
}

/// High-fidelity interactive Document Preview & Download Modal.
class ModernDocumentViewerModal extends StatefulWidget {
  final String title;
  final String documentType;
  final String? subtitle;
  final String? authorOrIssuer;
  final String? date;
  final String? fileSize;
  final bool isVerified;

  const ModernDocumentViewerModal({
    super.key,
    required this.title,
    this.documentType = 'PDF Document',
    this.subtitle,
    this.authorOrIssuer,
    this.date,
    this.fileSize = '2.4 MB',
    this.isVerified = true,
  });

  static Future<void> show(
    BuildContext context, {
    required String title,
    String documentType = 'PDF Document',
    String? subtitle,
    String? authorOrIssuer,
    String? date,
    String? fileSize,
    bool isVerified = true,
  }) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => ModernDocumentViewerModal(
        title: title,
        documentType: documentType,
        subtitle: subtitle,
        authorOrIssuer: authorOrIssuer,
        date: date,
        fileSize: fileSize,
        isVerified: isVerified,
      ),
    );
  }

  @override
  State<ModernDocumentViewerModal> createState() =>
      _ModernDocumentViewerModalState();
}

class _ModernDocumentViewerModalState extends State<ModernDocumentViewerModal> {
  bool _isDownloading = false;
  bool _isDownloaded = false;
  int _currentPage = 1;
  final int _totalPages = 4;

  void _triggerDownload() async {
    setState(() {
      _isDownloading = true;
    });
    await Future.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;
    setState(() {
      _isDownloading = false;
      _isDownloaded = true;
    });

    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        behavior: SnackBarBehavior.floating,
        backgroundColor: AppColors.navy,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        content: Row(
          children: [
            const Icon(Icons.download_done, color: AppColors.success, size: 22),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${widget.title} downloaded',
                    style: const TextStyle(
                      fontWeight: FontWeight.w700,
                      color: Colors.white,
                      fontSize: 13,
                    ),
                  ),
                  const Text(
                    'Saved to Downloads/BuildZync/Documents',
                    style: TextStyle(
                      color: Colors.white70,
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final screenHeight = MediaQuery.of(context).size.height;

    return Container(
      height: screenHeight * 0.90,
      decoration: const BoxDecoration(
        color: Color(0xFF0F172A),
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: Column(
        children: [
          // Drag handle
          Center(
            child: Container(
              margin: const EdgeInsets.only(top: 12, bottom: 8),
              width: 44,
              height: 5,
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.3),
                borderRadius: BorderRadius.circular(3),
              ),
            ),
          ),

          // Header
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: AppColors.primary.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Icon(
                    Icons.picture_as_pdf,
                    color: AppColors.primary,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        widget.title,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 15,
                          fontWeight: FontWeight.w700,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 2),
                      Row(
                        children: [
                          Text(
                            widget.documentType,
                            style: const TextStyle(
                              color: AppColors.primary,
                              fontSize: 11,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          const Text(
                            ' · ',
                            style: TextStyle(color: Colors.white38),
                          ),
                          Text(
                            widget.fileSize ?? '2.4 MB',
                            style: const TextStyle(
                              color: Colors.white60,
                              fontSize: 11,
                            ),
                          ),
                          if (widget.isVerified) ...[
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 6,
                                vertical: 1.5,
                              ),
                              decoration: BoxDecoration(
                                color: const Color(0xFF16A34A).withValues(alpha: 0.2),
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: const Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(
                                    Icons.verified,
                                    size: 11,
                                    color: Color(0xFF4ADE80),
                                  ),
                                  SizedBox(width: 3),
                                  Text(
                                    'Verified',
                                    style: TextStyle(
                                      color: Color(0xFF4ADE80),
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, color: Colors.white70),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
          ),

          const Divider(height: 1, color: Colors.white12),

          // Document Sheet Preview Canvas (Interactive Viewer)
          Expanded(
            child: Container(
              color: const Color(0xFF1E293B),
              alignment: Alignment.center,
              padding: const EdgeInsets.all(16),
              child: InteractiveViewer(
                maxScale: 3.5,
                minScale: 0.8,
                child: Container(
                  width: double.infinity,
                  constraints: const BoxConstraints(maxWidth: 420),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(8),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.45),
                        blurRadius: 20,
                        offset: const Offset(0, 8),
                      ),
                    ],
                  ),
                  child: SingleChildScrollView(
                    child: Padding(
                      padding: const EdgeInsets.all(22),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Document Header with Seal
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.all(4),
                                        decoration: BoxDecoration(
                                          color: AppColors.navy,
                                          borderRadius: BorderRadius.circular(4),
                                        ),
                                        child: const Icon(
                                          Icons.apartment,
                                          color: Colors.white,
                                          size: 14,
                                        ),
                                      ),
                                      const SizedBox(width: 6),
                                      const Text(
                                        'BUILDZYNC VERIFIED',
                                        style: TextStyle(
                                          fontSize: 10,
                                          fontWeight: FontWeight.w900,
                                          letterSpacing: 1.1,
                                          color: AppColors.navy,
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 3),
                                  Text(
                                    widget.authorOrIssuer ??
                                        'Official Architectural & Construction Records',
                                    style: const TextStyle(
                                      fontSize: 9,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 4,
                                ),
                                decoration: BoxDecoration(
                                  border: Border.all(
                                    color: const Color(0xFFD97706),
                                    width: 1.2,
                                  ),
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: const Row(
                                  children: [
                                    Icon(
                                      Icons.workspace_premium,
                                      size: 14,
                                      color: Color(0xFFD97706),
                                    ),
                                    SizedBox(width: 4),
                                    Text(
                                      'CERTIFIED',
                                      style: TextStyle(
                                        fontSize: 9,
                                        fontWeight: FontWeight.w800,
                                        color: Color(0xFFD97706),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          Container(height: 1.5, color: AppColors.navy),
                          const SizedBox(height: 12),

                          // Document Title
                          Text(
                            widget.title.replaceAll('.pdf', '').replaceAll('-', ' ').toUpperCase(),
                            style: const TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                              color: AppColors.navy,
                              letterSpacing: 0.2,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            widget.subtitle ??
                                'Statutory contract documentation governed by CIDA ICTAD civil engineering standard practice.',
                            style: const TextStyle(
                              fontSize: 10.5,
                              color: AppColors.textSecondary,
                              height: 1.35,
                            ),
                          ),
                          const SizedBox(height: 16),

                          // Verified Document Clauses & Technical Grid
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: const Color(0xFFF8FAFC),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: AppColors.cardBorder),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const Text(
                                  'SECTION A: SCOPE & BINDING CLAUSES',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w800,
                                    color: AppColors.navy,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  '1. The contractor undertakes to execute, complete and maintain the works in conformity in all respects with the provisions of the contract.\n'
                                  '2. Milestone payments are certified and disbursed strictly against verified site progress and QA inspection checklists.\n'
                                  '3. Retention funds of 5% will be retained until the issuance of the final Certificate of Conformity (COC).',
                                  style: TextStyle(
                                    fontSize: 9.5,
                                    color: Colors.grey.shade700,
                                    height: 1.4,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 14),

                          // Technical Specification Table Preview
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(6),
                              border: Border.all(color: AppColors.cardBorder),
                            ),
                            child: Column(
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: const [
                                    Text(
                                      'Item / Schedule',
                                      style: TextStyle(
                                        fontSize: 9,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                    Text(
                                      'Compliance Status',
                                      style: TextStyle(
                                        fontSize: 9,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.navy,
                                      ),
                                    ),
                                  ],
                                ),
                                const Divider(height: 10, color: AppColors.cardBorder),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: const [
                                    Text(
                                      'Structural Concrete C25/30',
                                      style: TextStyle(
                                        fontSize: 8.5,
                                        color: AppColors.textSecondary,
                                      ),
                                    ),
                                    Text(
                                      'Tested & Approved',
                                      style: TextStyle(
                                        fontSize: 8.5,
                                        fontWeight: FontWeight.w600,
                                        color: Color(0xFF16A34A),
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: const [
                                    Text(
                                      'Tor Steel Reinforcement (BS 4449)',
                                      style: TextStyle(
                                        fontSize: 8.5,
                                        color: AppColors.textSecondary,
                                      ),
                                    ),
                                    Text(
                                      'Mill Test Certified',
                                      style: TextStyle(
                                        fontSize: 8.5,
                                        fontWeight: FontWeight.w600,
                                        color: Color(0xFF16A34A),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 20),

                          // Sign-off Seals and Signatures
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Container(
                                    width: 100,
                                    height: 1,
                                    color: Colors.grey.shade400,
                                  ),
                                  const SizedBox(height: 4),
                                  const Text(
                                    'Project Owner Signature',
                                    style: TextStyle(
                                      fontSize: 8,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                  const Text(
                                    'Charan Perera',
                                    style: TextStyle(
                                      fontSize: 7.5,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.end,
                                children: [
                                  Container(
                                    width: 100,
                                    height: 1,
                                    color: Colors.grey.shade400,
                                  ),
                                  const SizedBox(height: 4),
                                  const Text(
                                    'Lead Contractor Sign-off',
                                    style: TextStyle(
                                      fontSize: 8,
                                      fontWeight: FontWeight.w600,
                                      color: AppColors.navy,
                                    ),
                                  ),
                                  const Text(
                                    'Authorized Signatory',
                                    style: TextStyle(
                                      fontSize: 7.5,
                                      color: AppColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                          const SizedBox(height: 16),

                          // Cryptographic Hash footer
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: const Color(0xFFF1F5F9),
                              borderRadius: BorderRadius.circular(4),
                            ),
                            child: const Row(
                              children: [
                                Icon(
                                  Icons.lock_outline,
                                  size: 10,
                                  color: AppColors.textMuted,
                                ),
                                SizedBox(width: 4),
                                Expanded(
                                  child: Text(
                                    'SHA256: 8f9b23...e4c1 · Tamper-evident ledger logged',
                                    style: TextStyle(
                                      fontFamily: 'monospace',
                                      fontSize: 7.5,
                                      color: AppColors.textMuted,
                                    ),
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
              ),
            ),
          ),

          // Page Switcher & Download Action Bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
            decoration: const BoxDecoration(
              color: Color(0xFF0F172A),
              border: Border(top: BorderSide(color: Colors.white12)),
            ),
            child: Row(
              children: [
                // Page Indicator
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 6,
                  ),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      InkWell(
                        onTap: _currentPage > 1
                            ? () => setState(() => _currentPage--)
                            : null,
                        child: Icon(
                          Icons.chevron_left,
                          size: 18,
                          color: _currentPage > 1
                              ? Colors.white
                              : Colors.white38,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        '$_currentPage / $_totalPages',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(width: 4),
                      InkWell(
                        onTap: _currentPage < _totalPages
                            ? () => setState(() => _currentPage++)
                            : null,
                        child: Icon(
                          Icons.chevron_right,
                          size: 18,
                          color: _currentPage < _totalPages
                              ? Colors.white
                              : Colors.white38,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 12),

                // Download Button
                Expanded(
                  child: ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: _isDownloaded
                          ? const Color(0xFF16A34A)
                          : AppColors.primary,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                      elevation: 0,
                    ),
                    onPressed: _isDownloading ? null : _triggerDownload,
                    icon: _isDownloading
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        : Icon(
                            _isDownloaded
                                ? Icons.check_circle_outline
                                : Icons.download_rounded,
                            size: 18,
                          ),
                    label: Text(
                      _isDownloading
                          ? 'Downloading...'
                          : _isDownloaded
                              ? 'Downloaded'
                              : 'Download PDF',
                      style: const TextStyle(
                        fontWeight: FontWeight.w700,
                        fontSize: 13,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Interactive high-resolution Photo Viewer modal for site evidence and inspection photos.
class ModernPhotoViewerModal extends StatelessWidget {
  final String imagePath;
  final String title;
  final String? subtitle;
  final String? date;

  const ModernPhotoViewerModal({
    super.key,
    required this.imagePath,
    required this.title,
    this.subtitle,
    this.date,
  });

  static Future<void> show(
    BuildContext context, {
    required String imagePath,
    required String title,
    String? subtitle,
    String? date,
  }) {
    return showDialog(
      context: context,
      barrierColor: Colors.black.withValues(alpha: 0.9),
      builder: (ctx) => ModernPhotoViewerModal(
        imagePath: imagePath,
        title: title,
        subtitle: subtitle,
        date: date,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: Colors.transparent,
      insetPadding: const EdgeInsets.all(12),
      child: Stack(
        alignment: Alignment.center,
        children: [
          // Pinch-to-zoom interactive viewer
          InteractiveViewer(
            maxScale: 4.0,
            minScale: 0.9,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Image.asset(
                imagePath,
                fit: BoxFit.contain,
                errorBuilder: (context, error, stackTrace) => Container(
                  width: 320,
                  height: 240,
                  color: const Color(0xFF1E293B),
                  child: const Center(
                    child: Icon(
                      Icons.image_not_supported_outlined,
                      color: Colors.white54,
                      size: 40,
                    ),
                  ),
                ),
              ),
            ),
          ),

          // Header Overlay
          Positioned(
            top: 10,
            left: 10,
            right: 10,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: Colors.black.withValues(alpha: 0.65),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          title,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        if (subtitle != null || date != null) ...[
                          const SizedBox(height: 2),
                          Text(
                            [?subtitle, ?date].join(' · '),
                            style: const TextStyle(
                              color: Colors.white70,
                              fontSize: 11,
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.close, color: Colors.white),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class BuildZyncPickedAttachment {
  final String name;
  final String type; // "PDF", "Photo", "DWG", "Receipt"
  final String size;
  final String assetPath;

  const BuildZyncPickedAttachment({
    required this.name,
    required this.type,
    required this.size,
    required this.assetPath,
  });
}

/// Interactive Attachment & Evidence Picker bottom sheet allowing owners to
/// supply a custom file name/label and choose a verified file category or site visual.
class BuildZyncAttachmentPickerSheet extends StatefulWidget {
  final String title;
  final List<String> allowedTypes;
  final String defaultFileName;

  const BuildZyncAttachmentPickerSheet({
    super.key,
    required this.title,
    this.allowedTypes = const ['PDF', 'Photo', 'DWG'],
    this.defaultFileName = '',
  });

  static Future<BuildZyncPickedAttachment?> show(
    BuildContext context, {
    String title = 'Attach File or Site Photo',
    List<String> allowedTypes = const ['PDF', 'Photo', 'DWG'],
    String defaultFileName = '',
  }) {
    return showModalBottomSheet<BuildZyncPickedAttachment>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (_) => BuildZyncAttachmentPickerSheet(
        title: title,
        allowedTypes: allowedTypes,
        defaultFileName: defaultFileName,
      ),
    );
  }

  @override
  State<BuildZyncAttachmentPickerSheet> createState() =>
      _BuildZyncAttachmentPickerSheetState();
}

class _BuildZyncAttachmentPickerSheetState
    extends State<BuildZyncAttachmentPickerSheet> {
  late TextEditingController _nameController;
  late String _selectedType;
  int _selectedPresetIndex = 0;

  static const List<Map<String, String>> _presets = [
    {
      'label': 'Site Inspection Capture',
      'file': 'Site-Inspection-Capture.jpg',
      'type': 'Photo',
      'size': '1.8 MB',
      'asset': 'assets/images/site_photo_1.jpg',
    },
    {
      'label': 'Progress / Slab Evidence',
      'file': 'Work-Progress-Evidence.jpg',
      'type': 'Photo',
      'size': '2.1 MB',
      'asset': 'assets/images/site_photo_3.jpg',
    },
    {
      'label': 'Architectural / Structural Drawing',
      'file': 'Approved-Floor-Layout-Rev2.pdf',
      'type': 'PDF',
      'size': '3.4 MB',
      'asset': 'assets/images/site_survey.jpg',
    },
    {
      'label': 'Bank Slip / Payment Advice',
      'file': 'Bank-Transfer-Slip-Verified.pdf',
      'type': 'Receipt',
      'size': '420 KB',
      'asset': 'assets/images/site_photo_4.jpg',
    },
  ];

  @override
  void initState() {
    super.initState();
    _selectedType = widget.allowedTypes.first;
    final matchingIdx = _presets.indexWhere(
      (p) => widget.allowedTypes.contains(p['type']),
    );
    _selectedPresetIndex = matchingIdx >= 0 ? matchingIdx : 0;
    final initialName = widget.defaultFileName.isNotEmpty
        ? widget.defaultFileName
        : (_presets[_selectedPresetIndex]['file'] ?? 'Attachment-File.pdf');
    _nameController = TextEditingController(text: initialName);
    if (widget.allowedTypes.contains(_presets[_selectedPresetIndex]['type'])) {
      _selectedType = _presets[_selectedPresetIndex]['type']!;
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final matchingPresets = _presets
        .where((p) => widget.allowedTypes.contains(p['type']))
        .toList();
    final visiblePresets = matchingPresets.isNotEmpty ? matchingPresets : _presets;

    return Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        16,
        20,
        MediaQuery.of(context).viewInsets.bottom + 24,
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: AppColors.cardBorder,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 14),
            Text(
              widget.title,
              style: const TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w800,
                color: AppColors.navy,
              ),
            ),
            const SizedBox(height: 4),
            const Text(
              'Name your document or select a category template before attaching.',
              style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _nameController,
              decoration: const InputDecoration(
                labelText: 'File Name / Reference Label',
                prefixIcon: Icon(Icons.insert_drive_file_outlined),
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'Document Type',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: AppColors.navy,
              ),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: widget.allowedTypes.map((type) {
                final isSelected = _selectedType == type;
                return ChoiceChip(
                  label: Text(type),
                  selected: isSelected,
                  selectedColor: AppColors.primaryLight,
                  labelStyle: TextStyle(
                    fontWeight: FontWeight.w700,
                    color: isSelected
                        ? AppColors.primaryDark
                        : AppColors.textSecondary,
                  ),
                  onSelected: (_) => setState(() => _selectedType = type),
                );
              }).toList(),
            ),
            const SizedBox(height: 14),
            const Text(
              'Quick Select From Project Library',
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: AppColors.navy,
              ),
            ),
            const SizedBox(height: 8),
            ...visiblePresets.asMap().entries.map((entry) {
              final item = entry.value;
              final isPicked = _nameController.text.trim() == item['file'];
              return Container(
                margin: const EdgeInsets.only(bottom: 8),
                decoration: BoxDecoration(
                  color: isPicked
                      ? AppColors.primaryLight.withValues(alpha: 0.45)
                      : const Color(0xFFF8FAFC),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                    color: isPicked ? AppColors.primary : AppColors.cardBorder,
                  ),
                ),
                child: ListTile(
                  dense: true,
                  leading: Icon(
                    item['type'] == 'Photo'
                        ? Icons.photo_camera_outlined
                        : Icons.description_outlined,
                    color: isPicked ? AppColors.primary : AppColors.navy,
                  ),
                  title: Text(
                    item['label']!,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: AppColors.navy,
                    ),
                  ),
                  subtitle: Text(
                    '${item['file']} • ${item['size']}',
                    style: const TextStyle(
                      fontSize: 11,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  onTap: () {
                    setState(() {
                      _nameController.text = item['file']!;
                      if (widget.allowedTypes.contains(item['type'])) {
                        _selectedType = item['type']!;
                      }
                      _selectedPresetIndex = _presets.indexOf(item);
                    });
                  },
                ),
              );
            }),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Cancel'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: () {
                      final cleanName = _nameController.text.trim();
                      if (cleanName.isEmpty) return;
                      final chosenPreset = _presets[_selectedPresetIndex];
                      Navigator.pop(
                        context,
                        BuildZyncPickedAttachment(
                          name: cleanName,
                          type: _selectedType,
                          size: chosenPreset['size'] ?? '1.4 MB',
                          assetPath: chosenPreset['asset'] ??
                              'assets/images/site_photo_1.jpg',
                        ),
                      );
                    },
                    icon: const Icon(Icons.attach_file, size: 18),
                    label: const Text('Attach File'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
