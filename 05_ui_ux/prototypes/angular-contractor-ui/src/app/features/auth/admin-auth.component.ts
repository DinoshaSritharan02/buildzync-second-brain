import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MockAuthService } from '../../mock-api/mock-auth.service';
import { BzIconComponent } from '../../shared/bz-icon.component';

type AuthStep = 'credentials' | 'mfa' | 'forgot' | 'reset-password' | 'reset-success';

@Component({
  selector: 'app-admin-auth',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent],
  template: `
    <div class="adm-auth-grid">
      <!-- Left Dark Governance Branding Column (Matches Reference Secure Login Screens) -->
      <aside class="adm-auth-left">
        <div class="adm-arc-bg" aria-hidden="true"></div>
        <div class="adm-left-inner">
          <div class="adm-brand-row">
            <a routerLink="/" class="adm-logo-wrap">
              <span class="adm-logo-box">
                <img src="/assets/brand/buildzync_logo.png" alt="BuildZync Logo" />
              </span>
              <span>
                <span class="adm-logo-name">BuildZync</span>
                <span class="adm-logo-sub">PLATFORM ADMINISTRATION</span>
              </span>
            </a>
            <a routerLink="/" class="adm-home-pill">&larr; Back to Home</a>
          </div>

          <div class="adm-left-hero">
            <div class="adm-kicker">{{ leftKicker() }}</div>
            <h1 class="adm-hero-h1">{{ leftHeadline() }}</h1>
            <p class="adm-hero-copy">{{ leftSubcopy() }}</p>

            <div class="adm-trust-list">
              <div class="adm-trust-item">
                <span class="adm-trust-icon"><app-bz-icon name="shield" [size]="15" /></span>
                <span>Role-based administration and privileged access</span>
              </div>
              <div class="adm-trust-item">
                <span class="adm-trust-icon"><app-bz-icon name="lock" [size]="15" /></span>
                <span>Multi-factor protected sign-in</span>
              </div>
              <div class="adm-trust-item">
                <span class="adm-trust-icon"><app-bz-icon name="file" [size]="15" /></span>
                <span>Traceable decisions and audit history</span>
              </div>
            </div>
          </div>

          <div class="adm-left-foot">
            &copy; 2026 BuildZync. Authorised administrators only.
          </div>
        </div>
        <div class="adm-orange-accent"></div>
      </aside>

      <!-- Right Light Interactive Workspace Column -->
      <main class="adm-auth-right">
        <div class="adm-auth-card">
          @if (errorMsg()) {
            <div class="adm-alert adm-alert--err mb-3">
              <app-bz-icon name="alert" [size]="16" />
              <span>{{ errorMsg() }}</span>
            </div>
          }
          @if (infoMsg()) {
            <div class="adm-alert adm-alert--info mb-3">
              <app-bz-icon name="lock" [size]="16" />
              <span>{{ infoMsg() }}</span>
            </div>
          }

          @if (step() === 'credentials') {
            <h2 class="adm-card-h2">Welcome back</h2>
            <p class="adm-card-sub">Enter your invited administrator credentials to continue.</p>

            <form (ngSubmit)="submitCredentials()">
              <div class="adm-field">
                <label class="adm-label">Email address</label>
                <input
                  class="adm-input"
                  type="email"
                  [(ngModel)]="email"
                  name="email"
                  placeholder="admin@company.com"
                  autocomplete="email"
                />
              </div>

              <div class="adm-field">
                <label class="adm-label">Password</label>
                <div class="adm-pw-box">
                  <input
                    class="adm-input"
                    [type]="showPw() ? 'text' : 'password'"
                    [(ngModel)]="password"
                    name="password"
                    placeholder="Enter your password"
                  />
                  <button type="button" class="adm-eye-btn" (click)="showPw.set(!showPw())" [attr.aria-label]="showPw() ? 'Hide password' : 'Show password'">
                    <app-bz-icon name="eye" [size]="17" />
                  </button>
                </div>
              </div>

              <div class="adm-row-between mb-4">
                <label class="adm-check">
                  <input type="checkbox" [(ngModel)]="keepSignedIn" name="keepSignedIn" />
                  <span>Keep me signed in</span>
                </label>
                <button type="button" class="adm-link-orange" (click)="goStep('forgot')">Forgot password?</button>
              </div>

              <button type="submit" class="adm-btn-orange w-full">
                <app-bz-icon name="lock" [size]="16" />
                <span>Sign in securely</span>
              </button>
            </form>

            <div class="adm-demo-box mt-4">
              <div class="adm-row-between mb-2">
                <span class="adm-demo-title">ADMIN LOGIN DETAILS (PROTOTYPE)</span>
                <button type="button" class="adm-link-orange" style="font-size: 11.5px;" (click)="fillDemoCredentials()">
                  Fill credentials
                </button>
              </div>
              <div class="adm-demo-rows">
                <div><span class="adm-demo-k">Email:</span> <code>sanjaya.admin@buildzync.lk</code></div>
                <div><span class="adm-demo-k">Password:</span> <code>admin-demo-password</code></div>
                <div><span class="adm-demo-k">MFA Code:</span> <code>123456</code></div>
              </div>
            </div>
          } @else if (step() === 'mfa') {
            <h2 class="adm-card-h2">Verify it’s you</h2>
            <p class="adm-card-sub">One additional security step is required before entering the Admin Portal.</p>

            <div class="adm-row-between mb-2">
              <span class="adm-label" style="margin: 0;">6-digit security code</span>
              <span class="text-xs text-muted">Demo code: <code>123456</code></span>
            </div>

            <div class="adm-otp-grid mb-4">
              @for (idx of [0, 1, 2, 3, 4, 5]; track idx) {
                <input
                  class="adm-otp-box"
                  maxlength="1"
                  [ngModel]="otpDigits[idx]"
                  (ngModelChange)="onDigitChange(idx, $event)"
                  [attr.aria-label]="'Digit ' + (idx + 1)"
                />
              }
            </div>

            <button type="button" class="adm-btn-orange w-full mb-3" (click)="submitMfa()">
              <app-bz-icon name="shield" [size]="16" />
              <span>Verify &amp; continue</span>
            </button>

            <div class="adm-mfa-foot">
              <div class="adm-row-between mb-2">
                <span class="text-xs text-muted">Didn't receive a code?</span>
                <button type="button" class="adm-link-orange" (click)="resendOtp()">Resend code</button>
              </div>
              <button type="button" class="adm-link-orange" (click)="goStep('credentials')">
                &larr; Back to sign in
              </button>
            </div>
          } @else if (step() === 'forgot') {
            <h2 class="adm-card-h2">Reset your password</h2>
            <p class="adm-card-sub">We’ll help you restore access using the approved secure recovery procedure.</p>

            <div class="adm-field">
              <label class="adm-label">Enter your email</label>
              <input class="adm-input" type="email" [(ngModel)]="email" placeholder="admin@company.com" />
            </div>

            <button type="button" class="adm-btn-orange w-full mb-3" (click)="sendRecovery()">
              Send recovery link
            </button>
            <div style="text-align: center;">
              <button type="button" class="adm-link-orange" (click)="goStep('credentials')">&larr; Return to sign in</button>
            </div>
          } @else if (step() === 'reset-password') {
            <h2 class="adm-card-h2">Choose a new password</h2>
            <p class="adm-card-sub">Recovery link verified for {{ email }}.</p>

            <div class="adm-field">
              <label class="adm-label">New password</label>
              <div class="adm-pw-box">
                <input class="adm-input" [type]="showPw() ? 'text' : 'password'" [(ngModel)]="newPw" />
                <button type="button" class="adm-eye-btn" (click)="showPw.set(!showPw())">
                  <app-bz-icon name="eye" [size]="17" />
                </button>
              </div>
            </div>

            <div class="adm-strength-row mb-3">
              <span class="text-xs text-muted">Password strength</span>
              <div class="adm-strength-bars">
                @for (b of [1, 2, 3, 4]; track b) {
                  <span class="adm-bar" [class.is-lit]="pwStrengthScore() >= b"></span>
                }
              </div>
              <span class="text-xs font-bold" style="color: #16A34A;">{{ pwStrengthLabel() }}</span>
            </div>

            <div class="adm-field">
              <label class="adm-label">Confirm new password</label>
              <input class="adm-input" type="password" [(ngModel)]="confirmNewPw" />
            </div>

            <button type="button" class="adm-btn-orange w-full" (click)="completeReset()">
              <app-bz-icon name="lock" [size]="15" />
              <span>Save new password</span>
            </button>
          } @else {
            <div class="adm-reset-done">
              <div class="adm-done-circle"><app-bz-icon name="check" [size]="28" /></div>
              <h2 class="adm-card-h2">Password reset complete</h2>
              <p class="adm-card-sub">Your account is ready for a fresh secure sign in.</p>
              <div class="adm-done-banner">
                <strong>Your password has been updated successfully.</strong>
                <div>Existing recovery links cannot be reused.</div>
              </div>
              <button type="button" class="adm-btn-orange w-full" (click)="goStep('credentials')">
                Continue to sign in &rarr;
              </button>
            </div>
          }
        </div>

        <div class="adm-right-foot">
          <app-bz-icon name="lock" [size]="13" />
          <span>Protected administrative access &middot; MFA Enforced Console</span>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .adm-auth-grid {
        display: grid; grid-template-columns: 44% 56%; min-height: 100vh;
        font-family: var(--bz-font); background: var(--bz-bg);
      }
      .adm-auth-left {
        background: linear-gradient(155deg, #0B1120 0%, #111827 56%, #1F2937 100%);
        color: #FFFFFF; position: relative; overflow: hidden;
        display: flex; flex-direction: column; padding: 34px 42px;
      }
      .adm-arc-bg {
        position: absolute; right: -160px; bottom: -140px; width: 540px; height: 540px;
        border-radius: 50%; border: 36px solid rgba(255, 122, 0, 0.08);
        box-shadow: 0 0 0 60px rgba(0, 168, 255, 0.04); pointer-events: none;
      }
      .adm-left-inner {
        position: relative; z-index: 1; display: flex; flex-direction: column; height: 100%; justify-content: space-between;
      }
      .adm-brand-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
      .adm-logo-wrap { display: flex; align-items: center; gap: 12px; text-decoration: none; }
      .adm-logo-box {
        height: 42px; border-radius: 10px; padding: 6px 10px;
        background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(10px);
        display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .adm-logo-box img { height: 28px; width: auto; object-fit: contain; }
      .adm-logo-name { display: block; color: #FFFFFF; font-size: 16px; font-weight: 800; line-height: 1.15; }
      .adm-logo-sub { display: block; color: var(--bz-orange); font-size: 9.5px; font-weight: 700; letter-spacing: 0.09em; }
      .adm-home-pill {
        color: #E2E8F0; text-decoration: none; font-size: 12px; font-weight: 600;
        padding: 6px 12px; border-radius: var(--bz-radius-pill);
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(8px);
      }
      .adm-home-pill:hover { color: #FFFFFF; border-color: rgba(255,255,255,0.35); background: rgba(255,255,255,0.12); }

      .adm-left-hero { max-width: 430px; margin: 36px 0; }
      .adm-kicker { color: var(--bz-orange); font-size: 11px; font-weight: 800; letter-spacing: 0.08em; margin-bottom: 14px; }
      .adm-hero-h1 { margin: 0 0 16px; font-size: 38px; font-weight: 800; line-height: 1.12; color: #FFFFFF; letter-spacing: -0.02em; }
      .adm-hero-copy { margin: 0 0 28px; font-size: 14.5px; line-height: 1.6; color: #CBD5E1; }
      .adm-trust-list { display: flex; flex-direction: column; gap: 12px; }
      .adm-trust-item {
        display: flex; align-items: center; gap: 12px; font-size: 13px; color: #E2E8F0;
        padding: 9px 12px; border-radius: 10px;
        background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.08);
        backdrop-filter: blur(8px);
      }
      .adm-trust-icon {
        width: 28px; height: 28px; border-radius: 8px; background: rgba(255, 122, 0, 0.18);
        color: var(--bz-orange); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .adm-left-foot { font-size: 12px; color: #94A3B8; }
      .adm-orange-accent {
        position: absolute; left: 0; bottom: 0; width: 56px; height: 4px; background: var(--bz-orange);
      }

      .adm-auth-right {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 36px 24px; position: relative;
        background:
          radial-gradient(circle at 82% 14%, rgba(255, 122, 0, 0.10), transparent 36%),
          radial-gradient(circle at 16% 85%, rgba(0, 168, 255, 0.10), transparent 40%),
          var(--bz-bg);
      }
      .adm-auth-card {
        width: min(440px, 100%);
        background: rgba(255, 255, 255, 0.84);
        backdrop-filter: blur(22px) saturate(170%);
        -webkit-backdrop-filter: blur(22px) saturate(170%);
        border: 1px solid rgba(255, 255, 255, 0.95);
        border-top: 4px solid var(--bz-orange);
        border-radius: 20px; padding: 34px 32px;
        box-shadow: 0 22px 54px rgba(15, 23, 42, 0.11), inset 0 1px 0 rgba(255, 255, 255, 0.95);
      }
      .adm-card-h2 { margin: 0 0 6px; font-size: 25px; font-weight: 800; color: var(--bz-text); letter-spacing: -0.01em; }
      .adm-card-sub { margin: 0 0 22px; font-size: 13.5px; color: var(--bz-text-muted); line-height: 1.5; }
      .adm-field { margin-bottom: 16px; }
      .adm-label { display: block; font-size: 12.5px; font-weight: 700; color: var(--bz-navy); margin-bottom: 6px; }
      .adm-input {
        width: 100%; height: 44px; padding: 0 14px; border-radius: var(--bz-radius-sm);
        border: 1px solid var(--bz-border-strong); background: rgba(255, 255, 255, 0.88);
        color: var(--bz-text); font-size: 14px; outline: none; font-family: inherit;
        transition: border-color 0.15s, box-shadow 0.15s;
      }
      .adm-input:focus { border-color: var(--bz-orange); box-shadow: 0 0 0 3px rgba(255, 122, 0, 0.15); background: #FFFFFF; }
      .adm-pw-box { position: relative; }
      .adm-pw-box .adm-input { padding-right: 42px; }
      .adm-eye-btn {
        position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
        border: none; background: transparent; color: var(--bz-text-muted); cursor: pointer; display: inline-flex;
      }
      .adm-row-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .adm-check { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--bz-text-secondary); cursor: pointer; }
      .adm-link-orange {
        border: none; background: transparent; padding: 0; font-size: 13px; font-weight: 700;
        color: var(--bz-orange-hover); cursor: pointer;
      }
      .adm-link-orange:hover { text-decoration: underline; }
      .adm-btn-orange {
        height: 46px; border: none; border-radius: var(--bz-radius-sm);
        background: linear-gradient(135deg, var(--bz-orange) 0%, #FF962E 100%);
        box-shadow: 0 6px 18px rgba(255, 122, 0, 0.28);
        color: #FFFFFF; font-size: 14.5px; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        transition: transform 0.14s var(--bz-ease), box-shadow 0.15s;
      }
      .adm-btn-orange:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(255, 122, 0, 0.36); }

      .adm-otp-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; width: 100%; }
      .adm-otp-box {
        width: 100%; min-width: 0; height: 50px; padding: 0; box-sizing: border-box;
        text-align: center; font-size: 20px; font-weight: 800; color: var(--bz-text);
        border: 1.5px solid var(--bz-border-strong); border-radius: var(--bz-radius-sm);
        background: rgba(255, 255, 255, 0.88); outline: none; font-variant-numeric: tabular-nums;
      }
      .adm-otp-box:focus { border-color: var(--bz-orange); box-shadow: 0 0 0 3px rgba(255, 122, 0, 0.15); background: #FFFFFF; }
      .adm-mfa-foot { border-top: 1px solid var(--bz-border); padding-top: 14px; }

      .adm-strength-row { display: flex; align-items: center; gap: 10px; }
      .adm-strength-bars { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
      .adm-bar { height: 6px; border-radius: 999px; background: #E2E8F0; }
      .adm-bar.is-lit { background: #16A34A; }

      .adm-reset-done { text-align: center; }
      .adm-done-circle {
        width: 58px; height: 58px; border-radius: 50%; margin: 0 auto 14px;
        background: #DCFCE7; color: #16A34A; display: inline-flex; align-items: center; justify-content: center;
      }
      .adm-done-banner {
        text-align: left; padding: 12px 14px; border-radius: 10px; margin-bottom: 18px;
        background: #F0FDF4; border: 1px solid #BBF7D0; color: #166534; font-size: 12.5px;
      }

      .adm-alert {
        display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
      }
      .adm-alert--err { background: #FEF2F2; border: 1px solid #FECACA; color: #991B1B; }
      .adm-alert--info { background: #EFF6FF; border: 1px solid #BFDBFE; color: #1E40AF; }

      .adm-demo-box {
        margin-top: 18px; padding: 12px 14px; border-radius: 10px;
        background: #FFF7ED; border: 1px dashed #FDBA74;
      }
      .adm-demo-title { font-size: 10.5px; font-weight: 800; letter-spacing: 0.06em; color: #C2410C; }
      .adm-demo-rows { display: grid; gap: 4px; font-size: 12px; color: #334155; }
      .adm-demo-rows code {
        background: #FFFFFF; border: 1px solid #FED7AA; padding: 1px 6px; border-radius: 5px;
        color: #0F172A; font-weight: 600; font-size: 11.5px;
      }
      .adm-demo-k { font-weight: 700; color: #475569; margin-right: 4px; }

      .adm-right-foot {
        margin-top: 24px; display: inline-flex; align-items: center; gap: 6px;
        font-size: 12px; color: #64748B;
      }
      @media (max-width: 900px) {
        .adm-auth-grid { grid-template-columns: 1fr; }
        .adm-auth-left { padding: 26px 22px; }
        .adm-hero-h1 { font-size: 28px; }
      }
    `,
  ],
})
export class AdminAuthComponent {
  private readonly auth = inject(MockAuthService);
  private readonly router = inject(Router);

