import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { LocaleCode, AppNotification } from '../../data/models';
import { formatDateTime, formatLkr } from '../../core/formatters';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-contractor-notifications',
  standalone: true,
  imports: [BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Notifications Center</h1>
        <p class="bz-page-sub">Operational alerts, client milestone updates & platform announcements.</p>
      </div>
      <button type="button" class="bz-btn bz-btn-secondary" (click)="store.markAllNotificationsRead()">
        <app-bz-icon name="check" [size]="16" /> Mark All Read
      </button>
    </div>

    <div style="display: grid; gap: 10px;">
      @for (n of store.visibleNotifications(); track n.id) {
        <div
          class="bz-card-compact flex-between"
          [style.borderLeft]="n.isRead ? '1px solid var(--bz-border)' : '4px solid var(--bz-orange)'"
        >
          <div style="flex: 1;">
            <div class="flex-row mb-2">
              <app-status-badge [status]="n.isRead ? 'Sent' : 'Pending'" [label]="n.category" />
              <span class="text-xs text-muted">{{ formatDt(n.timestamp) }}</span>
            </div>
            <div class="font-bold">{{ n.title }}</div>
            <div class="text-sm text-muted">{{ n.message }}</div>
          </div>
          <button type="button" class="bz-btn bz-btn-navy bz-btn-sm" (click)="open(n)">Open</button>
        </div>
      }
    </div>
  `,
})
export class ContractorNotificationsComponent {
  readonly store = inject(BuildZyncStoreService);
  private readonly router = inject(Router);
  readonly formatDt = formatDateTime;

  open(n: AppNotification): void {
    this.store.markNotificationRead(n.id);
    const dest = this.store.resolveNotificationRoute(n);
    void this.router.navigateByUrl(dest);
  }
}

@Component({
  selector: 'app-contractor-settings',
  standalone: true,
  imports: [FormsModule, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-page-head">
      <div>
        <h1 class="bz-page-title">Account Settings, Language & Policies</h1>
        <p class="bz-page-sub">
          Configure workspace language (EN / தமிழ் / සිංහල), security settings, and review platform terms.
        </p>
      </div>
    </div>

    <div class="bz-grid bz-grid-2">
      <div class="bz-card">
        <h2 class="bz-card-title mb-3">Account & Localization Preferences</h2>
        @if (store.currentUser(); as u) {
          <div class="bz-card-compact mb-3" style="background: var(--bz-surface-muted);">
            <div class="flex-between">
              <div>
                <strong>{{ u.fullName }}</strong>
                <div class="text-xs text-muted">{{ u.email }} · {{ u.titleLabel }}</div>
              </div>
              <app-status-badge [status]="u.accountState" />
            </div>
          </div>

          <div class="bz-field">
            <label class="bz-label">Preferred UI Language (Synced w/ Owner App)</label>
            <select class="bz-select" [ngModel]="u.preferredLocale" (ngModelChange)="changeLocale($event)">
              <option value="en">English (International)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="si">සිංහල (Sinhala)</option>
            </select>
          </div>

          <div class="bz-banner bz-banner--success">
            <app-bz-icon name="lock" [size]="18" />
            <div class="text-xs">
              Active Token Version: <strong>v{{ u.tokenVersion }}</strong> · Session Security Protected
            </div>
          </div>
        }
      </div>

      <div class="bz-card">
        <h2 class="bz-card-title mb-3">Platform Policies & Terms</h2>
        @for (pol of store.state().policies; track pol.id) {
          <div class="bz-card-compact mb-2">
            <div class="flex-between">
              <strong>{{ pol.title }}</strong>
              <span class="bz-badge bz-badge--info">{{ pol.version }}</span>
            </div>
            <div class="text-xs text-muted mt-2">{{ pol.docType }} · Effective {{ pol.publishedAt }}</div>
            <p class="text-xs mt-2">{{ pol.content }}</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class ContractorSettingsComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly saving = signal(false);

  changeLocale(locale: LocaleCode): void {
    const uid = this.store.currentUserId();
    this.store.mutate((d) => {
      d.users = d.users.map((u) => (u.id === uid ? { ...u, preferredLocale: locale } : u));
      return d;
    });
    this.store.showToast('success', 'Language Updated', `Preference saved as ${locale.toUpperCase()}.`);
  }
}

