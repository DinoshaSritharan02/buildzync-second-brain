import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BuildZyncStoreService } from '../../data/buildzync-store.service';
import { MockAuthService } from '../../mock-api/mock-auth.service';
import { Organisation } from '../../data/models';
import { BzIconComponent } from '../../shared/bz-icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, BzIconComponent, StatusBadgeComponent],
  template: `
    <!-- Sticky Glass Navbar -->
    <header class="lp-nav bz-glass">
      <div class="lp-container lp-nav-inner">
        <a routerLink="/" class="lp-brand">
          <span class="lp-logo-pill">
            <img src="/assets/brand/buildzync_logo.png" alt="BuildZync Logo" style="height: 26px; width: auto;" />
          </span>
        </a>

        <nav class="lp-links" aria-label="Landing Navigation">
          <a href="#why-buildzync" class="lp-link">Why BuildZync</a>
          <a href="#top-contractors" class="lp-link">Top Contractors</a>
          <a href="#how-it-works" class="lp-link">Mobile App</a>
        </nav>

        <div class="flex-row">
          @if (store.isAuthenticated()) {
            <a [routerLink]="workspaceHome()" class="bz-btn bz-btn-navy bz-btn-sm">
              Open Dashboard
            </a>
            <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="auth.signOut(false)">
              Sign Out
            </button>
          } @else {
            <a routerLink="/auth" [queryParams]="{ mode: 'signin' }" class="bz-btn bz-btn-secondary">
              Sign In
            </a>
            <a routerLink="/auth" [queryParams]="{ mode: 'register' }" class="bz-btn bz-btn-primary">
              Sign Up Free
            </a>
          }
        </div>
      </div>
    </header>

    <!-- Hero Section -->
    <section class="lp-hero">
      <div class="lp-glow lp-glow--orange"></div>
      <div class="lp-glow lp-glow--blue"></div>

      <div class="lp-container lp-hero-grid">
        <div class="lp-hero-copy">
          <span class="lp-eyebrow">
            <app-bz-icon name="shield" [size]="15" />
            Sri Lanka's Trusted Construction Collaboration Platform
          </span>
          <h1 class="lp-h1">
            Build With <span class="lp-accent">Total Clarity</span>. Connect Homeowners & Verified Contractors.
          </h1>
          <p class="lp-lead">
            Explore top Sri Lankan builders, compare itemized BOQs transparently, and follow real-time site photos,
            variations, and milestone payments from foundation to handover.
          </p>

          <div class="flex-row mb-4">
            <button type="button" class="bz-btn bz-btn-primary bz-btn-touch" (click)="openConnectModal(null)">
              <app-bz-icon name="download" [size]="16" /> Download Our Mobile App
            </button>
            <a href="#top-contractors" class="bz-btn bz-btn-navy bz-btn-touch">
              Explore Top Contractors
            </a>
            <a routerLink="/auth" [queryParams]="{ mode: 'register' }" class="bz-btn bz-btn-secondary bz-btn-touch">
              Contractor Sign Up
            </a>
          </div>

          <div class="lp-stats-row">
            <div class="lp-stat">
              <strong>4.8 ★</strong>
              <span>Top Contractor Rating</span>
            </div>
            <div class="lp-stat">
              <strong>97%</strong>
              <span>Avg On-Time Handover</span>
            </div>
            <div class="lp-stat">
              <strong>Islandwide</strong>
              <span>Multi-Province Network</span>
            </div>
          </div>
        </div>

        <!-- Hero Visual Collage with Floating Shine Cards -->
        <div class="lp-hero-visual">
          <div class="lp-hero-main-img">
            <img src="/assets/images/phase1/hero_villa.png" alt="Sri Lankan Modern Architectural Villa" />
          </div>
          <div class="lp-hero-sub-img">
            <img src="/assets/images/phase1/portfolio_1.png" alt="Luxury Interior Construction" />
          </div>

          <div class="lp-float-card lp-float-top bz-glass">
            <div class="lp-float-icon" style="background: var(--bz-success-soft); color: var(--bz-success);">
              <app-bz-icon name="check" [size]="16" />
            </div>
            <div>
              <div style="font-weight: 800; font-size: 13px; color: var(--bz-navy);">CIDA CS-1 Verified</div>
              <div class="text-xs text-muted">ROC & CIDA Certificates Checked</div>
            </div>
          </div>

          <div class="lp-float-card lp-float-bottom bz-glass">
            <div class="lp-float-icon" style="background: var(--bz-orange-soft); color: var(--bz-orange-hover);">
              <app-bz-icon name="chart" [size]="16" />
            </div>
            <div>
              <div style="font-weight: 800; font-size: 13px; color: var(--bz-navy);">Live Milestone Sync</div>
              <div class="text-xs text-muted">Site Photos & Owner Sign-Off</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose BuildZync Section -->
    <section id="why-buildzync" class="lp-section" style="background: #FFFFFF;">
      <div class="lp-container">
        <div class="lp-section-head">
          <span class="bz-badge bz-badge--orange">Why Choose BuildZync</span>
          <h2 class="lp-h2">Built for How Real Construction Sites Actually Operate</h2>
          <p class="lp-sub">
            Replace fragmented spreadsheets and buried chat threads with purpose-built tools designed for Sri Lankan building projects.
          </p>
        </div>

        <div class="bz-grid bz-grid-3">
          <div class="bz-card bz-hover-lift">
            <div class="lp-feat-icon" style="background: var(--bz-orange-soft); color: var(--bz-orange-hover);">
              <app-bz-icon name="shield" [size]="22" />
            </div>
            <h3 class="lp-h3">Verified CIDA & Corporate Credentials</h3>
            <p class="text-sm text-muted">
              Contracting firms submit Business Registrar and CIDA grade documents for verification before listing on our directory.
            </p>
          </div>

          <div class="bz-card bz-hover-lift">
            <div class="lp-feat-icon" style="background: var(--bz-info-soft); color: var(--bz-blue-dark);">
              <app-bz-icon name="tender" [size]="22" />
            </div>
            <h3 class="lp-h3">Fair Structured BOQ Quotes</h3>
            <p class="text-sm text-muted">
              Undetermined items stay clearly marked as Unpriced rather than hidden zeros, keeping bid comparisons honest and fair.
            </p>
          </div>

          <div class="bz-card bz-hover-lift">
            <div class="lp-feat-icon" style="background: var(--bz-success-soft); color: var(--bz-success);">
              <app-bz-icon name="hardhat" [size]="22" />
            </div>
            <h3 class="lp-h3">Dedicated Project Execution Teams</h3>
            <p class="text-sm text-muted">
              Real-time site logs, engineering RFIs, quality inspections, and verified material deliveries stay synchronized in one place.
            </p>
          </div>

          <div class="bz-card bz-hover-lift">
            <div class="lp-feat-icon" style="background: var(--bz-warning-soft); color: var(--bz-warning);">
              <app-bz-icon name="wallet" [size]="22" />
            </div>
            <h3 class="lp-h3">3-Category Claim Breakdown</h3>
            <p class="text-sm text-muted">
              Separate Planned Contract Base, Approved Variation Extras, and Site Contingency with clear reasons and payment tracking.
            </p>
          </div>

          <div class="bz-card bz-hover-lift">
            <div class="lp-feat-icon" style="background: var(--bz-info-soft); color: var(--bz-info);">
              <app-bz-icon name="alert" [size]="22" />
            </div>
            <h3 class="lp-h3">Accountable Issue Sign-Off</h3>
            <p class="text-sm text-muted">
              Site concerns include evidence photos and solution threads, closing only after mutual homeowner and builder confirmation.
            </p>
          </div>

          <div class="bz-card bz-hover-lift">
            <div class="lp-feat-icon" style="background: var(--bz-navy-soft); color: var(--bz-navy);">
              <app-bz-icon name="file" [size]="22" />
            </div>
            <h3 class="lp-h3">Digital As-Built Handover</h3>
            <p class="text-sm text-muted">
              Receive complete warranty manuals, structural as-built drawings, and defect closeout packs inside your permanent archive.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Current Best Contractor Profiles Showcase -->
    <section id="top-contractors" class="lp-section">
      <div class="lp-container">
        <div class="mb-4">
          <span class="bz-badge bz-badge--info mb-2">Featured Directory</span>
          <h2 class="lp-h2" style="margin-bottom: 4px;">Top Rated & Verified Sri Lankan Contractors</h2>
          <p class="text-sm text-muted" style="margin: 0;">
            Explore verified residential, eco-villa, commercial & renovation specialists. Inspect their past builds and connect through our Mobile App.
          </p>
        </div>

        <div class="bz-tabs">
          @for (cat of categoryFilters; track cat) {
            <button type="button" class="bz-tab" [class.is-active]="selectedCat() === cat" (click)="selectedCat.set(cat)">
              {{ cat }}
            </button>
          }
        </div>

        <div class="bz-grid bz-grid-3">
          @for (org of filteredContractors(); track org.id) {
            <article class="bz-card lp-org-card bz-hover-lift">
              <div class="lp-org-cover">
                <img [src]="coverFor(org)" [alt]="org.legalName" />
                <div class="lp-org-badge-wrap">
                  <app-status-badge [status]="org.verificationState" />
                </div>
              </div>

              <div class="flex-between mb-2">
                <span class="bz-badge bz-badge--neutral">{{ org.cidaGrade }}</span>
                <span class="text-xs font-bold" style="color: var(--bz-orange-hover);">
                  ★ {{ org.ratingAvg.toFixed(1) }} ({{ org.reviewCount }} reviews)
                </span>
              </div>

              <h3 style="margin: 0 0 4px; font-size: 17px; color: var(--bz-navy);">{{ org.legalName }}</h3>
              <div class="text-xs text-muted mb-2">{{ org.locationSummary }}</div>
              <p class="text-xs text-muted" style="min-height: 48px;">{{ org.bio }}</p>

              <div class="lp-org-metrics">
                <div>
                  <strong>{{ org.experienceYears }} Yrs</strong>
                  <span>Experience</span>
                </div>
                <div>
                  <strong>{{ org.onTimeRatePct }}%</strong>
                  <span>On-Time Rate</span>
                </div>
                <div>
                  <strong>{{ org.serviceDistricts.length }}</strong>
                  <span>Districts</span>
                </div>
              </div>

              <div class="flex-row mt-3 mb-3">
                @for (sc of org.serviceCategories.slice(0, 3); track sc) {
                  <span class="bz-badge bz-badge--orange">{{ sc }}</span>
                }
              </div>

              <div class="flex-between" style="margin-top: auto;">
                <button type="button" class="bz-btn bz-btn-secondary bz-btn-sm" (click)="inspectOrg.set(org)">
                  Inspect Portfolio
                </button>
                <button type="button" class="bz-btn bz-btn-primary bz-btn-sm" (click)="openConnectModal(org)">
                  Connect
                </button>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- Owner Mobile App Promotion Banner -->
    <section id="how-it-works" class="lp-section" style="background: #FFFFFF;">
      <div class="lp-container">
        <div class="lp-cta-banner">
          <div>
            <span class="bz-badge bz-badge--orange mb-2">BuildZync Mobile App for Project Owners</span>
            <h2 style="margin: 0 0 8px; color: #FFFFFF; font-size: 26px;">
              Found a Contractor You Trust? Connect Instantly Inside Our Mobile App.
            </h2>
            <p style="margin: 0; color: #CBD5E1; max-width: 620px; font-size: 14px;">
              Homeowners and developers use the BuildZync Mobile App to launch tenders, send direct contractor requests,
              approve site milestones, and track every LKR claim from start to finish.
            </p>
          </div>
          <div class="flex-row">
            <button type="button" class="bz-btn bz-btn-primary bz-btn-touch" (click)="openConnectModal(null)">
              <app-bz-icon name="download" [size]="16" /> Download Our Mobile App
            </button>
            <a routerLink="/auth" [queryParams]="{ mode: 'signin' }" class="bz-btn bz-btn-secondary bz-btn-touch">
              Contractor Web Sign In
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Modern Footer -->
    <footer class="lp-footer">
      <div class="lp-container lp-footer-grid">
        <div>
          <img src="/assets/brand/buildzync_logo.png" alt="BuildZync" style="height: 30px; margin-bottom: 12px;" />
          <p class="text-xs" style="color: #94A3B8; max-width: 300px; line-height: 1.6;">
            Sri Lanka's modern digital construction collaboration suite connecting Project Owners with verified contracting firms.
          </p>
        </div>

        <div>
          <h4 class="lp-foot-title">Explore & Connect</h4>
          <ul class="lp-foot-list">
            <li><a href="#top-contractors">Browse Top Contractors</a></li>
            <li><a href="#why-buildzync">Why Choose BuildZync</a></li>
            <li>
              <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #CBD5E1; padding: 0; min-height: auto;" (click)="openConnectModal(null)">
                Download Our Mobile App
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="lp-foot-title">For Contractors</h4>
          <ul class="lp-foot-list">
            <li><a routerLink="/auth" [queryParams]="{ mode: 'signin' }">Contractor & Site Team Sign In</a></li>
            <li><a routerLink="/auth" [queryParams]="{ mode: 'register' }">Register Your Contracting Firm</a></li>
          </ul>
        </div>

        <div>
          <h4 class="lp-foot-title">Active Provinces</h4>
          <ul class="lp-foot-list">
            <li>Western (Colombo, Dehiwala, Gampaha)</li>
            <li>Central (Kandy, Peradeniya)</li>
            <li>North Western (Kurunegala)</li>
            <li>Southern & Northern (Galle, Jaffna)</li>
          </ul>
        </div>
      </div>
      <div class="lp-container lp-foot-bottom">
        <span>© 2026 BuildZync Construction Platform. All rights reserved.</span>
        <span>Built for Residential, Commercial & Renovation Excellence</span>
      </div>
    </footer>

    <!-- Contractor Portfolio Inspection Modal -->
    @if (inspectOrg(); as org) {
      <div class="bz-overlay bz-overlay--center" (click)="inspectOrg.set(null)">
        <div class="bz-modal bz-modal-lg" (click)="$event.stopPropagation()">
          <div class="bz-modal-head">
            <div class="flex-row">
              <app-bz-icon name="building" [size]="18" />
              <div>
                <strong>{{ org.legalName }}</strong>
                <div class="text-xs" style="opacity: 0.8;">{{ org.cidaGrade }} · {{ org.locationSummary }}</div>
              </div>
            </div>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="inspectOrg.set(null)">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-modal-body">
            <div class="flex-between mb-3">
              <app-status-badge [status]="org.verificationState" />
              <span class="text-xs font-bold">{{ org.verifiedScopeLabel }}</span>
            </div>
            <p class="text-sm mb-3">{{ org.bio }}</p>
            <h4 style="margin: 0 0 10px;">Showcase Portfolio Builds</h4>
            <div class="bz-grid bz-grid-2">
              @for (item of org.portfolio; track item.id) {
                <div class="bz-card-compact">
                  <img [src]="item.imageUrl" [alt]="item.title" style="width: 100%; height: 140px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" />
                  <strong>{{ item.title }}</strong>
                  <div class="text-xs text-muted">{{ item.category }} · {{ item.size }} · {{ item.year }}</div>
                  <p class="text-xs mt-2">{{ item.description }}</p>
                </div>
              } @empty {
                <div class="text-xs text-muted">Showcase portfolio photos being updated by contractor.</div>
              }
            </div>
          </div>
          <div class="bz-modal-foot">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="inspectOrg.set(null)">Close</button>
            <button type="button" class="bz-btn bz-btn-primary" (click)="switchToConnectModal(org)">
              Connect via Mobile App
            </button>
          </div>
        </div>
      </div>
    }

    <!-- Download Our Mobile App Modal (Triggered by Connect CTA) -->
    @if (mobileModalOpen()) {
      <div class="bz-overlay bz-overlay--center" role="dialog" aria-modal="true" (click)="closeConnectModal()">
        <div class="bz-modal" (click)="$event.stopPropagation()">
          <div class="bz-modal-head">
            <div class="flex-row">
              <app-bz-icon name="download" [size]="18" />
              <strong>Download Our Mobile App</strong>
            </div>
            <button type="button" class="bz-btn bz-btn-ghost bz-btn-sm" style="color: #fff;" (click)="closeConnectModal()">
              <app-bz-icon name="x" [size]="18" />
            </button>
          </div>
          <div class="bz-modal-body">
            @if (selectedConnectOrg(); as target) {
              <div class="bz-banner bz-banner--info mb-3">
                <app-bz-icon name="building" [size]="18" />
                <div class="text-sm">
                  Ready to connect with <strong>{{ target.legalName }}</strong>?
                  Download the <strong>BuildZync Owner Mobile App</strong> to send a direct project request or invite them to tender.
                </div>
              </div>
            } @else {
              <p class="text-sm mb-3">
                Download the <strong>BuildZync Owner Mobile App</strong> to connect with verified Sri Lankan contractors,
                compare itemized BOQ quotes, monitor milestone site photos, and approve variations from your phone.
              </p>
            }

            <div class="bz-grid bz-grid-2 mb-3">
              <div class="bz-card-compact" style="text-align: center; background: var(--bz-surface-muted);">
                <strong style="display: block; color: var(--bz-navy);">Android Mobile App</strong>
                <div class="text-xs text-muted mb-3">Android 9.0+ · BuildZync Owner</div>
                <button type="button" class="bz-btn bz-btn-primary w-full" (click)="triggerMobileDownload('Android APK')">
                  <app-bz-icon name="download" [size]="15" /> Download Android App
                </button>
              </div>
              <div class="bz-card-compact" style="text-align: center; background: var(--bz-surface-muted);">
                <strong style="display: block; color: var(--bz-navy);">iOS App Store</strong>
                <div class="text-xs text-muted mb-3">iPhone & iPad · BuildZync Owner</div>
                <button type="button" class="bz-btn bz-btn-navy w-full" (click)="triggerMobileDownload('iOS App Store')">
                  <app-bz-icon name="download" [size]="15" /> Get iOS App
                </button>
              </div>
            </div>

            <div class="bz-card-compact flex-between" style="background: var(--bz-orange-soft); border-color: var(--bz-orange-border);">
              <div class="text-xs">
                <strong>Direct Connection Inside Mobile App</strong>
                <div class="text-muted">Create your project once and invite contractors via Tender Comparison or Direct 1-on-1 Selection.</div>
              </div>
            </div>
          </div>
          <div class="bz-modal-foot">
            <button type="button" class="bz-btn bz-btn-secondary" (click)="closeConnectModal()">Close</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .lp-nav { position: sticky; top: 0; z-index: 60; border-bottom: 1px solid var(--bz-border); }
      .lp-nav-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 70px; }
      .lp-links { display: flex; align-items: center; gap: 22px; }
      .lp-link { font-size: 13.5px; font-weight: 600; color: var(--bz-text-secondary); transition: color 0.15s; }
      .lp-link:hover { color: var(--bz-orange); }
      .lp-hero { position: relative; overflow: hidden; padding: 56px 0 64px; }
      .lp-hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 40px; align-items: center; }
      .lp-stats-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; padding-top: 18px; border-top: 1px solid var(--bz-border); }
      .lp-stat strong { display: block; font-size: 20px; font-weight: 800; color: var(--bz-navy); }
      .lp-stat span { font-size: 12px; color: var(--bz-text-muted); }
      .lp-hero-visual { position: relative; min-height: 410px; }
      .lp-hero-main-img { border-radius: 18px; overflow: hidden; box-shadow: var(--bz-shadow-lg); border: 4px solid #fff; height: 340px; }
      .lp-hero-main-img img, .lp-hero-sub-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .lp-hero-sub-img {
        position: absolute; bottom: 0; right: 12px; width: 48%; height: 150px; border-radius: 14px;
        overflow: hidden; border: 4px solid #fff; box-shadow: var(--bz-shadow-lg);
      }
      .lp-float-card {
        position: absolute; display: flex; align-items: center; gap: 10px; padding: 10px 14px;
        border-radius: 12px; border: 1px solid rgba(255,255,255,0.8); box-shadow: var(--bz-shadow-md);
        animation: bzFloatSlow 5s ease-in-out infinite;
      }
      .lp-float-top { top: 18px; left: -16px; }
      .lp-float-bottom { bottom: 26px; left: 10px; animation-delay: 1.6s; }
      .lp-float-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
      .lp-section { padding: 64px 0; }
      .lp-section-head { text-align: center; max-width: 680px; margin: 0 auto 38px; }
      .lp-h2 { font-size: 28px; font-weight: 800; color: var(--bz-navy); margin: 10px 0 8px; letter-spacing: -0.02em; }
      .lp-h3 { margin: 12px 0 6px; font-size: 16px; font-weight: 700; color: var(--bz-navy); }
      .lp-sub { margin: 0; color: var(--bz-text-secondary); font-size: 14.5px; }
      .lp-feat-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
      .lp-org-card { display: flex; flex-direction: column; }
      .lp-org-cover { position: relative; height: 158px; border-radius: 12px; overflow: hidden; margin-bottom: 14px; }
      .lp-org-cover img { width: 100%; height: 100%; object-fit: cover; }
      .lp-org-badge-wrap { position: absolute; top: 10px; right: 10px; }
      .lp-org-metrics {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 10px;
        background: var(--bz-surface-muted); border-radius: 10px; text-align: center;
      }
      .lp-org-metrics strong { display: block; font-size: 14px; color: var(--bz-navy); }
      .lp-org-metrics span { font-size: 11px; color: var(--bz-text-muted); }
      .lp-cta-banner {
        background: linear-gradient(135deg, #111827 0%, #1F2937 100%);
        border-radius: 20px; padding: 34px; display: flex; align-items: center; justify-content: space-between;
        gap: 24px; flex-wrap: wrap; box-shadow: var(--bz-shadow-lg);
      }
      .lp-footer { background: #111827; color: #CBD5E1; padding: 48px 0 24px; }
      .lp-footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 28px; padding-bottom: 32px; border-bottom: 1px solid rgba(255,255,255,0.1); }
      .lp-foot-title { margin: 0 0 12px; color: #fff; font-size: 13.5px; }
      .lp-foot-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; font-size: 12.5px; color: #94A3B8; }
      .lp-foot-list a { color: #CBD5E1; }
      .lp-foot-list a:hover { color: var(--bz-orange); }
      .lp-foot-bottom { padding-top: 18px; display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-size: 12px; color: #64748B; }
      @media (max-width: 960px) {
        .lp-links { display: none; }
        .lp-hero-grid { grid-template-columns: 1fr; }
        .lp-footer-grid { grid-template-columns: repeat(2, 1fr); }
      }
      @media (max-width: 600px) {
        .lp-footer-grid { grid-template-columns: 1fr; }
        .lp-float-top { left: 8px; }
      }
    `,
  ],
})
export class LandingPageComponent {
  readonly store = inject(BuildZyncStoreService);
  readonly auth = inject(MockAuthService);
  readonly router = inject(Router);

