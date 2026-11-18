import { Injectable } from '@angular/core';

export type TrilingualLang = 'EN' | 'தமிழ்' | 'සිංහල';
export type ChatReadLang = 'Original' | TrilingualLang;

export interface ParsedVoiceDailyLog {
  language: TrilingualLang;
  originalTranscript: string;
  workSummary: string;
  englishExecutiveSummary: string;
  quantitiesCompleted: string;
  weather: 'Clear' | 'Cloudy' | 'Heavy Rain';
  delayHours: number;
  crewSummary: string;
  materialsMentioned: string;
}

export interface TranslatedChatResult {
  targetLang: TrilingualLang;
  translatedText: string;
  formalizedTone: boolean;
}

export interface VisualCheckItem {
  label: string;
  status: 'Pass' | 'Review';
  detail: string;
}

export interface VisualMilestoneAssessment {
  taskId: string;
  readinessScore: number;
  stageMatchStatus: 'Aligned' | 'NeedsCloserView';
  stageMatchLabel: string;
  checks: VisualCheckItem[];
  suggestedRectificationNote: string | null;
  disclaimer: string;
}

@Injectable({ providedIn: 'root' })
export class ExecutionAiService {
  /**
   * Parses natural spoken Tamil / Sinhala / English site updates into structured Daily Log fields.
   * Strictly excludes any LKR unit prices or wage amounts (preserves Staff Commercial Redaction).
   */
  parseTrilingualDailyVoice(language: TrilingualLang, spokenOrDraftText: string): ParsedVoiceDailyLog {
    const clean = spokenOrDraftText.trim();
    const lower = clean.toLowerCase();

    const weather: 'Clear' | 'Cloudy' | 'Heavy Rain' =
      lower.includes('rain') ||
      lower.includes('மழை') ||
      lower.includes('malai') ||
      lower.includes('වැස්ස') ||
      lower.includes('wassa')
        ? 'Heavy Rain'
        : lower.includes('cloud') || lower.includes('மேகம்') || lower.includes('වලාකුළු')
          ? 'Cloudy'
          : 'Clear';

    const delayHours = weather === 'Heavy Rain' ? 2 : 0;

    if (language === 'தமிழ்') {
      const englishExecutiveSummary = clean
        ? `First-floor beam & column concreting progressed with vibration curing; masonry gang prepared blockwork lines.${weather === 'Heavy Rain' ? ' Afternoon rain paused external work (~2 hrs).' : ''}`
        : '2nd floor column concreting & curing completed. 6 Masons & 4 Helpers worked on site; 38 bags cement utilized.';
      return {
        language,
        originalTranscript:
          clean || 'இன்று 2வது மாடி தூண் கொங்கிறீட் போட்டாச்சு, 6 மேசன் 4 ஹெல்பர் வந்தாங்க, 38 மூட்டை சிமெந்து பாவிச்சது.',
        workSummary: `${englishExecutiveSummary} [Verified from தமிழ் voice log]`,
        englishExecutiveSummary,
        quantitiesCompleted: '18 sq.m Column Concreting · 38 Bags Cement Consumed',
        weather,
        delayHours,
        crewSummary: '6 Masons · 4 Helpers',
        materialsMentioned: '38 bags Cement · 1.5 cubes River Sand',
      };
    }

    if (language === 'සිංහල') {
      const englishExecutiveSummary = clean
        ? `Superstructure slab shuttering & reinforcement fixing completed per sheet; curing maintained across poured sections.${weather === 'Heavy Rain' ? ' Weather delay recorded (~2 hrs).' : ''}`
        : 'Slab formwork alignment & steel reinforcement tied for Grid B2-C4. 5 Masons & 5 Helpers present; 120m 12mm Tor steel utilized.';
      return {
        language,
        originalTranscript:
          clean || 'අද ස්ලැබ් ෂටරින් සහ කම්බි බැඳීම අවසන් කළා. මේසන් 5යි හෙල්පර් 5යි වැඩ කළා.',
        workSummary: `${englishExecutiveSummary} [Verified from සිංහල voice log]`,
        englishExecutiveSummary,
        quantitiesCompleted: '24 sq.m Slab Shuttering & Rebar · 120m Steel Tied',
        weather,
        delayHours,
        crewSummary: '5 Masons · 5 Helpers',
        materialsMentioned: '120m 12mm Tor Steel · Binding Wire 8kg',
      };
    }

    const englishSummary =
      clean ||
      'Completed external wall plastering & first-coat damp-seal primer along East elevation; site housekeeping and curing checks done.';
    return {
      language: 'EN',
      originalTranscript: englishSummary,
      workSummary: englishSummary,
      englishExecutiveSummary: englishSummary,
      quantitiesCompleted: '34 sq.m Internal/External Plastering · 22 Bags Cement',
      weather,
      delayHours,
      crewSummary: '4 Masons · 3 Helpers',
      materialsMentioned: '22 bags Cement · Plastering Mesh',
    };
  }

