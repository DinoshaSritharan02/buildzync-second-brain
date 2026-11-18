import '../data/models.dart';

enum AiBudgetHealth { realistic, tight, generous }

enum AiRiskLevel { low, medium, high }

class ContractorAiMatch {
  final Contractor contractor;
  final int matchPercent;
  final List<String> reasons;
  final String? watchOut;

  const ContractorAiMatch({
    required this.contractor,
    required this.matchPercent,
    required this.reasons,
    this.watchOut,
  });
}

class AiScopeDraft {
  final String suggestedTitle;
  final String suggestedSize;
  final String structuredScope;
  final List<String> keyDeliverables;

  const AiScopeDraft({
    required this.suggestedTitle,
    required this.suggestedSize,
    required this.structuredScope,
    required this.keyDeliverables,
  });
}

class AiBudgetEstimate {
  final int sqFtEstimate;
  final int minBudgetLkr;
  final int recommendedBudgetLkr;
  final int maxBudgetLkr;
  final int recommendedMonths;
  final int ratePerSqFtLkr;
  final AiBudgetHealth health;
  final String headline;
  final String guidance;
  final String durationNote;

  const AiBudgetEstimate({
    required this.sqFtEstimate,
    required this.minBudgetLkr,
    required this.recommendedBudgetLkr,
    required this.maxBudgetLkr,
    required this.recommendedMonths,
    required this.ratePerSqFtLkr,
    required this.health,
    required this.headline,
    required this.guidance,
    required this.durationNote,
  });
}

class AiQuotationAnalysis {
  final AiRiskLevel riskLevel;
  final int completenessScore;
  final List<String> alerts;
  final List<String> positives;
  final List<String> suggestedQuestions;
  final String executiveSummary;
  final String? attachmentNote;

  const AiQuotationAnalysis({
    required this.riskLevel,
    required this.completenessScore,
    required this.alerts,
    required this.positives,
    required this.suggestedQuestions,
    required this.executiveSummary,
    this.attachmentNote,
  });
}

class AiQuotationComparisonSummary {
  final String recommendedInspectFirstId;
  final String recommendedInspectFirstName;
  final String summaryText;
  final List<String> comparisonHighlights;

  const AiQuotationComparisonSummary({
    required this.recommendedInspectFirstId,
    required this.recommendedInspectFirstName,
    required this.summaryText,
    required this.comparisonHighlights,
  });
}

class AiContractClauseItem {
  final String title;
  final String plainSummary;
  final String ownerProtectionNote;
  final bool requiresAttention;

  const AiContractClauseItem({
    required this.title,
    required this.plainSummary,
    required this.ownerProtectionNote,
    this.requiresAttention = false,
  });
}

class AiAgreementSummary {
  final String overview;
  final List<AiContractClauseItem> clauses;
  final List<String> preSignChecklist;

  const AiAgreementSummary({
    required this.overview,
    required this.clauses,
    required this.preSignChecklist,
  });
}

/// Deterministic, domain-tuned Pre-Award AI Co-Pilot engine for BuildZync.
/// All outputs are strictly advisory; Owner always retains explicit sign-off.
class PreAwardAiService {
  static List<ContractorAiMatch> rankContractors({
    required List<Contractor> contractors,
    String category = 'All',
    String district = '',
    int? targetBudgetLkr,
  }) {
    final normDistrict = district.trim().toLowerCase();
    final normCategory = category.trim().toLowerCase();

    final matches = contractors.map((c) {
      int score = 74;
      final reasons = <String>[];

      // Rating & track record
      if (c.rating >= 4.8) {
        score += 8;
        reasons.add('Top rated (${c.rating}/5 across ${c.reviewCount} builds)');
      } else if (c.rating >= 4.5) {
        score += 5;
        reasons.add('Strong client rating (${c.rating}/5)');
      }

      // On-time reliability
      final onTimeNum =
          int.tryParse(c.onTimeRate.replaceAll(RegExp(r'[^0-9]'), '')) ?? 90;
      if (onTimeNum >= 96) {
        score += 5;
        reasons.add('${c.onTimeRate} on-time milestone handover rate');
      }

      // Specialty alignment
      if (normCategory.isNotEmpty && normCategory != 'all') {
        final hasService = c.services.any(
          (s) =>
              s.toLowerCase().contains(normCategory) ||
              normCategory.contains(s.toLowerCase()),
        );
        if (hasService) {
          score += 7;
          reasons.add('Specializes in $category builds');
        }
      } else {
        reasons.add('Broad ${c.services.take(2).join(' & ')} capability');
      }

      // District proximity
      if (normDistrict.isNotEmpty &&
          c.location.toLowerCase().contains(normDistrict.split(',').first)) {
        score += 5;
        reasons.add('Active team near ${c.location}');
      }

      // CIDA grade & budget fit
      if (c.cidaGrade.contains('C1') || c.cidaGrade.contains('C2')) {
        score += 3;
      }
      if (targetBudgetLkr != null && targetBudgetLkr >= 25000000) {
        if (c.cidaGrade.contains('C1') ||
            c.cidaGrade.contains('C2') ||
            c.cidaGrade.contains('C3')) {
          reasons.add('${c.cidaGrade} suits LKR 25M+ structural scale');
        }
      }

      String? watchOut;
      if (normDistrict.isNotEmpty &&
          !c.location.toLowerCase().contains(normDistrict.split(',').first)) {
        watchOut =
            'Headquartered in ${c.location}; verify mobilization allowance in quote.';
      } else if (c.verifiedReviews.isEmpty) {
        watchOut = 'Ask for recent local site references before tendering.';
      }

      return ContractorAiMatch(
        contractor: c,
        matchPercent: score.clamp(72, 98),
        reasons: reasons.take(3).toList(),
        watchOut: watchOut,
      );
    }).toList();

    matches.sort((a, b) => b.matchPercent.compareTo(a.matchPercent));
    return matches;
  }

