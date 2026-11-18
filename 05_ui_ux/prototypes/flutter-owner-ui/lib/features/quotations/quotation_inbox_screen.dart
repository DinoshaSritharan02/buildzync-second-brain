import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../core/formatting.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import '../../shared/pre_award_ai_widgets.dart';
import '../../shared/widgets.dart';
import '../../state/app_state.dart';

class QuotationInboxScreen extends StatefulWidget {
  final String projectId;

  const QuotationInboxScreen({super.key, required this.projectId});

  @override
  State<QuotationInboxScreen> createState() => _QuotationInboxScreenState();
}

class _QuotationInboxScreenState extends State<QuotationInboxScreen> {
  bool _isComparing = false;

  @override
  Widget build(BuildContext context) {
    final appState = context.watch<AppState>();
    final project = appState.getProjectById(widget.projectId);
    final quotes = appState.quotations
        .where((q) => q.projectId == widget.projectId)
        .toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.navy,
        elevation: 0,
        title: const Text(
          'Quotation Inbox & Comparison',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: Colors.white,
          ),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => context.pop(),
        ),
      ),
      body: AppBackground(
        blueprintOpacity: 0.06,
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header Row
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Submitted Quotations',
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w800,
                          color: AppColors.navy,
                          letterSpacing: -0.3,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${quotes.length} Contractor Bids Received',
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppColors.textSecondary,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                  InkWell(
                    onTap: () => setState(() => _isComparing = !_isComparing),
                    borderRadius: BorderRadius.circular(10),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: AppColors.cardBorder),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            _isComparing
                                ? Icons.view_agenda_outlined
                                : Icons.compare_arrows_rounded,
                            size: 16,
                            color: AppColors.primary,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            _isComparing
                                ? 'Card View'
                                : 'Compare ${quotes.length} Bids',
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: AppColors.primary,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),

              // Dynamic unpriced BOQ item notice (only shown when any bid contains unpriced items)
              ...() {
                final unpricedBids = quotes
                    .where((q) => q.lineItems.any((li) => li.amountLkr == null))
                    .toList();
                if (unpricedBids.isEmpty) return <Widget>[];
                final summary = unpricedBids
                    .map((q) {
                      final items = q.lineItems
                          .where((li) => li.amountLkr == null)
                          .map((li) => li.title)
                          .join(', ');
                      return '${q.contractorName} ($items)';
                    })
                    .join('; ');
                return <Widget>[
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFFFFBEB),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: AppColors.warning.withValues(alpha: 0.4),
                      ),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(
                          Icons.warning_amber_rounded,
                          color: AppColors.warning,
                          size: 20,
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Notice: Unpriced scope detected for $summary. An unpriced item is not LKR 0. Request scope clarification before comparing final totals.',
                            style: const TextStyle(
                              fontSize: 12,
                              color: AppColors.navy,
                              height: 1.35,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                ];
              }(),

              if (quotes.isNotEmpty)
                AiQuotationComparatorCard(
                  quotes: quotes,
                  project: project,
                  onInspectQuote: (quoteId) {
                    context.push(
                      '/project/${widget.projectId}/tenders/quotes/$quoteId',
                    );
                  },
                ),

              if (_isComparing) ...[
                _buildComparisonTable(quotes),
              ] else ...[
                ...quotes.map((q) => _buildQuoteCard(context, q, project)),
              ],
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildComparisonTable(List<Quotation> quotes) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.cardBorder, width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x06000000),
            blurRadius: 10,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Side-by-Side Comparison Matrix',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w800,
              color: AppColors.navy,
            ),
          ),
          const SizedBox(height: 12),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: DataTable(
              columnSpacing: 22,
              columns: [
                const DataColumn(
                  label: Text(
                    'Evaluation Metric',
                    style: TextStyle(
                      fontWeight: FontWeight.w800,
                      color: AppColors.navy,
                    ),
                  ),
                ),
                ...quotes.map(
                  (q) => DataColumn(
                    label: Text(
                      q.contractorName.split(' ').first,
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        color: AppColors.navy,
                      ),
                    ),
                  ),
                ),
              ],
              rows: [
                DataRow(
                  cells: [
                    const DataCell(
                      Text(
                        'Total Bid (LKR)',
                        style: TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                    ...quotes.map(
                      (q) => DataCell(
                        Text(
                          CurrencyFormatter.formatLKRCompact(q.totalAmountLkr),
                          style: const TextStyle(
                            fontWeight: FontWeight.w800,
                            color: AppColors.primary,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                DataRow(
                  cells: [
                    const DataCell(Text('Execution Duration')),
                    ...quotes.map(
                      (q) => DataCell(Text('${q.durationMonths} Months')),
                    ),
                  ],
                ),
                DataRow(
                  cells: [
                    const DataCell(Text('Start Date')),
                    ...quotes.map(
                      (q) => DataCell(
                        Text(
                          DateFormatter.formatShortDate(q.proposedStartDate),
                        ),
                      ),
                    ),
                  ],
                ),
                DataRow(
                  cells: [
                    const DataCell(Text('Electrical BOQ')),
                    ...quotes.map((q) {
                      final hasElec = q.lineItems.any(
                        (l) =>
                            l.title.contains('Electrical') &&
                            l.amountLkr != null,
                      );
                      return DataCell(
                        hasElec
                            ? const Text(
                                'Priced',
                                style: TextStyle(
                                  color: AppColors.success,
                                  fontWeight: FontWeight.w700,
                                ),
                              )
                            : const Text(
                                'Unpriced',
                                style: TextStyle(
                                  color: AppColors.error,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                      );
                    }),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuoteCard(BuildContext context, Quotation q, Project? project) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: AppColors.cardBorder, width: 1.2),
        boxShadow: const [
          BoxShadow(
            color: Color(0x06000000),
            blurRadius: 10,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  q.contractorName,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                    color: AppColors.navy,
                    letterSpacing: -0.2,
                  ),
                ),
              ),
              Text(
                CurrencyFormatter.formatLKR(q.totalAmountLkr),
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w800,
                  color: AppColors.primary,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            'Timeline: ${q.durationMonths} Months · Proposed Start: ${DateFormatter.formatDate(q.proposedStartDate)}',
            style: const TextStyle(
              fontSize: 12.5,
              color: AppColors.textSecondary,
              fontWeight: FontWeight.w500,
            ),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(
                  color: const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  'Quote v${q.version}',
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: AppColors.navy,
                  ),
                ),
              ),
              if (q.attachments.isNotEmpty) ...[
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 7,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.blueLight,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(
                        Icons.attach_file_rounded,
                        size: 12,
                        color: AppColors.blue,
                      ),
                      const SizedBox(width: 3),
                      Text(
                        '${q.attachments.length} ${q.attachments.length == 1 ? 'Doc' : 'Docs'}',
                        style: const TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          color: AppColors.blue,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
              if (q.lineItems.any((l) => l.amountLkr == null)) ...[
                const SizedBox(width: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 7,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.errorLight,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: const Text(
                    'Contains Unpriced Item',
                    style: TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w700,
                      color: AppColors.error,
                    ),
                  ),
                ),
              ],
            ],
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  onPressed: () {
                    context.push(
                      '/project/${q.projectId}/tenders/quotes/${q.id}',
                    );
                  },
                  child: const Text(
                    'Inspect BOQ & Clarify',
                    style: TextStyle(fontSize: 12.5),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                  onPressed: () {
                    context.push(
                      '/project/${q.projectId}/agreement/select/${q.id}',
                    );
                  },
                  child: const Text(
                    'Select Bid',
                    style: TextStyle(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
