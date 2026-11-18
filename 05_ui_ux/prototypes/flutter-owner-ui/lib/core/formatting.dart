import 'package:intl/intl.dart';

class CurrencyFormatter {
  static final NumberFormat _lkrFormat = NumberFormat('#,##0', 'en_US');

  /// Formats integer LKR amounts, e.g. 18450000 -> "LKR 18,450,000"
  static String formatLKR(int amount) {
    return 'LKR ${_lkrFormat.format(amount)}';
  }

  /// Compact representation, e.g. 18450000 -> "18.45M"
  static String formatLKRCompact(int amount) {
    if (amount >= 1000000) {
      double millions = amount / 1000000.0;
      return '${millions.toStringAsFixed(2)}M';
    } else if (amount >= 1000) {
      double thousands = amount / 1000.0;
      return '${thousands.toStringAsFixed(1)}K';
    }
    return formatLKR(amount);
  }
}

class DateFormatter {
  static String formatDate(DateTime dt) {
    return DateFormat('dd MMM yyyy').format(dt);
  }

  static String formatDateTime(DateTime dt) {
    return DateFormat('dd MMM yyyy · hh:mm a').format(dt);
  }

  static String formatShortDate(DateTime dt) {
    return DateFormat('dd MMM').format(dt);
  }
}
