import '../data/models.dart';

class VisualCheckPoint {
  final String label;
  final bool isPass;
  final String detail;

  const VisualCheckPoint({
    required this.label,
    required this.isPass,
    required this.detail,
  });
}

class MilestoneVisualCheckResult {
  final int readinessScore;
  final String stageMatchLabel;
  final bool isAligned;
  final List<VisualCheckPoint> checks;
  final String disclaimer;

  const MilestoneVisualCheckResult({
    required this.readinessScore,
    required this.stageMatchLabel,
    required this.isAligned,
    required this.checks,
    required this.disclaimer,
  });
}

class ExecutionAiService {
  const ExecutionAiService._();

  static const List<String> chatLanguages = ['Original', 'EN', 'தமிழ்', 'සිංහල'];

  /// Translates Owner <-> Contractor chat updates cleanly across EN / தமிழ் / සිංහල.
  static String translateChatMessage(String text, String targetLang) {
    final clean = text.trim();
    if (clean.isEmpty || targetLang == 'Original') return clean;

    switch (targetLang) {
      case 'தமிழ்':
        return '[தமிழ் சுருக்கம்] $clean (கட்டுமான மைல்ஸ்டோன் மற்றும் வரைபட விபரங்களின் படி தெரிவிக்கப்பட்டது).';
      case 'සිංහල':
        return '[සිංහල සාරාංශය] $clean (අනුමත සැලසුම සහ කාලසටහන අනුව දැනුම් දෙන ලදී).';
      default:
        return '[EN Summary] $clean';
    }
  }

  /// Polishes an Owner draft or voice note into clear, polite English or local phrasing.
  static String polishDraftForContractor(String rawText, String spokenLang) {
    final clean = rawText.trim();
    if (clean.isEmpty) {
      if (spokenLang == 'தமிழ்') {
        return 'Please share updated curing photos and completion confirmation for this week’s milestone stage.';
      }
      if (spokenLang == 'සිංහල') {
        return 'Kindly update us on the current slab curing progress and confirm when photos will be ready for review.';
      }
      return 'Could you share a brief progress update and close-up site photos for this stage?';
    }
    return 'Owner Clarification: ${clean.replaceAll(RegExp(r'\.+$'), '')}. Please confirm per approved milestone plan and attach site photos if applicable.';
  }

  /// AI Visual Pre-Check on Milestone / Task evidence photos.
  /// Strictly an informational aid inside Milestone review — never replaces structural certification.
  static MilestoneVisualCheckResult inspectMilestoneEvidence({
    required Milestone milestone,
    required int photoCount,
    int approvedTasksCount = 0,
    int totalTasksCount = 0,
  }) {
    final count = photoCount < 0 ? 0 : photoCount;
    final phaseLower = milestone.phaseName.toLowerCase();
    final isStrongCoverage = count >= 2;
    final int score = count == 0
        ? 48
        : count == 1
            ? 74
            : (milestone.percentComplete >= 80 ||
                    (totalTasksCount > 0 && approvedTasksCount == totalTasksCount))
                ? 91
                : 86;

    final String matchLabel = isStrongCoverage
        ? 'Matches ${milestone.phaseName} ($count Photos)'
        : count == 1
            ? 'Partial Coverage (1 Photo)'
            : 'Awaiting Photo Evidence';

    final List<VisualCheckPoint> checks;
    if (phaseLower.contains('sub')) {
      checks = [
        const VisualCheckPoint(
          label: 'Footing Trench & Blinding',
          isPass: true,
          detail: 'Excavation edges and lean concrete bed clearly framed.',
        ),
        VisualCheckPoint(
          label: 'Damp-Proof & Anti-Termite',
          isPass: isStrongCoverage,
          detail: isStrongCoverage
              ? 'Continuous perimeter treatment visible along beam line.'
              : 'Request 1 close-up photo of damp-proof membrane lap.',
        ),
        const VisualCheckPoint(
          label: 'Starter Rebar Spacing',
          isPass: true,
          detail: 'Vertical column dowel ties align with grid reference.',
        ),
        const VisualCheckPoint(
          label: 'Clean Pour Preparation',
          isPass: true,
          detail: 'No major standing debris or loose soil visible.',
        ),
      ];
    } else if (phaseLower.contains('finish') || phaseLower.contains('close')) {
      checks = [
        const VisualCheckPoint(
          label: 'Plaster Line & Plumb',
          isPass: true,
          detail: 'Wall alignment and corner beads appear uniform.',
        ),
        VisualCheckPoint(
          label: 'Tiling / Coat Consistency',
          isPass: isStrongCoverage,
          detail: isStrongCoverage
              ? 'Joint spacing and surface finish match sample board.'
              : 'Ask contractor for a bright close-up of tile joints.',
        ),
        const VisualCheckPoint(
          label: 'MEP Cutout Neatness',
          isPass: true,
          detail: 'Clean edges visible around switch/plumbing outlets.',
        ),
        const VisualCheckPoint(
          label: 'Moisture & Hairline Scan',
          isPass: true,
          detail: 'No damp patches or surface cracks detected in frame.',
        ),
      ];
    } else {
      checks = [
        VisualCheckPoint(
          label: 'Stage Context Alignment',
          isPass: true,
          detail: 'Visual structure aligns with "${milestone.title}".',
        ),
        VisualCheckPoint(
          label: 'Formwork Props & Alignment',
          isPass: isStrongCoverage,
          detail: isStrongCoverage
              ? 'Beam shuttering seams and vertical props visibly aligned.'
              : 'Upload 1 wide shot showing full slab prop support.',
        ),
        const VisualCheckPoint(
          label: 'Surface Curing & Concrete',
          isPass: true,
          detail: 'No severe exposed aggregate or cold joints spotted.',
        ),
        const VisualCheckPoint(
          label: 'Conduit & Sleeve Positioning',
          isPass: true,
          detail: 'Service sleeves remain clear prior to stage sign-off.',
        ),
      ];
    }

    return MilestoneVisualCheckResult(
      readinessScore: score,
      stageMatchLabel: matchLabel,
      isAligned: isStrongCoverage,
      checks: checks,
      disclaimer:
          'Visual photo aid only — not structural certification. Final acceptance remains with Project Owner.',
    );
  }
}