  readonly categoryFilters = ['All Profiles', 'Residential', 'Eco Villas', 'Renovations', 'Commercial'];
  readonly selectedCat = signal('All Profiles');
  readonly inspectOrg = signal<Organisation | null>(null);
  readonly mobileModalOpen = signal(false);
  readonly selectedConnectOrg = signal<Organisation | null>(null);

  readonly organisations = computed(() => this.store.state().organisations);

  readonly filteredContractors = computed(() => {
    const cat = this.selectedCat();
    return this.organisations().filter(
      (o) => cat === 'All Profiles' || o.serviceCategories.includes(cat),
    );
  });

  readonly workspaceHome = computed(() => {
    const u = this.store.currentUser();
    return u ? this.auth.routeForUser(u) : '/auth';
  });

  coverFor(org: Organisation): string {
    if (org.portfolio.length > 0 && org.portfolio[0].imageUrl) {
      return org.portfolio[0].imageUrl;
    }
    if (org.id.includes('ceylon')) return '/assets/images/phase1/portfolio_2.png';
    return '/assets/images/phase1/portfolio_3.png';
  }

  openConnectModal(org: Organisation | null): void {
    this.selectedConnectOrg.set(org);
    this.mobileModalOpen.set(true);
  }

  switchToConnectModal(org: Organisation): void {
    this.inspectOrg.set(null);
    this.openConnectModal(org);
  }

  closeConnectModal(): void {
    this.mobileModalOpen.set(false);
    this.selectedConnectOrg.set(null);
  }

  triggerMobileDownload(platform: string): void {
    const targetName = this.selectedConnectOrg()?.legalName;
    this.store.showToast(
      'success',
      `BuildZync ${platform} Link Ready`,
      targetName
        ? `Install the BuildZync Owner Mobile App to connect directly with ${targetName}.`
        : `Install the BuildZync Owner Mobile App on your phone to invite contractors and track builds.`,
    );
  }
}