  static AiScopeDraft generateStructuredScope({
    required String roughNotes,
    required String category,
    required String district,
    required String sizeDescription,
  }) {
    final cleanedNotes = roughNotes.trim();
    final lower = cleanedNotes.toLowerCase();
    final areaLabel = sizeDescription.trim().isNotEmpty
        ? sizeDescription.trim()
        : (lower.contains('single') || lower.contains('1 story')
            ? '1,650 sq.ft (Single Storey)'
            : '2,600 sq.ft (2 Storey)');

    final locationShort = district.trim().isNotEmpty
        ? district.split(',').first.trim()
        : 'Kandy';

    final isRenovation = category.toLowerCase().contains('renovat') ||
        lower.contains('renovat') ||
        lower.contains('remodel');
    final isVilla = category.toLowerCase().contains('villa') ||
        category.toLowerCase().contains('eco') ||
        lower.contains('villa') ||
        lower.contains('pool');
    final isCommercial = category.toLowerCase().contains('commercial') ||
        lower.contains('office') ||
        lower.contains('shop');

    final bedrooms = RegExp(r'(\d+)\s*(bed|br|room)').firstMatch(lower)?.group(1);

    final deliverables = <String>[
      if (isRenovation) ...[
        'Careful stripping & structural strengthening of existing walls/slab',
        'Waterproofing for wet areas, bathrooms & roof terrace',
        'Rewiring (SLS copper), DB upgrade & modern plumbing fixtures',
        'Porcelain floor tiling, skim-coat plaster & weather-shield painting',
      ] else if (isCommercial) ...[
        'Reinforced concrete frame engineered for commercial floor loads',
        'Fire-rated staircase, emergency lighting & 3-phase MEP rough-in',
        'Tempered glass facade glazing & durable heavy-traffic flooring',
        'Drainage, grease trap / septic & parking apron finishing',
      ] else ...[
        'Substructure foundation & reinforced concrete column/beam frame',
        'Clay brick / solid block masonry with lintels & waterproofing',
        'Roofing truss + insulated sheet/tile finish & rainwater gutters',
        'Concealed SLS plumbing, electrical wiring & Rocell/Lanka tile finishes',
      ],
    ];

    final customLine = cleanedNotes.isNotEmpty
        ? 'Client priorities: $cleanedNotes.'
        : 'Standard turnkey residential execution to CIDA workmanship benchmarks.';

    final titleSuggestion = isRenovation
        ? '$locationShort Home Modernization & Refit'
        : isVilla
            ? '$locationShort ${bedrooms ?? '3'}-BR Eco Villa Residence'
            : isCommercial
                ? '$locationShort Commercial Building'
                : '$locationShort ${bedrooms ?? '3'}-BR Two-Storey Residence';

    final structured = [
      '$category build ($areaLabel) in $locationShort.',
      customLine,
      'Includes: ${deliverables.join('; ')}.',
      'Contractor must submit itemized BOQ covering materials, labour, MEP rough-ins, and statutory warranties.',
    ].join('\n\n');

    return AiScopeDraft(
      suggestedTitle: titleSuggestion,
      suggestedSize: areaLabel,
      structuredScope: structured,
      keyDeliverables: deliverables,
    );
  }

