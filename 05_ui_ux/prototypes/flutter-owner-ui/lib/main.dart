import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'app/router.dart';
import 'core/theme.dart';
import 'state/app_state.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final appState = AppState();
  await appState.loadPersistedSettings();

  runApp(
    ChangeNotifierProvider.value(
      value: appState,
      child: const BuildZyncOwnerApp(),
    ),
  );
}

class BuildZyncScrollBehavior extends MaterialScrollBehavior {
  const BuildZyncScrollBehavior();

  @override
  ScrollPhysics getScrollPhysics(BuildContext context) {
    return const ClampingScrollPhysics();
  }

  @override
  Widget buildOverscrollIndicator(
    BuildContext context,
    Widget child,
    ScrollableDetails details,
  ) {
    return child;
  }
}

class BuildZyncOwnerApp extends StatelessWidget {
  const BuildZyncOwnerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'BuildZync Project Owner',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      scrollBehavior: const BuildZyncScrollBehavior(),
      routerConfig: appRouter,
    );
  }
}
