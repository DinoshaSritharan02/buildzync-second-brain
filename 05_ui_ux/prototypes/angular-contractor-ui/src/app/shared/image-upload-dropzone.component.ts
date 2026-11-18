import { Component, input, output, signal } from '@angular/core';
import { BzIconComponent } from './bz-icon.component';

@Component({
  selector: 'app-image-upload-dropzone',
  standalone: true,
  imports: [BzIconComponent],
  template: `
    <div class="bz-field" style="margin-bottom: 10px;">
      @if (label()) {
        <label class="bz-label">
          {{ label() }}
          @if (required()) {
            <span class="req">*</span>
          }
        </label>
      }

      <label
        class="bz-upload-dropzone"
        [class.drag-active]="dragging()"
        (dragover)="onDragOver($event)"
        (dragleave)="dragging.set(false)"
        (drop)="onDrop($event)"
      >
        <input
          type="file"
          accept="image/*"
          [attr.multiple]="multiple() ? '' : null"
          style="display: none;"
          (change)="onFilesSelected($event)"
        />
        <app-bz-icon name="camera" [size]="20" style="color: var(--bz-orange);" />
        <div style="text-align: center;">
          <div style="font-size: 13px; font-weight: 700; color: var(--bz-navy);">
            {{ multiple() ? 'Click to upload site photos or drag & drop' : 'Click to upload photo or drag & drop' }}
          </div>
          <div class="text-xs text-muted" style="margin-top: 2px;">
            Supports JPG, PNG, WebP {{ multiple() ? '(Multiple images supported)' : '(Single image)' }}
          </div>
        </div>
      </label>

      @if (photos().length > 0) {
        <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 10px;">
          @for (url of photos(); track $index) {
            <div
              style="position: relative; width: 92px; height: 74px; border-radius: 8px; overflow: hidden; border: 1px solid var(--bz-border); background: #0F172A;"
            >
              <img [src]="url" style="width: 100%; height: 100%; object-fit: cover;" alt="Uploaded evidence" />
              <button
                type="button"
                (click)="removeAt($index)"
                title="Remove photo"
                style="position: absolute; top: 4px; right: 4px; width: 20px; height: 20px; border-radius: 999px; border: none; background: rgba(15,23,42,0.82); color: #FFFFFF; font-size: 12px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; line-height: 1;"
              >
                &times;
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .bz-upload-dropzone {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 16px 14px;
        border: 1.5px dashed #CBD5E1;
        border-radius: 10px;
        background: #F8FAFC;
        cursor: pointer;
        transition: border-color 0.15s ease, background 0.15s ease;
      }
      .bz-upload-dropzone:hover,
      .bz-upload-dropzone.drag-active {
        border-color: var(--bz-orange);
        background: #FFF7ED;
      }
    `,
  ],
})
export class ImageUploadDropzoneComponent {
  readonly label = input<string>('Upload Photo');
  readonly required = input<boolean>(false);
  readonly multiple = input<boolean>(false);
  readonly photos = input<string[]>([]);
  readonly photosChange = output<string[]>();

  readonly dragging = signal(false);

  onDragOver(ev: DragEvent): void {
    ev.preventDefault();
    this.dragging.set(true);
  }

  onDrop(ev: DragEvent): void {
    ev.preventDefault();
    this.dragging.set(false);
    const files = ev.dataTransfer?.files;
    if (files && files.length > 0) {
      this.readFiles(files);
    }
  }

  onFilesSelected(ev: Event): void {
    const inputEl = ev.target as HTMLInputElement;
    if (inputEl.files && inputEl.files.length > 0) {
      this.readFiles(inputEl.files);
      inputEl.value = '';
    }
  }

  removeAt(index: number): void {
    const next = this.photos().filter((_, i) => i !== index);
    this.photosChange.emit(next);
  }

  private readFiles(fileList: FileList): void {
    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const toProcess = this.multiple() ? imageFiles : [imageFiles[0]];
    Promise.all(
      toProcess.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.readAsDataURL(file);
          }),
      ),
    ).then((urls) => {
      const clean = urls.filter(Boolean);
      if (clean.length === 0) return;
      if (this.multiple()) {
        this.photosChange.emit([...this.photos(), ...clean]);
      } else {
        this.photosChange.emit([clean[0]]);
      }
    });
  }
}