  readonly step = signal<AuthStep>('credentials');
  readonly errorMsg = signal('');
  readonly infoMsg = signal('');
  readonly showPw = signal(false);

  email = 'sanjaya.admin@buildzync.lk';
  password = 'admin-demo-password';
  keepSignedIn = false;
  otpDigits: string[] = ['1', '2', '3', '4', '5', '6'];
  newPw = '';
  confirmNewPw = '';

  readonly leftKicker = computed(() => {
    switch (this.step()) {
      case 'mfa':
        return 'IDENTITY ASSURANCE';
      case 'forgot':
      case 'reset-password':
      case 'reset-success':
        return 'SECURE RECOVERY';
      default:
        return 'ADMIN ACCOUNT SECURITY';
    }
  });

  readonly leftHeadline = computed(() => {
    switch (this.step()) {
      case 'mfa':
        return 'An extra layer of protection.';
      case 'forgot':
      case 'reset-password':
        return 'Access recovery without compromising privacy.';
      default:
        return 'Built for confident administration.';
    }
  });

  readonly leftSubcopy = computed(() => {
    switch (this.step()) {
      case 'mfa':
        return 'BuildZync protects high-impact platform decisions with multi-factor verification and tightly scoped access.';
      case 'forgot':
        return 'Recovery responses do not disclose whether an email address belongs to an administrator.';
      default:
        return 'A secure workspace for BuildZync platform operations, business verification, and accountable decisions.';
    }
  });

