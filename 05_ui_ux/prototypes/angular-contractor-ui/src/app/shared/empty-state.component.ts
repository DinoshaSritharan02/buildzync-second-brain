import { Component, input, output } from '@angular/core';
import { BzIconComponent } from './bz-icon.component';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [BzIconComponent],
  template: `
    <div class="bz-card" style="text-align: center; padding: 36px 20px;">
      <div
        style="width: 52px; height: 52px; margin: 0 auto 12px; border-radius: 50%; background: var(--bz-navy-soft); color: var(--bz-navy); display: flex; align-items: center; justify-content: center;"
      >
        <app-bz-icon [name]="icon()" [size]="24" />
      </div>
      <h3 style="margin: 0 0 6px; font-size: 16px; color: var(--bz-navy);">{{ title() }}</h3>
      <p class="text-sm text-muted" style="max-width: 440px; margin: 0 auto 16px;">{{ description() }}</p>
      @if (actionLabel()) {
        <button type="button" class="bz-btn bz-btn-primary" (click)="action.emit()">
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input<string>('clipboard');
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly actionLabel = input<string>('');
  readonly action = output<void>();
}

