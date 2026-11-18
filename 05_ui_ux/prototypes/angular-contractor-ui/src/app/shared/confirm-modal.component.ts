import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BzIconComponent } from './bz-icon.component';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [FormsModule, BzIconComponent],
  template: `
    <div class="bz-overlay bz-overlay--center" role="dialog" aria-modal="true" (click)="cancel.emit()">
      <div class="bz-modal" (click)="$event.stopPropagation()">
        <div class="bz-modal-head">
          <div class="flex-row">
            <app-bz-icon [name]="tone() === 'danger' ? 'alert' : 'shield'" [size]="18" />
            <strong>{{ title() }}</strong>
          </div>
          <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="cancel.emit()">
            <app-bz-icon name="x" [size]="18" />
          </button>
        </div>
        <div class="bz-modal-body">
          @if (bannerText()) {
            <div [class]="'bz-banner mb-3 bz-banner--' + tone()">
              <app-bz-icon [name]="tone() === 'danger' ? 'alert' : 'shield'" [size]="18" />
              <div>{{ bannerText() }}</div>
            </div>
          }
          <p class="text-sm" style="margin-top: 0;">{{ message() }}</p>
          @if (requireReason()) {
            <div class="bz-field">
              <label class="bz-label">{{ reasonLabel() }} <span class="req">*</span></label>
              <textarea
                class="bz-textarea"
                [(ngModel)]="reasonValue"
                [placeholder]="reasonPlaceholder()"
              ></textarea>
              @if (errorMsg()) {
                <span class="bz-error-text">{{ errorMsg() }}</span>
              }
            </div>
          }
        </div>
        <div class="bz-modal-foot">
          <button type="button" class="bz-btn bz-btn-secondary" (click)="cancel.emit()">Cancel</button>
          <button
            type="button"
            [class]="tone() === 'danger' ? 'bz-btn bz-btn-danger' : 'bz-btn bz-btn-primary'"
            (click)="handleConfirm()"
          >
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmModalComponent {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input<string>('Confirm');
  readonly tone = input<'warning' | 'danger' | 'info' | 'success'>('warning');
  readonly bannerText = input<string>('');
  readonly requireReason = input<boolean>(false);
  readonly reasonLabel = input<string>('Mandatory Governance / Audit Reason');
  readonly reasonPlaceholder = input<string>('Enter concise explanation for immutable audit log...');
  readonly minReasonLength = input<number>(5);

  readonly confirm = output<string>();
  readonly cancel = output<void>();

  reasonValue = '';
  readonly errorMsg = signal<string>('');

  handleConfirm(): void {
    if (this.requireReason() && this.reasonValue.trim().length < this.minReasonLength()) {
      this.errorMsg.set(`Enter at least ${this.minReasonLength()} characters for the mandatory audit reason.`);
      return;
    }
    this.errorMsg.set('');
    this.confirm.emit(this.reasonValue.trim());
  }
}