  pwStrengthScore(): number {
    const len = this.newPw.trim().length;
    if (len >= 12) return 4;
    if (len >= 8) return 3;
    if (len >= 4) return 2;
    return len > 0 ? 1 : 0;
  }

  pwStrengthLabel(): string {
    const s = this.pwStrengthScore();
    if (s >= 4) return 'Strong';
    if (s >= 2) return 'Moderate';
    return 'Weak';
  }

  goStep(next: AuthStep): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    this.step.set(next);
  }

  onDigitChange(idx: number, val: string): void {
    this.otpDigits[idx] = (val || '').replace(/\D/g, '').slice(0, 1);
  }

  fillDemoCredentials(): void {
    this.errorMsg.set('');
    this.email = 'sanjaya.admin@buildzync.lk';
    this.password = 'admin-demo-password';
    this.otpDigits = ['1', '2', '3', '4', '5', '6'];
    this.infoMsg.set('Demo administrator credentials populated.');
  }

  submitCredentials(): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    const res = this.auth.signInAdminStep1(this.email, this.password);
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Authentication failed.');
      return;
    }
    this.step.set('mfa');
    this.infoMsg.set('Step 1 verified. Enter your 6-digit security code (123456) to enter Admin Portal.');
  }

  submitMfa(): void {
    this.errorMsg.set('');
    const code = this.otpDigits.join('');
    const res = this.auth.verifyAdminMfa(code);
    if (!res.ok) {
      this.errorMsg.set(res.error || 'MFA failed.');
      return;
    }
    void this.router.navigate([res.redirectTo || '/admin/dashboard']);
  }

  resendOtp(): void {
    this.otpDigits = ['1', '2', '3', '4', '5', '6'];
    this.infoMsg.set('A fresh 6-digit security code has been dispatched.');
  }

  sendRecovery(): void {
    this.errorMsg.set('');
    this.infoMsg.set('If an administrator account matches that email, recovery instructions have been sent.');
    this.step.set('reset-password');
  }

  completeReset(): void {
    this.errorMsg.set('');
    if (this.newPw.trim().length < 8) {
      this.errorMsg.set('Password must be at least 8 characters long.');
      return;
    }
    if (this.newPw !== this.confirmNewPw) {
      this.errorMsg.set('Passwords do not match.');
      return;
    }
    this.newPw = '';
    this.confirmNewPw = '';
    this.infoMsg.set('');
    this.step.set('reset-success');
  }
}
