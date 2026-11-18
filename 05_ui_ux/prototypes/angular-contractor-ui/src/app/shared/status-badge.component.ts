import { Component, computed, input } from '@angular/core';
import { getBadgeTone } from '../core/formatters';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span [class]="badgeClass()" [attr.title]="label() || status()">
      <span class="bz-badge-dot"></span>
      <span>{{ label() || status() }}</span>
    </span>
  `,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly label = input<string>('');
  readonly badgeClass = computed(() => `bz-badge bz-badge--${getBadgeTone(this.status())}`);
}

