import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-registrations-trend-chart',
  standalone: true,
  template: `
    <div style="width: 100%; overflow-x: auto;">
      <svg viewBox="0 0 640 210" style="width: 100%; height: auto; min-width: 420px; display: block;">
        <line x1="42" y1="20" x2="42" y2="170" stroke="#CBD5E1" stroke-width="1" />
        <line x1="42" y1="170" x2="620" y2="170" stroke="#CBD5E1" stroke-width="1" />
        <line x1="42" y1="95" x2="620" y2="95" stroke="#E2E8F0" stroke-dasharray="4 4" />
        <line x1="42" y1="25" x2="620" y2="25" stroke="#E2E8F0" stroke-dasharray="4 4" />

        <path [attr.d]="areaPath()" fill="rgba(255, 122, 0, 0.14)" />
        <path [attr.d]="linePath()" fill="none" stroke="#FF7A00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />

        @for (pt of points(); track pt.label) {
          <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="4.5" fill="#1F2937" stroke="#FF7A00" stroke-width="2" />
          <text [attr.x]="pt.x" y="190" text-anchor="middle" font-size="11" fill="#64748B">{{ pt.label }}</text>
          <text [attr.x]="pt.x" [attr.y]="pt.y - 10" text-anchor="middle" font-size="11" font-weight="700" fill="#1F2937">{{ pt.value }}</text>
        }
      </svg>
    </div>
  `,
})
export class RegistrationsTrendChartComponent {
  readonly series = input<{ label: string; value: number }[]>([
    { label: 'Jun', value: 4 },
    { label: 'Jul', value: 7 },
    { label: 'Aug', value: 11 },
    { label: 'Sep', value: 14 },
    { label: 'Oct', value: 18 },
    { label: 'Nov', value: 23 },
  ]);

  readonly points = computed(() => {
    const data = this.series();
    const max = Math.max(...data.map((d) => d.value), 10);
    const stepX = data.length > 1 ? 520 / (data.length - 1) : 200;
    return data.map((d, i) => {
      const x = 65 + i * stepX;
      const y = 165 - (d.value / max) * 125;
      return { ...d, x: Math.round(x), y: Math.round(y) };
    });
  });

  readonly linePath = computed(() => {
    const pts = this.points();
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  });

  readonly areaPath = computed(() => {
    const pts = this.points();
    if (!pts.length) return '';
    return `${this.linePath()} L ${pts[pts.length - 1].x} 170 L ${pts[0].x} 170 Z`;
  });
}

@Component({
  selector: 'app-user-distribution-donut',
  standalone: true,
  template: `
    <div class="flex-row" style="gap: 20px; align-items: center; flex-wrap: wrap;">
      <svg width="160" height="160" viewBox="0 0 160 160" style="flex-shrink: 0;">
        <circle cx="80" cy="80" r="56" fill="none" stroke="#E2E8F0" stroke-width="20" />
        @for (seg of segments(); track seg.label) {
          <circle
            cx="80"
            cy="80"
            r="56"
            fill="none"
            [attr.stroke]="seg.color"
            stroke-width="20"
            [attr.stroke-dasharray]="seg.dash"
            [attr.stroke-dashoffset]="seg.offset"
            transform="rotate(-90 80 80)"
          />
        }
        <text x="80" y="76" text-anchor="middle" font-size="22" font-weight="800" fill="#1F2937">{{ totalCount() }}</text>
        <text x="80" y="95" text-anchor="middle" font-size="10.5" fill="#64748B">Accounts</text>
      </svg>
      <div style="display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 180px;">
        @for (seg of segments(); track seg.label) {
          <div class="flex-between" style="font-size: 12.5px;">
            <span class="flex-row" style="gap: 7px;">
              <span [style.background]="seg.color" style="width: 10px; height: 10px; border-radius: 3px; display: inline-block;"></span>
              <span>{{ seg.label }}</span>
            </span>
            <strong class="tabular-nums">{{ seg.count }} ({{ seg.pct }}%)</strong>
          </div>
        }
      </div>
    </div>
  `,
})
export class UserDistributionDonutComponent {
  readonly items = input.required<{ label: string; count: number; color: string }[]>();

