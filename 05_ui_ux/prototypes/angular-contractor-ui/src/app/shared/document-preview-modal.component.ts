import { Component, input, output, signal } from '@angular/core';
import { BzIconComponent } from './bz-icon.component';

@Component({
  selector: 'app-document-preview-modal',
  standalone: true,
  imports: [BzIconComponent],
  template: `
    <div class="bz-overlay bz-overlay--center" role="dialog" aria-modal="true" (click)="close.emit()">
      <div class="bz-modal bz-modal-lg" (click)="$event.stopPropagation()">
        <div class="bz-modal-head">
          <div class="flex-row">
            <app-bz-icon name="file" [size]="18" />
            <div>
              <strong>{{ title() }}</strong>
              @if (subtitle()) {
                <div class="text-xs" style="opacity: 0.78;">{{ subtitle() }}</div>
              }
            </div>
          </div>
          <div class="flex-row">
            <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="toggleZoom()">
              {{ zoomed() ? '100% Fit' : 'Zoom 135%' }}
            </button>
            <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="triggerDownload()">
              <app-bz-icon name="download" [size]="15" /> Download Copy
            </button>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="close.emit()">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
        </div>
        <div class="bz-modal-body" style="background: #F1F5F9;">
          @if (disclaimer()) {
            <div class="bz-banner bz-banner--warning mb-3">
              <app-bz-icon name="shield" [size]="18" />
              <div class="text-xs">{{ disclaimer() }}</div>
            </div>
          }
          <div
            style="background: #fff; border: 1px solid var(--bz-border); border-radius: 10px; padding: 16px; overflow: auto; max-height: 58vh; text-align: center;"
          >
            @if (previewImageUrl()) {
              <img
                [src]="previewImageUrl()"
                [alt]="title()"
                [style.transform]="zoomed() ? 'scale(1.35)' : 'scale(1)'"
                style="max-width: 100%; border-radius: 6px; transform-origin: top center; transition: transform 0.2s ease;"
              />
            } @else {
              <div style="padding: 36px 20px; border: 2px dashed var(--bz-border-strong); border-radius: 8px; text-align: left;">
                <div class="flex-between mb-3">
                  <span class="bz-badge bz-badge--info">Pre-signed Prototype Document Stream (TTL 300s)</span>
                  <span class="text-xs text-muted">{{ fileName() }}</span>
                </div>
                <h4 style="margin: 0 0 8px; color: var(--bz-navy);">{{ title() }}</h4>
                <p class="text-sm text-muted">
                  Simulated PDF / Engineering Drawing document sheet generated in-browser for prototype verification.
                  No external statutory certification, third-party escrow, or title guarantee is implied.
                </p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DocumentPreviewModalComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly fileName = input<string>('buildzync-document.pdf');
  readonly previewImageUrl = input<string>('');
  readonly disclaimer = input<string>(
    'BuildZync Business Verification & Document Preview confirms uploaded documentation only — not structural certification, title guarantee, or workmanship warranty.',
  );
  readonly close = output<void>();

  readonly zoomed = signal(false);

  toggleZoom(): void {
    this.zoomed.update((z) => !z);
  }

  triggerDownload(): void {
    const content = `BuildZync Prototype Export\nTitle: ${this.title()}\nFile: ${this.fileName()}\nGenerated: ${new Date().toISOString()}\nNotice: ${this.disclaimer()}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = this.fileName().endsWith('.txt') ? this.fileName() : `${this.fileName()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