  static AiBudgetEstimate estimateBudgetAndTimeline({
    required String category,
    required String district,
    required String sizeDescription,
    required String scopeSummary,
    int? enteredBudgetLkr,
    int? enteredMonths,
  }) {
    final sqFtMatch = RegExp(
      r'([\d,]+)\s*(sq\.?\s*ft|sqft|sf)',
      caseSensitive: false,
    ).firstMatch(sizeDescription);

    int sqFt = 2400;
    if (sqFtMatch != null) {
      final raw = sqFtMatch.group(1)!.replaceAll(',', '');
      sqFt = (int.tryParse(raw) ?? 2400).clamp(400, 25000);
    } else if (category.toLowerCase().contains('renovat')) {
      sqFt = 1400;
    }

    int baseRatePerSqFt = 7200; // LKR/sq.ft mid-spec Sri Lanka baseline
    final catLower = category.toLowerCase();
    final scopeLower = scopeSummary.toLowerCase();

    if (catLower.contains('renovat')) {
      baseRatePerSqFt = 4600;
    } else if (catLower.contains('eco') || catLower.contains('villa')) {
      baseRatePerSqFt = 8400;
    } else if (catLower.contains('commercial')) {
      baseRatePerSqFt = 8800;
    } else if (catLower.contains('steel')) {
      baseRatePerSqFt = 6800;
    }

    if (district.toLowerCase().contains('colombo') ||
        district.toLowerCase().contains('galle')) {
      baseRatePerSqFt = (baseRatePerSqFt * 1.07).round();
    }
    if (scopeLower.contains('luxury') ||
        scopeLower.contains('pool') ||
        scopeLower.contains('teak')) {
      baseRatePerSqFt = (baseRatePerSqFt * 1.12).round();
    }

    int roundTo100k(num v) => ((v / 100000).round() * 100000).clamp(500000, 500000000);

    final recommendedLkr = roundTo100k(sqFt * baseRatePerSqFt);
    final minLkr = roundTo100k(recommendedLkr * 0.85);
    final maxLkr = roundTo100k(recommendedLkr * 1.18);

    int recMonths = (sqFt / 240).round().clamp(4, 24);
    if (catLower.contains('renovat')) {
      recMonths = (sqFt / 350).round().clamp(3, 12);
    }

    final budget = enteredBudgetLkr ?? recommendedLkr;
    late final AiBudgetHealth health;
    late final String headline;
    late final String guidance;

    if (budget < minLkr) {
      health = AiBudgetHealth.tight;
      headline = 'Below Typical Market Band';
      guidance =
          'Your budget is below the LKR ${_compactM(minLkr)}–${_compactM(maxLkr)} benchmark for ~$sqFt sq.ft. Expect value-engineered finishes or unpriced BOQ exclusions unless scope is trimmed.';
    } else if (budget > maxLkr) {
      health = AiBudgetHealth.generous;
      headline = 'Premium Finish Headroom';
      guidance =
          'Comfortably above standard LKR ${_compactM(recommendedLkr)} estimates for ~$sqFt sq.ft. Disclose specs carefully so contractors quote matching luxury grades.';
    } else {
      health = AiBudgetHealth.realistic;
      headline = 'Realistic Market Alignment';
      guidance =
          'Fits Sri Lankan CIDA market rates (~LKR $baseRatePerSqFt/sq.ft) for ~$sqFt sq.ft $category scope.';
    }

    String durationNote;
    if (enteredMonths != null && enteredMonths < recMonths - 2) {
      durationNote =
          '$enteredMonths months is aggressive; typical builds of this size need ~$recMonths months including concrete curing.';
    } else if (enteredMonths != null && enteredMonths > recMonths + 4) {
      durationNote =
          '$enteredMonths months gives a comfortable weather & approval buffer (typical: $recMonths months).';
    } else {
      durationNote =
          'Recommended handover duration: ~$recMonths months (includes curing & finishing).';
    }

    return AiBudgetEstimate(
      sqFtEstimate: sqFt,
      minBudgetLkr: minLkr,
      recommendedBudgetLkr: recommendedLkr,
      maxBudgetLkr: maxLkr,
      recommendedMonths: recMonths,
      ratePerSqFtLkr: baseRatePerSqFt,
      health: health,
      headline: headline,
      guidance: guidance,
      durationNote: durationNote,
    );
  }

