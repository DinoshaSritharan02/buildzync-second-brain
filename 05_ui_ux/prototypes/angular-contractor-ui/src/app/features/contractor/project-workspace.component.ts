import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockCommercialGovernanceService } from '../../mock-api/mock-commercial-governance.service';
import { formatDateShort, formatDateTime, formatLkrCompact } from '../../core/formatters';
import { ChatReadLang, ExecutionAiService, TrilingualLang } from '../../core/execution-ai.service';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { DualProgressBarComponent } from '../../shared/svg-charts.component';
import {
  MaterialsPurchasingTabComponent,
  SiteOpsWorkforceTabComponent,
  TasksRfisTabComponent,
  WbsPlanningTabComponent,
} from './workspace-tabs/workspace-execution-tabs.component';
import {
  DocumentsDrawingsTabComponent,
  FinanceClaimsTabComponent,
  QualityIssuesHandoverChatTabComponent,
  VariationsDecisionsTabComponent,
} from './workspace-tabs/workspace-commercial-tabs.component';

type WorkspaceTabKey =
  | 'planning'
  | 'tasks'
  | 'siteops'
  | 'materials'
  | 'finance'
  | 'documents'
  | 'variations'
  | 'quality';

@Component({
  selector: 'app-project-workspace',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    BzIconComponent,
    StatusBadgeComponent,
    DualProgressBarComponent,
    WbsPlanningTabComponent,
    SiteOpsWorkforceTabComponent,
    MaterialsPurchasingTabComponent,
    FinanceClaimsTabComponent,
    DocumentsDrawingsTabComponent,
    VariationsDecisionsTabComponent,
    QualityIssuesHandoverChatTabComponent,
  ],
  template: `
    @if (project(); as p) {
      <!-- Sticky ProjectContextBar (Section 17 Reusable Component) -->
      <div
        class="bz-visual-hero mb-4"
        style="padding: 22px 24px; border: 1px solid rgba(255, 255, 255, 0.14);"
        [style.backgroundImage]="'url(' + (p.coverImageUrl || '/projects/hillside_residence.jpg') + ')'"
      >
        <div class="flex-between" style="align-items: flex-start; gap: 18px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 260px;">
            <div class="flex-row mb-2" style="gap: 8px; flex-wrap: wrap;">
              <a
                [routerLink]="backRoute()"
                class="bz-btn bz-btn-sm"
                style="border-radius: 999px; padding: 4px 12px; background: rgba(255, 255, 255, 0.14); color: #FFFFFF; border-color: rgba(255, 255, 255, 0.28); backdrop-filter: blur(10px);"
              >
                &larr; Back
              </a>
              <span class="bz-badge bz-badge--info">{{ p.originType === 'ContractorOriginated' ? 'Private / Contractor Originated' : 'Owner Project' }}</span>
              <app-status-badge [status]="p.status" />
            </div>
            <h1 style="margin: 6px 0 0; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.2;">{{ p.title }}</h1>
            <div class="text-xs bz-hero-sub mt-2" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; font-size: 13px;">
              <span style="display: inline-flex; align-items: center; gap: 5px;">
                <app-bz-icon name="building" [size]="14" /> {{ p.district }} &middot; {{ p.privateSiteAddress }}
              </span>
              <span style="opacity: 0.45;">&bull;</span>
              <span style="display: inline-flex; align-items: center; gap: 5px;">
                <app-bz-icon name="user" [size]="14" /> Owner: <strong style="color: #FFFFFF;">{{ p.ownerName || 'Unlinked Private Build' }}</strong>
              </span>
            </div>
          </div>

          <div style="display: flex; gap: 12px; align-items: stretch; flex-wrap: wrap;">
            <!-- Top Project Chat Quick Button -->
            <button
              type="button"
              class="bz-btn"
              (click)="openChat()"
              style="padding: 12px 16px; border-radius: 14px; background: rgba(15, 23, 42, 0.78); border: 1px solid rgba(255, 255, 255, 0.22); backdrop-filter: blur(14px); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; cursor: pointer; color: #FFFFFF; min-width: 170px;"
            >
              <div style="display: flex; align-items: center; justify-content: space-between; width: 100%; gap: 10px;">
                <span style="font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; color: #FDBA74; display: flex; align-items: center; gap: 5px;">
                  <app-bz-icon name="chat" [size]="13" /> PROJECT CHAT
                </span>
                <span style="background: #FF6600; color: #FFFFFF; font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 999px;">
                  {{ projectChatMessages().length }}
                </span>
              </div>
              <div style="font-size: 13.5px; font-weight: 700; margin-top: 5px; display: flex; align-items: center; gap: 6px;">
                Open Channels &rarr;
              </div>
              <div class="text-xs" style="color: rgba(226, 232, 240, 0.82); font-size: 11px; margin-top: 3px;">
                {{ isPm() ? 'Owner & Team channels' : 'Internal site channel' }}
              </div>
            </button>

            <!-- Approved Contract Value / Scoped Staff Access -->
            <div
              style="min-width: 255px; padding: 14px 18px; border-radius: 14px; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(255, 255, 255, 0.18); backdrop-filter: blur(14px); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);"
            >
              @if (isPm()) {
                <div style="font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; color: rgba(203, 213, 225, 0.9);">APPROVED CONTRACT VALUE</div>
                <div class="bz-money font-bold mt-1" style="font-size: 24px; color: #FDBA74; line-height: 1.15;">
                  {{ formatCompact(p.approvedContractLkr ?? p.originalContractLkr) }}
                </div>
                <div class="text-xs mt-2" style="color: rgba(226, 232, 240, 0.88); display: flex; align-items: center; gap: 6px;">
                  <app-bz-icon name="clipboard" [size]="13" /> Target Handover: <strong style="color: #FFFFFF;">{{ formatDt(p.targetCompletionDate) }}</strong>
                </div>
              } @else {
                <div style="font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; color: rgba(203, 213, 225, 0.9);">SCOPED STAFF ACCESS</div>
                <div class="text-sm font-bold mt-1" style="color: #FFFFFF;">{{ staffScopeLabel() }}</div>
                <div class="text-xs mt-1" style="color: rgba(226, 232, 240, 0.85);">Contract financials &amp; Owner-PM chat restricted to PM</div>
              }
            </div>
          </div>
        </div>

        <div
          style="margin-top: 18px; background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(255, 255, 255, 0.16); backdrop-filter: blur(14px); padding: 13px 16px; border-radius: 12px; box-shadow: 0 6px 20px rgba(0, 0, 0, 0.22);"
        >
          <app-dual-progress-bar [reported]="p.reportedProgressPercent" [accepted]="p.acceptedProgressPercent" [dark]="true" [sideBySide]="true" />
        </div>
      </div>

      @if (!p.ownerLinked) {
        <div class="bz-card">
          <div class="bz-banner bz-banner--warning mb-3">
            <app-bz-icon name="lock" [size]="20" />
            <div>
              <strong>Owner Mobile App Link Required</strong> — Offline projects cannot be managed directly inside this portal.
            </div>
          </div>
          <p class="text-sm text-muted mb-3">
            Before opening project execution tabs, budgets, site progress, or client records, invite the Project Owner to link and confirm this project via the <strong>BuildZync Owner Mobile App</strong>.
          </p>
          <a routerLink="/contractor/projects" class="bz-btn bz-btn-primary">
            Go to Projects Portfolio &amp; Invite Owner &rarr;
          </a>
        </div>
      } @else {
        <!-- Context Workspace Tabs (Role-Filtered!) -->
        <div class="bz-tabs">
          @for (t of visibleTabs(); track t.key) {
            <button type="button" class="bz-tab" [class.is-active]="activeTab() === t.key" (click)="activeTab.set(t.key)">
              <app-bz-icon [name]="t.icon" [size]="15" /> {{ t.label }}
            </button>
          }
        </div>

        @switch (activeTab()) {
          @case ('planning') {
            <app-wbs-planning-tab [projectId]="p.id" />
          }
          @case ('siteops') {
            <app-site-ops-workforce-tab [projectId]="p.id" />
          }
          @case ('materials') {
            <app-materials-purchasing-tab [projectId]="p.id" />
          }
          @case ('finance') {
            @if (isPm()) {
              <app-finance-claims-tab [projectId]="p.id" />
            }
          }
          @case ('documents') {
            <app-documents-drawings-tab [projectId]="p.id" />
          }
          @case ('variations') {
            @if (isPm()) {
              <app-variations-decisions-tab [projectId]="p.id" />
            }
          }
          @case ('quality') {
            <app-quality-issues-handover-chat-tab [projectId]="p.id" />
          }
        }
      }

      <!-- Slide-Over Project Chat Drawer -->
      @if (showChatDrawer()) {
        <!-- Modal Backdrop -->
        <div
          style="position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(4px); z-index: 9998;"
          (click)="closeChat()"
        ></div>

        <!-- Right Side Drawer -->
        <div
          style="position: fixed; top: 0; right: 0; bottom: 0; width: 460px; max-width: 92vw; background: #FFFFFF; z-index: 9999; box-shadow: -8px 0 32px rgba(0, 0, 0, 0.24); display: flex; flex-direction: column;"
        >
          <!-- Drawer Header -->
          <div style="padding: 16px 20px; background: #0F172A; color: #FFFFFF; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1);">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="background: rgba(255, 102, 0, 0.2); border: 1px solid rgba(255, 102, 0, 0.4); border-radius: 8px; padding: 6px; display: flex; color: #FF8833;">
                <app-bz-icon name="chat" [size]="18" />
              </div>
              <div>
                <div style="font-size: 15px; font-weight: 800; letter-spacing: -0.01em;">Project Communication</div>
                <div style="font-size: 11.5px; color: #94A3B8;">{{ p.title }}</div>
              </div>
            </div>
            <button
              type="button"
              (click)="closeChat()"
              style="background: transparent; border: none; color: #94A3B8; cursor: pointer; padding: 6px; border-radius: 6px; display: flex; align-items: center;"
              title="Close Chat"
            >
              <app-bz-icon name="x" [size]="20" />
            </button>
          </div>

          <!-- Channel Switcher -->
          <div style="padding: 10px 16px; background: #F8FAFC; border-bottom: 1px solid #E2E8F0; display: flex; gap: 8px;">
            @if (isPm()) {
              <button
                type="button"
                class="bz-tab"
                style="flex: 1; padding: 8px 12px; font-size: 12px; justify-content: center; margin: 0;"
                [class.is-active]="drawerChannel() === 'OwnerContractor'"
                (click)="drawerChannel.set('OwnerContractor')"
              >
                Owner &ndash; Contractor
              </button>
            }
            <button
              type="button"
              class="bz-tab"
              style="flex: 1; padding: 8px 12px; font-size: 12px; justify-content: center; margin: 0;"
              [class.is-active]="drawerChannel() === 'InternalTeam'"
              (click)="drawerChannel.set('InternalTeam')"
            >
              Internal Site Team
            </button>
          </div>

          <!-- Channel Info Bar -->
          <div style="padding: 7px 16px; background: #F1F5F9; border-bottom: 1px solid #E2E8F0; font-size: 11px; color: #64748B; display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;">
            @if (drawerChannel() === 'OwnerContractor') {
              <span>Direct messages with Project Owner ({{ p.ownerName || 'Client' }}).</span>
            } @else {
              <span>Site Supervisor, Engineer &amp; Contractor internal channel (Owner excluded).</span>
            }
            <div style="display: flex; align-items: center; gap: 4px; flex-wrap: wrap;">
              <span style="font-size: 10px; font-weight: 700; color: #475569; margin-right: 2px;">Read in:</span>
              @for (lang of drawerReadLangs; track lang) {
                <button
                  type="button"
                  (click)="drawerReadLang.set(lang)"
                  style="border-radius: 999px; font-size: 10px; font-weight: 700; padding: 2px 7px; cursor: pointer;"
                  [style.background]="drawerReadLang() === lang ? '#4338CA' : '#FFFFFF'"
                  [style.color]="drawerReadLang() === lang ? '#FFFFFF' : '#312E81'"
                  [style.border]="'1px solid ' + (drawerReadLang() === lang ? '#4338CA' : '#CBD5E1')"
                >
                  {{ lang }}
                </button>
              }
            </div>
          </div>

          <!-- Message History -->
          <div style="flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #F8FAFC;">
            @for (m of filteredChatMessages(); track m.id) {
              <div
                class="bz-card-compact"
                [style.background]="m.senderRole === 'ProjectOwner' ? '#EFF6FF' : (m.senderRole === 'SiteSupervisor' ? '#FEF3C7' : '#FFFFFF')"
                style="border-radius: 10px; border: 1px solid #E2E8F0; padding: 12px 14px; box-shadow: 0 1px 3px rgba(0,0,0,0.04);"
              >
                <div class="flex-between mb-1" style="font-size: 11.5px;">
                  <div style="display: flex; align-items: center; gap: 6px;">
                    <strong style="color: #0F172A;">{{ m.senderName }}</strong>
                    <span class="bz-badge" style="font-size: 9.5px; padding: 1px 5px;">{{ m.senderRole }}</span>
                  </div>
                  <span class="text-muted" style="font-size: 10.5px;">{{ formatDtTime(m.timestamp) }}</span>
                </div>
                <div style="font-size: 13px; color: #334155; line-height: 1.45; word-break: break-word;">{{ m.text }}</div>
                @if (drawerReadLang() !== 'Original') {
                  <div style="margin-top: 6px; padding: 5px 8px; border-radius: 6px; background: #EEF2FF; color: #3730A3; font-size: 11.5px; border-left: 2px solid #4338CA;">
                    {{ translateDrawerMsg(m.text) }}
                  </div>
                }
              </div>
            } @empty {
              <div style="text-align: center; color: #94A3B8; padding: 50px 16px; font-size: 13px;">
                <div style="font-size: 28px; margin-bottom: 8px;">💬</div>
                No messages in the <strong>{{ drawerChannel() === 'OwnerContractor' ? 'Owner Channel' : 'Internal Team Channel' }}</strong> yet.<br />
                Type a message below to start the conversation.
              </div>
            }
          </div>

          <!-- Input Box -->
          <div style="padding: 14px 16px; background: #FFFFFF; border-top: 1px solid #E2E8F0;">
            @if (drawerError()) {
              <div class="bz-banner bz-banner--danger text-xs mb-2">{{ drawerError() }}</div>
            }
            <textarea
              class="bz-input w-full mb-2"
              rows="2"
              style="font-size: 13px; resize: none; min-height: 54px; line-height: 1.4;"
              [(ngModel)]="drawerChatText"
              (keydown.enter)="$event.preventDefault(); sendDrawerChat()"
              [placeholder]="drawerChannel() === 'OwnerContractor' ? 'Message project owner (or type Tamil/Sinhala & click Formalize EN)...' : 'Message internal site team...'"
            ></textarea>
            <div style="display: flex; gap: 8px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
              <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                <button
                  type="button"
                  class="bz-btn bz-btn-secondary bz-btn-sm"
                  style="font-size: 11px; padding: 6px 10px;"
                  [style.background]="drawerVoiceRecording() ? '#DC2626' : '#EEF2FF'"
                  [style.color]="drawerVoiceRecording() ? '#FFFFFF' : '#4338CA'"
                  [style.borderColor]="drawerVoiceRecording() ? '#DC2626' : '#C7D2FE'"
                  (click)="toggleDrawerVoice()"
                >
                  <app-bz-icon name="mic" [size]="12" /> {{ drawerVoiceRecording() ? 'Stop & Capture' : 'Voice' }}
                </button>
                <button
                  type="button"
                  class="bz-btn bz-btn-secondary bz-btn-sm"
                  style="background: #EEF2FF; color: #4338CA; border-color: #C7D2FE; font-size: 11px; padding: 6px 10px;"
                  (click)="formalizeDrawerDraft()"
                >
                  <app-bz-icon name="spark" [size]="12" /> {{ drawerChannel() === 'OwnerContractor' ? 'Formalize EN' : 'Translate EN' }}
                </button>
              </div>
              <button
                type="button"
                class="bz-btn bz-btn-primary"
                style="padding: 8px 18px; font-weight: 700; font-size: 13px;"
                (click)="sendDrawerChat()"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      }
    }
  `,
})
export class ProjectWorkspaceComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(BuildZyncStoreService);
  readonly gov = inject(MockCommercialGovernanceService);
  readonly execAi = inject(ExecutionAiService);
  readonly formatCompact = formatLkrCompact;
  readonly formatDt = formatDateShort;
  readonly formatDtTime = formatDateTime;

  readonly projectId = signal('');
  readonly activeTab = signal<WorkspaceTabKey>('planning');

  // Slide-over Project Chat Drawer
  readonly showChatDrawer = signal(false);
  readonly drawerChannel = signal<'OwnerContractor' | 'InternalTeam'>('OwnerContractor');
  readonly drawerReadLangs: ChatReadLang[] = ['Original', 'EN', 'தமிழ்', 'සිංහල'];
  readonly drawerReadLang = signal<ChatReadLang>('Original');
  readonly drawerVoiceRecording = signal(false);
  drawerChatText = '';
  readonly drawerError = signal('');

  readonly isPm = computed(() => this.store.currentRole() === 'ContractorPM');
  readonly project = computed(() =>
    this.store.state().projects.find((p) => p.id === this.projectId()),
  );
  readonly projectAssignments = computed(() =>
    this.store
      .state()
      .staffAssignments.filter((a) => a.projectId === this.projectId() && a.status === 'Active'),
  );
  readonly staffScopeLabel = computed(() => {
    const uid = this.store.currentUserId();
    return (
      this.projectAssignments().find((a) => a.userId === uid)?.packageScope ?? 'Assigned Execution Scope'
    );
  });

  readonly backRoute = computed(() => {
    const r = this.store.currentRole();
    if (r === 'SiteEngineer') return '/engineer/projects';
    if (r === 'SiteSupervisor') return '/supervisor/sites';
    return '/contractor/projects';
  });

  readonly projectChatMessages = computed(() =>
    this.store.state().chatMessages.filter((c) => c.projectId === this.projectId()),
  );

  readonly filteredChatMessages = computed(() =>
    this.projectChatMessages().filter((c) => c.channel === this.drawerChannel()),
  );

  readonly visibleTabs = computed(() => {
    const base: { key: WorkspaceTabKey; label: string; icon: string }[] = [
      { key: 'planning', label: 'WBS & Milestones', icon: 'chart' },
      { key: 'siteops', label: 'Workforce & Reports', icon: 'hardhat' },
      { key: 'materials', label: 'Materials & Receipts', icon: 'truck' },
    ];
    if (this.isPm()) {
      base.push({ key: 'finance', label: 'Finance & Claims', icon: 'wallet' });
    }
    base.push({ key: 'documents', label: 'Drawings & Docs', icon: 'file' });
    if (this.isPm()) {
      base.push({ key: 'variations', label: 'Scope Variations', icon: 'audit' });
    }
    base.push({ key: 'quality', label: 'Digital Handover', icon: 'shield' });
    return base;
  });

  openChat(channel?: 'OwnerContractor' | 'InternalTeam'): void {
    if (channel) {
      this.drawerChannel.set(channel);
    } else if (!this.isPm()) {
      this.drawerChannel.set('InternalTeam');
    }
    this.showChatDrawer.set(true);
  }

  closeChat(): void {
    this.showChatDrawer.set(false);
    this.drawerError.set('');
  }

  translateDrawerMsg(text: string): string {
    const lang = this.drawerReadLang();
    if (lang === 'Original') return text;
    return this.execAi.translateAndFormalizeMessage(text, lang, 'Translate').translatedText;
  }

  toggleDrawerVoice(): void {
    const next = !this.drawerVoiceRecording();
    this.drawerVoiceRecording.set(next);
    if (!next) {
      const currentRead = this.drawerReadLang();
      const lang: TrilingualLang = currentRead === 'Original' ? 'EN' : currentRead;
      const parsed = this.execAi.parseTrilingualDailyVoice(lang, this.drawerChatText);
      const raw = parsed.englishExecutiveSummary;
      this.drawerChatText =
        this.drawerChannel() === 'OwnerContractor'
          ? this.execAi.translateAndFormalizeMessage(raw, 'EN', 'FormalizeForOwner').translatedText
          : raw;
    }
  }

  formalizeDrawerDraft(): void {
    if (!this.drawerChatText.trim()) return;
    const mode = this.drawerChannel() === 'OwnerContractor' ? 'FormalizeForOwner' : 'Translate';
    this.drawerChatText = this.execAi.translateAndFormalizeMessage(this.drawerChatText, 'EN', mode).translatedText;
  }

  sendDrawerChat(): void {
    this.drawerError.set('');
    const text = this.drawerChatText.trim();
    if (!text) return;
    const res = this.gov.sendProjectChat(this.projectId(), this.drawerChannel(), text);
    if (res.ok) {
      this.drawerChatText = '';
    } else {
      this.drawerError.set(res.error || 'Failed to send message.');
    }
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((pm) => {
      this.projectId.set(pm.get('projectId') ?? '');
    });
    this.route.queryParamMap.subscribe((qm) => {
      const t = qm.get('tab') as WorkspaceTabKey | null;
      if (t) this.activeTab.set(t);
    });
    if (!this.isPm()) {
      this.drawerChannel.set('InternalTeam');
    }
  }
}

