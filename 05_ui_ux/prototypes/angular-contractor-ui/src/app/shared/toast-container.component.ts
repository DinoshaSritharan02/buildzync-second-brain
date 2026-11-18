import { Component, inject } from '@angular/core';
import { BuildZyncStoreService } from '../data/buildzync-store.service';
import { BzIconComponent } from './bz-icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [BzIconComponent],
  template: `
    <div class="bz-toast-stack" aria-live="polite">
      @for (toast of store.toasts(); track toast.id) {
        <div [class]="'bz-toast bz-toast--' + toast.tone">
          <div style="flex: 1;">
            <div style="font-weight: 700; font-size: 13px;">{{ toast.title }}</div>
            <div style="font-size: 12px; opacity: 0.92; margin-top: 2px;">{{ toast.message }}</div>
          </div>
          <button
            type="button"
            class="bz-btn bz-btn-ghost bz-btn-sm"
            aria-label="Dismiss notification"
            (click)="store.dismissToast(toast.id)"
          >
            <app-bz-icon name="x" [size]="15" />
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .bz-toast-stack {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 2000;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: min(390px, calc(100vw - 24px));
      }
      .bz-toast {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 10px;
        box-shadow: var(--bz-shadow-lg);
        border: 1px solid var(--bz-border);
        background: #fff;
        color: var(--bz-navy);
      }
      .bz-toast--success { border-left: 4px solid var(--bz-success); }
      .bz-toast--warning { border-left: 4px solid var(--bz-warning); }
      .bz-toast--danger  { border-left: 4px solid var(--bz-danger); }
      .bz-toast--info    { border-left: 4px solid var(--bz-blue); }
    `,
  ],
})
export class ToastContainerComponent {
  readonly store = inject(BuildZyncStoreService);
}