  static AiQuotationAnalysis analyzeQuotation({
    required Quotation quote,
    Project? project,
    List<Quotation> peerQuotes = const [],
  }) {
    final alerts = <String>[];
    final positives = <String>[];
    final questions = <String>[];
    int score = 100;

    final unpricedItems = quote.lineItems
        .where((li) => li.amountLkr == null)
        .map((li) => li.title)
        .toList();

    if (unpricedItems.isNotEmpty) {
      score -= (unpricedItems.length * 14).clamp(14, 32);
      alerts.add(
        '${unpricedItems.length} unpriced BOQ item(s): ${unpricedItems.join(', ')}. An unpriced item is NOT LKR 0.',
      );
      questions.add(
        'Please provide a fixed LKR allowance or unit rate for ${unpricedItems.first} before we finalize.',
      );
    } else {
      positives.add('All ${quote.lineItems.length} BOQ line items carry explicit LKR amounts.');
    }

    if (quote.exclusions.isNotEmpty) {
      score -= (quote.exclusions.length * 4).clamp(4, 16);
      alerts.add(
        '${quote.exclusions.length} explicit exclusion(s) noted (${quote.exclusions.take(2).join('; ')}).',
      );
      questions.add(
        'Can you clarify estimated client-side cost or optional add-on pricing for: ${quote.exclusions.first}?',
      );
    }

    if (project != null && project.ownerBudgetLkr > 0) {
      final ratio = quote.totalAmountLkr / project.ownerBudgetLkr;
      if (ratio < 0.78) {
        score -= 12;
        alerts.add(
          'Bid is ${((1 - ratio) * 100).round()}% below your target budget — double-check material brands & thickness specs.',
        );
        questions.add(
          'Could you list the specific cement, steel, and tile brands included at this price point?',
        );
      } else if (ratio > 1.15) {
        score -= 8;
        alerts.add(
          'Bid exceeds target budget by ${((ratio - 1) * 100).round()}%. Negotiate finish grades or provisional sums.',
        );
      } else {
        positives.add('Total bid sits well within your target budget band.');
      }
    }

    if (peerQuotes.length > 1) {
      final pricedTotals = peerQuotes.map((q) => q.totalAmountLkr).toList()..sort();
      final median = pricedTotals[pricedTotals.length ~/ 2];
      if (quote.totalAmountLkr < median * 0.85) {
        alerts.add('Significantly lower than peer bidders — verify no omitted preliminary works.');
      }
    }

    String? attachmentNote;
    if (quote.attachments.isNotEmpty) {
      positives.add(
        'Includes ${quote.attachments.length} supporting PDF/schedule file(s) for verification.',
      );
      attachmentNote =
          'Reviewed ${quote.attachments.map((a) => a.name).join(', ')} — verify unit rates match BOQ summary.';
    } else {
      score -= 8;
      alerts.add('No supporting BOQ spreadsheet or work schedule PDF attached.');
      questions.add(
        'Please attach your detailed milestone payment schedule & material specification sheet.',
      );
    }

    // Default helpful question if fewer than 3
    if (questions.length < 3) {
      questions.add(
        'Does your ${quote.durationMonths}-month schedule factor in rainy-season curing and authority inspection buffers?',
      );
    }
    if (questions.length < 3) {
      questions.add(
        'Confirm structural & waterproofing warranty duration (months) post handover.',
      );
    }

    score = score.clamp(38, 99);
    final AiRiskLevel riskLevel = score >= 82
        ? AiRiskLevel.low
        : (score >= 62 ? AiRiskLevel.medium : AiRiskLevel.high);

    final summary = riskLevel == AiRiskLevel.low
        ? 'Well-structured bid with transparent pricing and ${quote.attachments.length} attachment(s). Safe to proceed after checking inclusions.'
        : riskLevel == AiRiskLevel.medium
            ? 'Competitive bid, but ${alerts.length} scope/pricing gap(s) should be clarified via BOQ Q&A before awarding.'
            : 'High hidden-variation risk detected (${unpricedItems.length} unpriced items / exclusions). Do not award until fixed pricing is confirmed.';

    return AiQuotationAnalysis(
      riskLevel: riskLevel,
      completenessScore: score,
      alerts: alerts,
      positives: positives,
      suggestedQuestions: questions.take(4).toList(),
      executiveSummary: summary,
      attachmentNote: attachmentNote,
    );
  }

