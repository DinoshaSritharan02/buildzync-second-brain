import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockAuthService } from '../../mock-api/mock-auth.service';
import { StaffInvitation } from '../../data/models';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-auth-workspace',
  standalone: true,
  imports: [FormsModule, RouterLink, BzIconComponent, StatusBadgeComponent],
  template: `
    <div class="bz-auth-shell">
      <div class="lp-glow lp-glow--orange"></div>
      <div class="lp-glow lp-glow--blue"></div>

      <!-- Centered Body Brand Bar + Split Container (No Top Navbar) -->
      <main class="lp-container" style="position: relative; z-index: 1;">
        <div class="bz-auth-brandbar">
          <a routerLink="/" class="lp-brand">
            <span class="lp-logo-pill">
              <img src="/assets/brand/buildzync_logo.png" alt="BuildZync Logo" style="height: 24px; width: auto;" />
            </span>
          </a>
          <a routerLink="/" class="bz-back-pill">
            <span>&larr;</span>
            <span>Back to Home</span>
          </a>
        </div>

        <div class="bz-auth-body">
          <!-- Left Architectural Brand & Showcase Column -->
          <div>
            <span class="lp-eyebrow">
              <app-bz-icon name="shield" [size]="14" />
              Contractor & Site Execution Portal
            </span>

            @if (inviteToken()) {
              <h1 class="lp-h1">
                Join Your Team on <span class="lp-accent">BuildZync</span>.
              </h1>
              <p class="lp-lead">
                Activate your Site Supervisor workspace to access site attendance, daily logs, drawings, and gate delivery receipts.
              </p>
            } @else {
              <h1 class="lp-h1">
                Build With <span class="lp-accent">Confidence</span> Across Every Sri Lankan Site.
              </h1>
              <p class="lp-lead">
                Sign in or create your firm account to manage tenders, collaborate with Site Teams, and track milestone claims.
              </p>
            }

            <div class="bz-auth-visual">
              <img src="/assets/images/phase1/hero_villa.png" alt="Sri Lankan Construction Project" />
              <div class="bz-auth-visual-badge">
                <div class="flex-row" style="gap: 8px;">
                  <span style="width: 24px; height: 24px; border-radius: 7px; background: rgba(16, 185, 129, 0.22); color: #34D399; display: inline-flex; align-items: center; justify-content: center;">
                    <app-bz-icon name="check" [size]="13" />
                  </span>
                  <div>
                    <div style="font-weight: 800; font-size: 12.5px;">Apex Build Contractors</div>
                    <div style="font-size: 11px; color: rgba(255, 255, 255, 0.78);">CIDA CS-1 Verified &middot; 97% On-Time</div>
                  </div>
                </div>
                <span class="bz-badge bz-badge--orange" style="font-size: 10.5px;">Live</span>
              </div>
            </div>

            <div class="bz-card-compact" style="padding: 10px 12px; background: rgba(255, 255, 255, 0.8); backdrop-filter: blur(10px); border-style: dashed; border-radius: 14px;">
              <div class="flex-between mb-2">
                <span style="font-size: 10.5px; font-weight: 800; color: var(--bz-orange-hover); letter-spacing: 0.06em;">
                  1-CLICK DEMO ACCESS
                </span>
                <span style="font-size: 10.5px; color: var(--bz-text-muted);">Instant role preview</span>
              </div>
              <div class="bz-demo-grid">
                <button type="button" class="bz-demo-mini" (click)="quickDemo('usr_pm_nimal')">
                  <span class="bz-avatar-chip orange">NP</span>
                  <div style="min-width: 0;">
                    <div style="font-size: 11.5px; font-weight: 700; color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Nimal Perera</div>
                    <div style="font-size: 10px; font-weight: 600; color: var(--bz-orange-hover);">Contractor PM</div>
                  </div>
                </button>
                <button type="button" class="bz-demo-mini" (click)="quickDemo('usr_sup_tharindu')">
                  <span class="bz-avatar-chip">TS</span>
                  <div style="min-width: 0;">
                    <div style="font-size: 11.5px; font-weight: 700; color: var(--bz-navy); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Tharindu Silva</div>
                    <div style="font-size: 10px; font-weight: 600; color: var(--bz-success);">Site Supervisor</div>
                  </div>
                </button>
              </div>
              <div style="margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--bz-border); display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 11px; color: var(--bz-text-secondary);">
                <span>Email: <code>nimal.perera@apexbuild.lk</code> &middot; Pass: <code>demo-password</code></span>
                <a routerLink="/admin/auth" style="font-weight: 700; color: var(--bz-orange-hover);">Platform Admin Login &rarr;</a>
              </div>
            </div>
          </div>

        <!-- Right Shiny Elevated Auth Card -->
        <div class="bz-auth-card">
          @if (inviteToken()) {
            <div class="flex-between mb-3">
              <div>
                <h2 style="margin: 0; font-size: 20px; color: var(--bz-navy);">Staff Invitation Onboarding</h2>
                <p class="text-xs text-muted" style="margin: 4px 0 0;">Verify your invite details and create a workspace password.</p>
              </div>
              @if (loadedInvite()) {
                <app-status-badge [status]="loadedInvite()!.status" />
              }
            </div>

            @if (!loadedInvite()) {
              <div class="bz-banner bz-banner--danger mb-3">
                <app-bz-icon name="alert" [size]="18" />
                <div>Invitation token <code>{{ inviteToken() }}</code> was not found or is invalid.</div>
              </div>
              <a routerLink="/auth" class="bz-btn bz-btn-secondary w-full">Return to Sign In</a>
            } @else if (loadedInvite()!.status !== 'PendingInvite') {
              <div class="bz-banner bz-banner--warning mb-3">
                <app-bz-icon name="alert" [size]="18" />
                <div>
                  This invitation for <strong>{{ loadedInvite()!.inviteeName }}</strong> is currently
                  <strong>{{ loadedInvite()!.status }}</strong> and cannot be activated again.
                </div>
              </div>
              <a routerLink="/auth" class="bz-btn bz-btn-navy w-full">Go to Sign In</a>
            } @else {
              <div class="bz-banner bz-banner--info mb-3">
                <app-bz-icon name="users" [size]="18" />
                <div class="text-xs">
                  <strong>{{ loadedInvite()!.orgName }}</strong> invited you as
                  <strong>{{ loadedInvite()!.role === 'SiteEngineer' ? 'Site Engineer' : 'Site Supervisor' }}</strong>
                  across {{ loadedInvite()!.assignedProjectIds.length }} assigned project(s).
                </div>
              </div>

              <div class="bz-field">
                <label class="bz-label">Full Name <span class="req">*</span></label>
                <input class="bz-input" [(ngModel)]="inviteFullName" />
              </div>
              <div class="bz-grid bz-grid-2">
                <div class="bz-field">
                  <label class="bz-label">Assigned Work Email</label>
                  <input class="bz-input" [value]="loadedInvite()!.inviteeEmail" disabled />
                </div>
                <div class="bz-field">
                  <label class="bz-label">Mobile Number</label>
                  <input class="bz-input" [(ngModel)]="invitePhone" />
                </div>
              </div>
              <div class="bz-field">
                <label class="bz-label">Create Password <span class="req">*</span></label>
                <div class="bz-pw-wrap">
                  <input [type]="showInvitePw() ? 'text' : 'password'" class="bz-input" [(ngModel)]="invitePassword" placeholder="Minimum 6 characters" />
                  <button type="button" class="bz-pw-toggle" (click)="showInvitePw.set(!showInvitePw())">
                    {{ showInvitePw() ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>
              @if (errorMsg()) {
                <div class="bz-banner bz-banner--danger mb-3">{{ errorMsg() }}</div>
              }
              <button type="button" class="bz-btn bz-btn-primary bz-btn-touch w-full" (click)="acceptInvite()">
                Activate My Staff Account
              </button>
            }
          } @else {
            @if (errorMsg()) {
              <div class="bz-banner bz-banner--danger mb-3">
                <app-bz-icon name="alert" [size]="18" />
                <div>{{ errorMsg() }}</div>
              </div>
            }
            @if (infoMsg()) {
              <div class="bz-banner bz-banner--success mb-3">
                <app-bz-icon name="check" [size]="18" />
                <div>{{ infoMsg() }}</div>
              </div>
            }

            <!-- SIGN IN VIEW -->
            @if (mode() === 'signin') {
              <div class="mb-4">
                <h2 style="margin: 0 0 4px; font-size: 21px; color: var(--bz-navy);">Sign In to Your Workspace</h2>
                <p class="text-xs text-muted" style="margin: 0;">Access your company tenders, active builds, and site reports.</p>
              </div>

              <form (ngSubmit)="submitSignIn()">
                <div class="bz-field">
                  <label class="bz-label">Work Email <span class="req">*</span></label>
                  <input type="email" class="bz-input" [(ngModel)]="loginEmail" name="loginEmail" placeholder="name@company.lk" />
                </div>
                <div class="bz-field">
                  <div class="flex-between">
                    <label class="bz-label">Password <span class="req">*</span></label>
                    <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="padding: 0; min-height: auto; color: var(--bz-orange-hover);" (click)="goToReset()">
                      Forgot Password?
                    </button>
                  </div>
                  <div class="bz-pw-wrap">
                    <input [type]="showLoginPw() ? 'text' : 'password'" class="bz-input" [(ngModel)]="loginPassword" name="loginPassword" placeholder="Enter your password" />
                    <button type="button" class="bz-pw-toggle" (click)="showLoginPw.set(!showLoginPw())">
                      {{ showLoginPw() ? 'Hide' : 'Show' }}
                    </button>
                  </div>
                </div>

                <label class="flex-row text-xs mb-4" style="cursor: pointer;">
                  <input type="checkbox" [(ngModel)]="rememberDevice" name="rememberDevice" />
                  <span>Keep me signed in on this browser</span>
                </label>

                <button type="submit" class="bz-btn bz-btn-primary bz-btn-touch w-full">Sign In to Workspace</button>
              </form>

              <div class="bz-divider">OR CONTINUE WITH</div>

              <button type="button" class="bz-google-btn" (click)="openGooglePicker('signin')">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
                  <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.5 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.05 21.19 7.21 24 12 24Z"/>
                  <path fill="#FBBC05" d="M5.03 14.04A7.2 7.2 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.03A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.03 5.18l4-3.14Z"/>
                  <path fill="#EA4335" d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.81 1.03 6.82l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

              <div class="text-xs text-muted mt-4" style="text-align: center;">
                New to BuildZync?
                <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="padding: 0 4px; color: var(--bz-orange-hover);" (click)="switchMode('register')">
                  Create Contractor Account &rarr;
                </button>
              </div>
            }

            <!-- SIGN UP VIEW -->
            @else if (mode() === 'register') {
              <div class="mb-4">
                <h2 style="margin: 0 0 4px; font-size: 21px; color: var(--bz-navy);">Register Your Contracting Firm</h2>
                <p class="text-xs text-muted" style="margin: 0;">Set up your company account and verify via OTP in under a minute.</p>
              </div>

              <form (ngSubmit)="submitRegister()">
                <div class="bz-grid bz-grid-2">
                  <div class="bz-field">
                    <label class="bz-label">Full Name <span class="req">*</span></label>
                    <input class="bz-input" [(ngModel)]="regName" name="regName" placeholder="Eng. Chamara Fernando" />
                  </div>
                  <div class="bz-field">
                    <label class="bz-label">Work Email <span class="req">*</span></label>
                    <input type="email" class="bz-input" [(ngModel)]="regEmail" name="regEmail" placeholder="chamara@lankabuild.lk" />
                  </div>
                </div>
                <div class="bz-grid bz-grid-2">
                  <div class="bz-field">
                    <label class="bz-label">Company / Firm Name <span class="req">*</span></label>
                    <input class="bz-input" [(ngModel)]="regLegalName" name="regLegalName" placeholder="Lanka Precision Builders (Pvt) Ltd" />
                  </div>
                  <div class="bz-field">
                    <label class="bz-label">Mobile Phone</label>
                    <input class="bz-input" [(ngModel)]="regPhone" name="regPhone" placeholder="+94 77 500 1000" />
                  </div>
                </div>
                <div class="bz-field">
                  <label class="bz-label">Primary District</label>
                  <select class="bz-select" [(ngModel)]="regDistrict" name="regDistrict">
                    <option value="Colombo">Colombo</option>
                    <option value="Kandy">Kandy</option>
                    <option value="Kurunegala">Kurunegala</option>
                    <option value="Galle">Galle</option>
                    <option value="Gampaha">Gampaha</option>
                    <option value="Jaffna">Jaffna</option>
                  </select>
                </div>
                <div class="bz-grid bz-grid-2">
                  <div class="bz-field">
                    <label class="bz-label">Password <span class="req">*</span></label>
                    <div class="bz-pw-wrap">
                      <input [type]="showRegPw() ? 'text' : 'password'" class="bz-input" [(ngModel)]="regPassword" name="regPassword" placeholder="Minimum 6 chars" />
                      <button type="button" class="bz-pw-toggle" (click)="showRegPw.set(!showRegPw())">
                        {{ showRegPw() ? 'Hide' : 'Show' }}
                      </button>
                    </div>
                  </div>
                  <div class="bz-field">
                    <label class="bz-label">Confirm Password <span class="req">*</span></label>
                    <input [type]="showRegPw() ? 'text' : 'password'" class="bz-input" [(ngModel)]="regConfirmPassword" name="regConfirmPassword" placeholder="Repeat password" />
                  </div>
                </div>

                <button type="submit" class="bz-btn bz-btn-primary bz-btn-touch w-full">
                  Create Account & Send OTP Code
                </button>
              </form>

              <div class="bz-divider">OR CONTINUE WITH</div>

              <button type="button" class="bz-google-btn" (click)="openGooglePicker('register')">
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
                  <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.5 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.05 21.19 7.21 24 12 24Z"/>
                  <path fill="#FBBC05" d="M5.03 14.04A7.2 7.2 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.03A11.96 11.96 0 0 0 0 12c0 1.94.46 3.77 1.03 5.18l4-3.14Z"/>
                  <path fill="#EA4335" d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.81 1.03 6.82l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

              <div class="text-xs text-muted mt-4" style="text-align: center;">
                Already registered?
                <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="padding: 0 4px; color: var(--bz-navy);" (click)="switchMode('signin')">
                  Sign In Instead &rarr;
                </button>
              </div>
            }

            <!-- OTP VERIFICATION VIEW -->
            @else if (mode() === 'otp') {
              <div class="bz-otp-head">
                <span class="bz-otp-shield">
                  <app-bz-icon name="shield" [size]="22" />
                </span>
                <h2 style="margin: 0 0 4px; font-size: 21px; color: var(--bz-navy);">Verify Your Email Address</h2>
                <p class="text-xs text-muted" style="margin: 0;">
                  Enter the 6-digit security verification code sent to
                </p>

                <div class="bz-otp-email-pill">
                  <span>{{ otpEmail || 'kamal@summitbuild.lk' }}</span>
                  <button type="button" class="bz-otp-change-btn" (click)="editingOtpEmail.set(!editingOtpEmail())">
                    {{ editingOtpEmail() ? 'Done' : 'Change' }}
                  </button>
                </div>
              </div>

              @if (editingOtpEmail()) {
                <div class="bz-field">
                  <label class="bz-label">Verification Email Address</label>
                  <input type="email" class="bz-input" [(ngModel)]="otpEmail" placeholder="kamal@summitbuild.lk" />
                </div>
              }

              <div class="bz-field" (paste)="onOtpPaste($event)">
                <div class="bz-otp-row">
                  @for (i of [0, 1, 2, 3, 4, 5]; track i) {
                    @if (i === 3) {
                      <span class="bz-otp-sep" aria-hidden="true">&ndash;</span>
                    }
                    <input
                      type="text"
                      inputmode="numeric"
                      autocomplete="one-time-code"
                      maxlength="1"
                      class="bz-otp-box"
                      [class.filled]="!!otpDigits[i]"
                      [ngModel]="otpDigits[i]"
                      (ngModelChange)="onOtpDigitInput(i, $event, otpInput)"
                      (keydown)="onOtpKeyDown(i, $event)"
                      #otpInput
                      [attr.aria-label]="'OTP digit ' + (i + 1)"
                    />
                  }
                </div>

                <div class="bz-otp-meta">
                  @if (otpCooldown() > 0) {
                    <span class="text-xs text-muted">
                      Resend code in <strong>0:{{ otpCooldown() < 10 ? '0' + otpCooldown() : otpCooldown() }}</strong>
                    </span>
                  } @else {
                    <button type="button" class="bz-otp-change-btn" (click)="resendOtp()">
                      Resend Verification Code
                    </button>
                  }

                  <button type="button" class="bz-otp-change-btn" style="color: var(--bz-navy);" (click)="fillDemoOtp()">
                    Demo code: <code style="font-size: 11px;">123456</code> &middot; Auto-fill
                  </button>
                </div>
              </div>

              <button type="button" class="bz-btn bz-btn-primary bz-btn-touch w-full mt-2 mb-2" (click)="submitOtp()">
                Verify &amp; Activate Workspace
              </button>

              <div style="text-align: center;">
                <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: var(--bz-text-secondary);" (click)="switchMode('signin')">
                  &larr; Return to Sign In
                </button>
              </div>

              <div class="bz-otp-trust">
                <app-bz-icon name="lock" [size]="12" />
                <span>Encrypted 6-digit verification &middot; Code valid for 10 minutes</span>
              </div>
            }

            <!-- FIRST-TIME MANDATORY PASSWORD CHANGE VIEW -->
            @else if (mode() === 'forcePasswordChange') {
              <div class="bz-otp-head">
                <span class="bz-otp-shield">
                  <app-bz-icon name="lock" [size]="22" />
                </span>
                <h2 style="margin: 0 0 4px; font-size: 20px; color: var(--bz-navy);">Activate Account &amp; Change Password</h2>
                <p class="text-xs text-muted" style="margin: 0;">
                  First-time sign-in detected for <strong>{{ pendingForceChangeEmail() }}</strong>. Set a personal password to unlock your Site Supervisor workspace.
                </p>
              </div>

              <div class="bz-field mt-3">
                <label class="bz-label">New Personal Password <span class="req">*</span></label>
                <div class="bz-pw-wrap">
                  <input
                    [type]="showForcePw() ? 'text' : 'password'"
                    class="bz-input"
                    [(ngModel)]="forceNewPw"
                    placeholder="Minimum 8 characters (different from temp password)"
                  />
                  <button type="button" class="bz-pw-toggle" (click)="showForcePw.set(!showForcePw())">
                    {{ showForcePw() ? 'Hide' : 'Show' }}
                  </button>
                </div>
              </div>

              <div class="bz-field">
                <label class="bz-label">Confirm New Password <span class="req">*</span></label>
                <input
                  [type]="showForcePw() ? 'text' : 'password'"
                  class="bz-input"
                  [(ngModel)]="forceConfirmPw"
                  placeholder="Re-enter your new password"
                />
              </div>

              <button type="button" class="bz-btn bz-btn-primary bz-btn-touch w-full mb-2" (click)="submitForcePasswordChange()">
                Update Password &amp; Activate Account
              </button>

              <button type="button" class="bz-btn bz-btn-secondary w-full" (click)="switchMode('signin')">
                &larr; Return to Sign In
              </button>
            }

            <!-- FORGOT PASSWORD RECOVERY VIEW (2-STEP) -->
            @else {
              <div class="mb-3">
                <h2 style="margin: 0 0 4px; font-size: 20px; color: var(--bz-navy);">Reset Your Password</h2>
                <p class="text-xs text-muted" style="margin: 0;">Request a 6-digit recovery code and set a fresh workspace password.</p>
              </div>

              <div class="bz-field">
                <label class="bz-label">Registered Work Email <span class="req">*</span></label>
                <div class="flex-row">
                  <input class="bz-input" style="flex: 1;" [(ngModel)]="resetEmail" placeholder="nimal.perera@apexbuild.lk" />
                  <button type="button" class="bz-btn bz-btn-navy bz-btn-sm" (click)="sendResetCode()">
                    {{ resetCodeSent() ? 'Resend Code' : 'Send Code' }}
                  </button>
                </div>
              </div>

              @if (resetCodeSent()) {
                <div class="bz-field">
                  <label class="bz-label">6-Digit Reset Code <span class="req">*</span></label>
                  <input class="bz-input" [(ngModel)]="resetOtp" maxlength="6" placeholder="123456" />
                  <span class="bz-help-text">Enter recovery code <code>123456</code></span>
                </div>
                <div class="bz-grid bz-grid-2">
                  <div class="bz-field">
                    <label class="bz-label">New Password <span class="req">*</span></label>
                    <input [type]="showResetPw() ? 'text' : 'password'" class="bz-input" [(ngModel)]="resetNewPw" placeholder="Min 6 characters" />
                  </div>
                  <div class="bz-field">
                    <label class="bz-label">Confirm Password <span class="req">*</span></label>
                    <input [type]="showResetPw() ? 'text' : 'password'" class="bz-input" [(ngModel)]="resetConfirmPw" placeholder="Repeat password" />
                  </div>
                </div>
                <button type="button" class="bz-btn bz-btn-primary bz-btn-touch w-full mb-2" (click)="completeReset()">
                  Update Password & Sign In
                </button>
              }

              <button type="button" class="bz-btn bz-btn-secondary w-full mt-2" (click)="switchMode('signin')">
                Back to Sign In
              </button>
            }
          }
          </div>
        </div>
      </main>
    </div>

    <!-- Google OAuth Account Picker Modal -->
    @if (googlePickerMode(); as gMode) {
      <div class="bz-overlay bz-overlay--center" role="dialog" aria-modal="true" (click)="googlePickerMode.set(null)">
        <div class="bz-modal" style="width: min(460px, 100%);" (click)="$event.stopPropagation()">
          <div class="bz-modal-head">
            <div class="flex-row">
              <strong>Choose a Google Account</strong>
            </div>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="googlePickerMode.set(null)">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-modal-body">
            <p class="text-xs text-muted mb-3">
              to continue to <strong>BuildZync Contractor Suite</strong>
            </p>

            <div style="display: grid; gap: 8px;" class="mb-4">
              <button type="button" class="bz-demo-pill" (click)="selectGoogleAccount('nimal.perera@apexbuild.lk', 'Eng. Nimal Perera')">
                <div>
                  <strong>Eng. Nimal Perera</strong>
                  <div class="text-xs text-muted">nimal.perera&#64;apexbuild.lk · Contractor PM</div>
                </div>
                <span class="bz-badge bz-badge--orange">Verified</span>
              </button>
              <button type="button" class="bz-demo-pill" (click)="selectGoogleAccount('tharindu.silva@apexbuild.lk', 'S. Tharindu Silva')">
                <div>
                  <strong>S. Tharindu Silva</strong>
                  <div class="text-xs text-muted">tharindu.silva&#64;apexbuild.lk · Site Supervisor</div>
                </div>
                <span class="bz-badge bz-badge--info">Site Staff</span>
              </button>
            </div>

            <div class="bz-divider">OR USE ANOTHER GOOGLE WORKSPACE EMAIL</div>
            <div class="bz-field">
              <label class="bz-label text-xs">Google Email Address</label>
              <input class="bz-input" [(ngModel)]="customGoogleEmail" placeholder="founder@yourcompany.lk" />
            </div>
            @if (gMode === 'register') {
              <div class="bz-field">
                <label class="bz-label text-xs">Company Name (For New Firm Setup)</label>
                <input class="bz-input" [(ngModel)]="customGoogleCompany" placeholder="Serendib Builders (Pvt) Ltd" />
              </div>
            }
            <button
              type="button"
              class="bz-btn bz-btn-primary w-full"
              (click)="selectGoogleAccount(customGoogleEmail, '', customGoogleCompany)"
            >
              Continue with Selected Google Account
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class AuthWorkspaceComponent implements OnInit, OnDestroy {
  private readonly auth = inject(MockAuthService);
  private readonly store = inject(BuildZyncStoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private otpTimerHandle: ReturnType<typeof setInterval> | null = null;

  readonly mode = signal<'signin' | 'register' | 'otp' | 'reset' | 'forcePasswordChange'>('signin');
  readonly errorMsg = signal('');
  readonly infoMsg = signal('');
  readonly inviteToken = signal<string | null>(null);
  readonly loadedInvite = signal<StaffInvitation | null>(null);

  readonly showLoginPw = signal(false);
  readonly showRegPw = signal(false);
  readonly showInvitePw = signal(false);
  readonly showResetPw = signal(false);
  readonly showForcePw = signal(false);
  readonly googlePickerMode = signal<'signin' | 'register' | null>(null);
  readonly resetCodeSent = signal(false);
  readonly editingOtpEmail = signal(false);
  readonly otpCooldown = signal(0);
  readonly pendingForceChangeUserId = signal<string | null>(null);
  readonly pendingForceChangeEmail = signal('');

  forceNewPw = '';
  forceConfirmPw = '';

  loginEmail = 'nimal.perera@apexbuild.lk';
  loginPassword = 'demo-password';
  rememberDevice = true;

  regName = '';
  regEmail = '';
  regPhone = '+94 77 500 1000';
  regLegalName = '';
  regDistrict = 'Colombo';
  regPassword = '';
  regConfirmPassword = '';

  otpEmail = '';
  otpDigits: string[] = ['', '', '', '', '', ''];

  resetEmail = '';
  resetOtp = '123456';
  resetNewPw = '';
  resetConfirmPw = '';

  customGoogleEmail = 'director@serendibbuilders.lk';
  customGoogleCompany = 'Serendib Builders (Pvt) Ltd';

  inviteFullName = '';
  invitePhone = '';
  invitePassword = '';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((qp) => {
      const m = qp.get('mode');
      if (m === 'register' || m === 'signin' || m === 'otp' || m === 'reset') {
        this.mode.set(m);
        if (m === 'otp') this.startOtpTimer();
      }
      const prefillEmail = qp.get('email');
      if (prefillEmail) {
        this.loginEmail = prefillEmail;
        this.loginPassword = '';
      }
    });
    this.route.paramMap.subscribe((params) => {
      const token = params.get('token');
      this.inviteToken.set(token);
      if (token) {
        const inv = this.auth.getStaffInviteByToken(token);
        this.loadedInvite.set(inv);
        if (inv) {
          this.inviteFullName = inv.inviteeName;
          this.invitePhone = inv.inviteePhone;
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.otpTimerHandle) clearInterval(this.otpTimerHandle);
  }

  switchMode(next: 'signin' | 'register' | 'otp' | 'reset'): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    this.mode.set(next);
    if (next === 'otp') {
      this.editingOtpEmail.set(false);
      this.startOtpTimer();
    }
  }

  goToReset(): void {
    this.resetEmail = this.loginEmail;
    this.resetCodeSent.set(false);
    this.switchMode('reset');
  }

  quickDemo(userId: string): void {
    this.auth.switchDemoPersona(userId, false);
  }

  openGooglePicker(m: 'signin' | 'register'): void {
    this.errorMsg.set('');
    this.googlePickerMode.set(m);
  }

  selectGoogleAccount(email: string, fullName?: string, legalName?: string): void {
    const res = this.auth.continueWithGoogle(email, fullName, legalName);
    this.googlePickerMode.set(null);
    if (!res.ok) {
      if (res.redirectTo) {
        void this.router.navigateByUrl(res.redirectTo);
        return;
      }
      this.errorMsg.set(res.error || 'Google authentication failed.');
      return;
    }
    if (res.redirectTo) {
      void this.router.navigateByUrl(res.redirectTo);
    }
  }

  submitSignIn(): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    const res = this.auth.signInContractor(this.loginEmail, this.loginPassword);
    if (res.redirectTo) {
      void this.router.navigateByUrl(res.redirectTo);
      return;
    }
    if (res.requiresOtp) {
      this.otpEmail = this.loginEmail;
      this.otpDigits = ['', '', '', '', '', ''];
      this.editingOtpEmail.set(false);
      this.mode.set('otp');
      this.startOtpTimer();
      this.infoMsg.set('Account requires OTP verification. Confirm the 6-digit code below.');
      return;
    }
    if (res.requiresPasswordChange && res.userId) {
      this.pendingForceChangeUserId.set(res.userId);
      this.pendingForceChangeEmail.set(this.loginEmail.trim().toLowerCase());
      this.forceNewPw = '';
      this.forceConfirmPw = '';
      this.mode.set('forcePasswordChange');
      this.infoMsg.set(
        'Temporary password accepted. Please set a new personal password to activate your account.',
      );
      return;
    }
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Sign in failed.');
      return;
    }
    if (res.redirectTo) {
      void this.router.navigateByUrl(res.redirectTo);
    }
  }

  submitForcePasswordChange(): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    const uid = this.pendingForceChangeUserId();
    if (!uid) {
      this.mode.set('signin');
      return;
    }
    const res = this.auth.completeFirstLoginPasswordChange(uid, this.forceNewPw, this.forceConfirmPw);
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Could not update password.');
      return;
    }
    this.pendingForceChangeUserId.set(null);
    if (res.redirectTo) {
      void this.router.navigateByUrl(res.redirectTo);
    }
  }

  submitRegister(): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    if (this.regPassword.trim().length < 6) {
      this.errorMsg.set('Create a password of at least 6 characters.');
      return;
    }
    if (this.regPassword !== this.regConfirmPassword) {
      this.errorMsg.set('Password and Confirm Password do not match.');
      return;
    }
    const res = this.auth.registerContractorCompany({
      fullName: this.regName,
      email: this.regEmail,
      phone: this.regPhone || '+94 77 500 1000',
      legalName: this.regLegalName,
      district: this.regDistrict,
    });
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Registration error.');
      return;
    }
    this.otpEmail = this.regEmail;
    this.otpDigits = ['', '', '', '', '', ''];
    this.editingOtpEmail.set(false);
    this.mode.set('otp');
    this.startOtpTimer();
    this.infoMsg.set('Verification code dispatched to your work email.');
  }

  startOtpTimer(): void {
    if (this.otpTimerHandle) clearInterval(this.otpTimerHandle);
    this.otpCooldown.set(45);
    this.otpTimerHandle = setInterval(() => {
      const next = this.otpCooldown() - 1;
      this.otpCooldown.set(Math.max(0, next));
      if (next <= 0 && this.otpTimerHandle) {
        clearInterval(this.otpTimerHandle);
        this.otpTimerHandle = null;
      }
    }, 1000);
  }

  onOtpDigitInput(idx: number, val: string, inputEl?: HTMLInputElement): void {
    const clean = val.replace(/\D/g, '').slice(-1);
    this.otpDigits[idx] = clean;
    if (clean && inputEl) {
      const row = inputEl.closest('.bz-otp-row');
      const boxes = row?.querySelectorAll<HTMLInputElement>('.bz-otp-box');
      if (boxes && idx < boxes.length - 1) {
        boxes[idx + 1].focus();
      }
    }
  }

  onOtpKeyDown(idx: number, ev: KeyboardEvent): void {
    if (ev.key === 'Backspace' && !this.otpDigits[idx] && idx > 0) {
      const target = ev.target as HTMLInputElement;
      const row = target.closest('.bz-otp-row');
      const boxes = row?.querySelectorAll<HTMLInputElement>('.bz-otp-box');
      if (boxes) {
        boxes[idx - 1].focus();
      }
    }
  }

  onOtpPaste(ev: ClipboardEvent): void {
    const text = ev.clipboardData?.getData('text') ?? '';
    const digits = text.replace(/\D/g, '').slice(0, 6);
    if (!digits) return;
    ev.preventDefault();
    for (let i = 0; i < 6; i++) {
      this.otpDigits[i] = digits[i] ?? '';
    }
    const container = ev.currentTarget as HTMLElement | null;
    const boxes = container?.querySelectorAll<HTMLInputElement>('.bz-otp-box');
    if (boxes?.length) {
      const targetIdx = Math.min(digits.length, 6) - 1;
      boxes[Math.max(0, targetIdx)]?.focus();
    }
  }

  fillDemoOtp(): void {
    this.errorMsg.set('');
    this.otpDigits = ['1', '2', '3', '4', '5', '6'];
  }

  resendOtp(): void {
    this.errorMsg.set('');
    this.startOtpTimer();
    this.infoMsg.set(`Fresh 6-digit verification code dispatched to ${this.otpEmail || 'kamal@summitbuild.lk'}.`);
  }

  submitOtp(): void {
    this.errorMsg.set('');
    const targetEmail = (this.otpEmail || 'kamal@summitbuild.lk').trim();
    const code = this.otpDigits.join('');
    if (code.length < 6) {
      this.errorMsg.set('Please enter all 6 digits of your verification code.');
      return;
    }
    const res = this.auth.verifyContractorOtp(targetEmail, code);
    if (!res.ok) {
      this.errorMsg.set(res.error || 'OTP invalid.');
      return;
    }
    if (res.redirectTo) void this.router.navigateByUrl(res.redirectTo);
  }

  sendResetCode(): void {
    this.errorMsg.set('');
    this.infoMsg.set('');
    const res = this.auth.requestPasswordReset(this.resetEmail);
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Could not locate account.');
      return;
    }
    this.resetCodeSent.set(true);
    this.infoMsg.set(`6-digit recovery code sent to ${this.resetEmail} (Code: 123456).`);
  }

  completeReset(): void {
    this.errorMsg.set('');
    if (this.resetNewPw !== this.resetConfirmPw) {
      this.errorMsg.set('New password and confirmation do not match.');
      return;
    }
    const res = this.auth.completePasswordReset(this.resetEmail, this.resetOtp, this.resetNewPw);
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Could not update password.');
      return;
    }
    this.loginEmail = this.resetEmail;
    this.mode.set('signin');
    this.infoMsg.set('Password updated cleanly! Sign in with your new credentials.');
  }

  acceptInvite(): void {
    const token = this.inviteToken();
    if (!token) return;
    this.errorMsg.set('');
    const res = this.auth.acceptStaffInvitation({
      token,
      fullName: this.inviteFullName,
      phone: this.invitePhone,
      password: this.invitePassword,
      activateNow: true,
    });
    if (!res.ok) {
      this.errorMsg.set(res.error || 'Could not accept invitation.');
      return;
    }
    if (res.redirectTo) void this.router.navigateByUrl(res.redirectTo);
  }
}