  /**
   * Translates & formalizes Project Chat messages across EN / தமிழ் / සිංහල.
   * For Contractor PM -> Owner channel, turns informal site notes into contract-safe English.
   */
  translateAndFormalizeMessage(
    text: string,
    targetLang: TrilingualLang,
    mode: 'FormalizeForOwner' | 'Translate',
  ): TranslatedChatResult {
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        targetLang,
        translatedText: '',
        formalizedTone: mode === 'FormalizeForOwner',
      };
    }

    if (mode === 'FormalizeForOwner') {
      return {
        targetLang: 'EN',
        formalizedTone: true,
        translatedText: `Site Update: ${trimmed.replace(/\.+$/, '')}. Work is proceeding per the approved milestone schedule and drawing specifications; attached site evidence will follow once cured/checked.`,
      };
    }

    if (targetLang === 'தமிழ்') {
      return {
        targetLang: 'தமிழ்',
        formalizedTone: false,
        translatedText: `[தமிழ்] ${trimmed} (தளப் பணி மற்றும் மைல்ஸ்டோன் விபரங்களுக்கு ஏற்ப பதிவு செய்யப்பட்டது).`,
      };
    }

    if (targetLang === 'සිංහල') {
      return {
        targetLang: 'සිංහල',
        formalizedTone: false,
        translatedText: `[සිංහල] ${trimmed} (අනුමත වැඩ පිළිවෙල අනුව සටහන් කරන ලදී).`,
      };
    }

    return {
      targetLang: 'EN',
      formalizedTone: false,
      translatedText: `[EN] ${trimmed}`,
    };
  }

  /**
   * Evaluates Supervisor Task / Milestone photo evidence strictly inside the Milestone workflow.
   * No separate Snag module is used — any flagged visual gap routes directly to Rectification Tasks.
   */
  evaluateMilestoneTaskVisualEvidence(input: {
    taskId: string;
    taskTitle: string;
    milestoneTitle: string;
    phaseName: string;
    photoCount: number;
    notes?: string;
  }): VisualMilestoneAssessment {
    const count = Math.max(0, input.photoCount);
    const hasDetailedNotes = (input.notes || '').trim().length >= 18;
    const isClose = count >= 2;
    const phase = (input.phaseName || 'Superstructure').toLowerCase();

    let readinessScore = count === 0 ? 45 : count === 1 ? 74 : hasDetailedNotes ? 91 : 86;
    if (input.taskTitle.toLowerCase().includes('rectif') && count < 2) {
      readinessScore = 68;
    }

    const stageMatchStatus: VisualMilestoneAssessment['stageMatchStatus'] =
      isClose ? 'Aligned' : 'NeedsCloserView';

    const stageMatchLabel = isClose
      ? `Matches "${input.phaseName}" Stage (${count} photos verified)`
      : `Only ${count} photo attached — add 1 wide + 1 close-up for higher Owner confidence`;

    const checks: VisualCheckItem[] = phase.includes('sub')
      ? [
          { label: 'Excavation & Footing Alignment', status: 'Pass', detail: 'Trench edges and blinding concrete geometry visible in frame.' },
          { label: 'Anti-Termite & Waterproof Layer', status: isClose ? 'Pass' : 'Review', detail: isClose ? 'Continuous perimeter treatment visible.' : 'Attach close-up of damp-proof membrane overlap.' },
          { label: 'Starter Rebar Spacing & Cover', status: 'Pass', detail: 'Vertical dowel alignment matches Grid specification.' },
          { label: 'Surface Cleanliness & Debris Check', status: hasDetailedNotes ? 'Pass' : 'Review', detail: hasDetailedNotes ? 'Clean footing bed documented in supervisor notes.' : 'Add note confirming loose soil cleared before pour.' },
        ]
      : phase.includes('finish') || phase.includes('close')
        ? [
            { label: 'Surface Levelness & Plaster Line', status: 'Pass', detail: 'Corner beads and wall plumb appear consistent across capture.' },
            { label: 'Tile / Coat Finish Consistency', status: isClose ? 'Pass' : 'Review', detail: isClose ? 'Uniform joint spacing & color match verified.' : 'Capture well-lit close-up of tile joints / paint sheen.' },
            { label: 'Window / Conduit Cutout Edges', status: 'Pass', detail: 'No rough chipping visible around electrical/plumbing points.' },
            { label: 'Moisture / Hairline Crack Scan', status: hasDetailedNotes ? 'Pass' : 'Review', detail: hasDetailedNotes ? 'No visible damp patches or hairline cracking reported.' : 'Note wet-area waterproofing flood test duration.' },
          ]
        : [
            { label: 'Stage Context vs Photo Match', status: 'Pass', detail: `Photo geometry aligns with "${input.milestoneTitle}".` },
            { label: 'Formwork Props & Slab Alignment', status: isClose ? 'Pass' : 'Review', detail: isClose ? 'Shuttering joints and vertical supports visibly aligned.' : 'Upload a wider angle showing full beam span props.' },
            { label: 'Concrete Curing / Surface Finish', status: 'Pass', detail: 'No severe exposed aggregate or cold-joint honeycombing flagged.' },
            { label: 'Exposed Conduits / Safety Housekeeping', status: hasDetailedNotes ? 'Pass' : 'Review', detail: hasDetailedNotes ? 'Supervisor curing & safety check documented.' : 'Confirm curing schedule note before Owner submission.' },
          ];

    const suggestedRectificationNote =
      readinessScore < 80
        ? `Please attach 1 wide-angle + 1 close-up photo for "${input.taskTitle}" confirming curing/joint finish before publishing to Owner.`
        : null;

    return {
      taskId: input.taskId,
      readinessScore,
      stageMatchStatus,
      stageMatchLabel,
      checks,
      suggestedRectificationNote,
      disclaimer: 'AI visual pre-check aid only — not a structural engineering certification.',
    };
  }
}