  static AiQuotationComparisonSummary compareQuotations({
    required List<Quotation> quotes,
    Project? project,
  }) {
    if (quotes.isEmpty) {
      return const AiQuotationComparisonSummary(
        recommendedInspectFirstId: '',
        recommendedInspectFirstName: '',
        summaryText: 'No bids received yet.',
        comparisonHighlights: [],
      );
    }

    Quotation bestCandidate = quotes.first;
    int bestComposite = -999;

    Quotation lowestBid = quotes.first;
    int unpricedQuoteCount = 0;

    for (final q in quotes) {
      if (q.totalAmountLkr < lowestBid.totalAmountLkr) {
        lowestBid = q;
      }
      if (q.lineItems.any((li) => li.amountLkr == null)) {
        unpricedQuoteCount++;
      }
      final analysis = analyzeQuotation(
        quote: q,
        project: project,
        peerQuotes: quotes,
      );
      int composite = analysis.completenessScore;
      if (project != null && q.totalAmountLkr <= project.ownerBudgetLkr) {
        composite += 8;
      }
      if (q.attachments.isNotEmpty) composite += 5;
      if (composite > bestComposite) {
        bestComposite = composite;
        bestCandidate = q;
      }
    }

    final highlights = <String>[
      'Lowest headline price: ${lowestBid.contractorName} (LKR ${_compactM(lowestBid.totalAmountLkr)}).',
      'Most complete & lowest-risk bid: ${bestCandidate.contractorName} (${analyzeQuotation(quote: bestCandidate, project: project, peerQuotes: quotes).completenessScore}% completeness).',
      if (unpricedQuoteCount > 0)
        '$unpricedQuoteCount of ${quotes.length} bids have unpriced BOQ items — clarify before comparing totals.',
    ];

    final summary = bestCandidate.id == lowestBid.id
        ? '${bestCandidate.contractorName} currently offers both the lowest headline total and strongest BOQ completeness.'
        : '${lowestBid.contractorName} is lowest in headline price, but ${bestCandidate.contractorName} has fewer hidden pricing gaps. Inspect ${bestCandidate.contractorName} first.';

    return AiQuotationComparisonSummary(
      recommendedInspectFirstId: bestCandidate.id,
      recommendedInspectFirstName: bestCandidate.contractorName,
      summaryText: summary,
      comparisonHighlights: highlights,
    );
  }

  static AiAgreementSummary summarizeAgreement({
    required String contractorName,
    required int agreedTotalLkr,
    required int durationMonths,
    required String agreementDocName,
    bool isDirectPath = false,
  }) {
    final retentionEst = (agreedTotalLkr * 0.05).round();
    return AiAgreementSummary(
      overview:
          'Plain-language breakdown of "$agreementDocName" between you and $contractorName for LKR ${_compactM(agreedTotalLkr)} over $durationMonths months.',
      clauses: [
        AiContractClauseItem(
          title: 'Milestone Payment & 5% Retention (~LKR ${_compactM(retentionEst)})',
          plainSummary:
              'Payments release only after each milestone’s tasks are inspected and accepted by you. 5% retention is normally held until end of defect period.',
          ownerProtectionNote:
              'BuildZync keeps claim approvals strictly manual — contractor cannot pull funds automatically.',
        ),
        const AiContractClauseItem(
          title: 'Defect Liability Period (DLP)',
          plainSummary:
              'Typically 6 to 12 months after Digital Handover during which the contractor must rectify cracks, leaks, or workmanship defects at zero extra cost.',
          ownerProtectionNote:
              'Confirm exact DLP months on Clause 8 inside the PDF viewer before tapping Final Confirm.',
          requiresAttention: true,
        ),
        AiContractClauseItem(
          title: 'Schedule & Delay Responsibility ($durationMonths Months)',
          plainSummary:
              'Weather delays or Owner variation approvals extend deadlines fairly; unexcused contractor delays trigger liquidated damages or corrective scheduling.',
          ownerProtectionNote:
              'Project activation requires mutual confirmation by both Owner and Contractor.',
        ),
        AiContractClauseItem(
          title: 'Scope Changes & Variations Gate',
          plainSummary:
              'Extra costs above LKR ${_compactM(agreedTotalLkr)} are invalid unless submitted as a formal Variation Request and explicitly approved by you.',
          ownerProtectionNote: isDirectPath
              ? 'Applies equally to Direct-Awarded Path B projects once mutual activation completes.'
              : 'Locked against your awarded Quotation v1 baseline.',
        ),
      ],
      preSignChecklist: const [
        'Verify retention percentage (5%–10%) and DLP length inside the PDF.',
        'Confirm bank account details belong solely to the verified firm.',
        'Ensure any earlier BOQ clarification answers are attached as Annex B.',
      ],
    );
  }

  static String _compactM(int amount) {
    if (amount >= 1000000) {
      return '${(amount / 1000000.0).toStringAsFixed(2)}M';
    }
    return '${(amount / 1000.0).round()}K';
  }
}