  readonly totalCount = computed(() => this.items().reduce((s, i) => s + i.count, 0) || 1);

  readonly segments = computed(() => {
    const circ = 2 * Math.PI * 56;
    const total = this.totalCount();
    let acc = 0;
    return this.items().map((item) => {
      const pct = Math.round((item.count / total) * 100);
      const len = (item.count / total) * circ;
      const offset = -acc;
      acc += len;
      return {
        ...item,
        pct,
        dash: `${len.toFixed(1)} ${circ.toFixed(1)}`,
        offset: offset.toFixed(1),
      };
    });
  });
}

@Component({
  selector: 'app-dual-progress-bar',
  standalone: true,
  template: `
    <div
      [style.display]="sideBySide() ? 'grid' : 'flex'"
      [style.gridTemplateColumns]="sideBySide() ? 'repeat(auto-fit, minmax(230px, 1fr))' : null"
      [style.flexDirection]="sideBySide() ? null : 'column'"
      [style.gap]="sideBySide() ? '18px' : '10px'"
    >
      <div>
        <div class="flex-between text-xs mb-1" style="margin-bottom: 6px;">
          <span style="display: inline-flex; align-items: center; gap: 6px; font-weight: 600;" [style.color]="dark() ? '#F1F5F9' : 'var(--bz-navy)'">
            <span style="width: 7px; height: 7px; border-radius: 50%; background: #FF7A00; display: inline-block;"></span>
            Contractor Reported Progress
          </span>
          <strong class="tabular-nums" [style.color]="dark() ? '#FB923C' : 'var(--bz-orange-hover)'">{{ reported() }}%</strong>
        </div>
        <div
          style="height: 8px; border-radius: 99px; overflow: hidden;"
          [style.background]="dark() ? 'rgba(255, 255, 255, 0.14)' : '#EEF2F6'"
          [style.border]="dark() ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(203, 213, 225, 0.55)'"
        >
          <div
            [style.width.%]="reported()"
            [style.boxShadow]="dark() ? '0 0 10px rgba(255, 122, 0, 0.4)' : null"
            style="height: 100%; background: linear-gradient(90deg, #FF7A00 0%, #FFA34D 100%); border-radius: 99px; transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1);"
          ></div>
        </div>
      </div>
      <div>
        <div class="flex-between text-xs mb-1" style="margin-bottom: 6px;">
          <span style="display: inline-flex; align-items: center; gap: 6px; font-weight: 600;" [style.color]="dark() ? '#F1F5F9' : 'var(--bz-navy)'">
            <span style="width: 7px; height: 7px; border-radius: 50%; background: #10B981; display: inline-block;"></span>
            Owner Accepted Progress
          </span>
          <strong class="tabular-nums" [style.color]="dark() ? '#34D399' : 'var(--bz-success)'">{{ accepted() }}%</strong>
        </div>
        <div
          style="height: 8px; border-radius: 99px; overflow: hidden;"
          [style.background]="dark() ? 'rgba(255, 255, 255, 0.14)' : '#EEF2F6'"
          [style.border]="dark() ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid rgba(203, 213, 225, 0.55)'"
        >
          <div
            [style.width.%]="accepted()"
            [style.boxShadow]="dark() ? '0 0 10px rgba(16, 185, 129, 0.4)' : null"
            style="height: 100%; background: linear-gradient(90deg, #059669 0%, #34D399 100%); border-radius: 99px; transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1);"
          ></div>
        </div>
      </div>
    </div>
  `,
})
export class DualProgressBarComponent {
  readonly reported = input<number>(0);
  readonly accepted = input<number>(0);
  readonly dark = input<boolean>(false);
  readonly sideBySide = input<boolean>(false);
}

