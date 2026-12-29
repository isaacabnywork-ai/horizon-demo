/**
 * Maris Horizon — Public Website Renderer & Interactive Logic
 * Smart, visual, de-cluttered design synced live with admin.html.
 */

(function () {
  'use strict';

  let cms = window.MarisCMS.loadCMSData();
  let activeTabId = 'energy-efficiency';
  let activePostFilter = 'All';
  let activeCoreValueIdx = 0;
  let activeNjordSvcIdx = 0;

  const VALUE_ICONS = [
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m13 2-2 2.5h3L12 7"/><path d="M10 14v-3"/><path d="M14 14v-3"/><path d="M11 19c-1.7 0-3-1.3-3-3v-2h8v2c0 1.7-1.3 3-3 3Z"/><path d="M12 22v-3"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>'
  ];

  const PILLAR_ICONS = [
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
  ];

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const toast = document.getElementById('site-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toast.hidden = true; }, 3600);
  }

  function renderSite() {
    window.MarisCMS.applyThemeVariables(cms.theme);
    document.title = `${cms.brand.name} — ${cms.brand.tagline}`;

    const bar = document.getElementById('wp-frontend-bar');
    if (bar) bar.classList.toggle('is-hidden', cms.brand.adminBarEnabled === false);

    const visMap = {
      hero: 'section-hero',
      missionVision: 'mission-vision',
      initiatives: 'initiatives',
      coreValues: 'core-values',
      news: 'insights',
      partners: 'partners',
      contact: 'contact'
    };
    Object.keys(visMap).forEach((k) => {
      const el = document.getElementById(visMap[k]);
      if (el) el.style.display = cms.visibility && cms.visibility[k] === false ? 'none' : '';
    });

    const setText = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt ?? '';
    };
    setText('brand-initials', cms.brand.logoInitials);
    setText('brand-name', cms.brand.name);
    setText('brand-tagline', cms.brand.tagline);
    setText('brand-name-mobile', cms.brand.name);
    setText('footer-brand-initials', cms.brand.logoInitials);
    setText('footer-brand-name', cms.brand.name);
    setText('footer-brand-tagline', cms.brand.tagline);

    // Hero (auto-highlight "net-zero" or "clean" with Energi gradient pill)
    setText('hero-eyebrow', cms.hero.eyebrow);
    const heroTitleEl = document.getElementById('hero-title');
    if (heroTitleEl) {
      const escapedTitle = esc(cms.hero.title);
      heroTitleEl.innerHTML = escapedTitle.replace(
        /(net-zero|ocean|clean|smart|sustainable)/i,
        '<span class="energi-highlight">$1</span>'
      );
    }
    setText('hero-subtitle', cms.hero.subtitle);
    const pCta = document.getElementById('hero-cta-primary');
    const pCtaTxt = document.getElementById('hero-cta-primary-text');
    if (pCtaTxt) pCtaTxt.textContent = cms.hero.primaryCtaLabel;
    if (pCta) pCta.setAttribute('href', cms.hero.primaryCtaHref || '#initiatives');
    const sCta = document.getElementById('hero-cta-secondary');
    if (sCta) {
      sCta.textContent = cms.hero.secondaryCtaLabel;
      sCta.setAttribute('href', cms.hero.secondaryCtaHref || '#njord-calculator');
    }
    const heroImg = document.getElementById('hero-bg-img');
    if (heroImg && cms.hero.backgroundImage) heroImg.src = cms.hero.backgroundImage;

    const statsGrid = document.getElementById('hero-stats-grid');
    if (statsGrid) {
      statsGrid.innerHTML = (cms.hero.stats || []).map((s) => `
        <div class="hero-stat">
          <strong>${esc(s.value)}</strong>
          <span>${esc(s.label)}</span>
        </div>
      `).join('');
    }

    // Mission & Vision
    setText('mv-section-title', cms.missionVision.sectionTitle);
    setText('mv-section-subtitle', cms.missionVision.sectionSubtitle);
    setText('mission-title', cms.missionVision.missionTitle);
    setText('mission-statement', `“${cms.missionVision.missionStatement}”`);
    setText('mission-support', cms.missionVision.missionSupport);
    setText('vision-title', cms.missionVision.visionTitle);
    setText('vision-statement', `“${cms.missionVision.visionStatement}”`);
    setText('vision-support', cms.missionVision.visionSupport);

    // 4 Strategic Pillars (Compact icon cards with expandable description)
    const pillarsRow = document.getElementById('pillars-row');
    if (pillarsRow) {
      pillarsRow.innerHTML = (cms.pillars || []).map((p, i) => `
        <article class="pillar-item reveal">
          <div class="pillar-item-head">
            <span class="pillar-icon">${PILLAR_ICONS[i % PILLAR_ICONS.length]}</span>
            <span class="pillar-num">0${i + 1}</span>
          </div>
          <h3>${esc(p.title)}</h3>
          <details>
            <summary>Details +</summary>
            <p>${esc(p.description)}</p>
          </details>
        </article>
      `).join('');
    }

    // Initiatives Tabs (+ Njord Scope inside Tab 4)
    renderInitiativesTabs();

    // 8 Core Values — Interactive Visual Tiles + Spotlight Viewer
    renderCoreValuesSpotlight();

    // Posts / Case Studies
    renderPosts();

    // Partners & Testimonials
    const partnersGrid = document.getElementById('partners-grid');
    if (partnersGrid) {
      partnersGrid.innerHTML = (cms.partners || []).map((p) => `
        <div class="partner-tile reveal">
          <strong>${esc(p.name)}</strong>
          <span>${esc(p.tier)}</span>
          <small>${esc(p.sector)}</small>
        </div>
      `).join('');
    }
    const testGrid = document.getElementById('testimonials-grid');
    if (testGrid) {
      testGrid.innerHTML = (cms.testimonials || []).map((t) => `
        <figure class="testimonial-card reveal">
          <blockquote>“${esc(t.quote)}”</blockquote>
          <figcaption class="testimonial-author">
            <strong>${esc(t.author)}</strong>
            <span>${esc(t.role)}</span>
          </figcaption>
        </figure>
      `).join('');
    }

    // Contact & Footer
    const emailEl = document.getElementById('contact-email');
    if (emailEl) {
      emailEl.textContent = cms.settings.email;
      emailEl.href = `mailto:${cms.settings.email}`;
    }
    setText('contact-phone', cms.settings.phone);
    setText('contact-address', cms.settings.address);
    setText('footer-about', cms.settings.footerAbout);
    setText('footer-copyright', cms.settings.copyright);

    initRevealObserver();
  }

  // ==================== CORE VALUES SPOTLIGHT ====================
  function renderCoreValuesSpotlight() {
    const grid = document.getElementById('values-grid');
    const spot = document.getElementById('value-spotlight');
    if (!grid || !spot) return;

    const values = cms.coreValues || [];
    if (!values.length) return;
    if (activeCoreValueIdx >= values.length) activeCoreValueIdx = 0;

    grid.innerHTML = values.map((v, i) => {
      const selected = i === activeCoreValueIdx;
      const num = v.number || String(i + 1).padStart(2, '0');
      return `
        <button
          type="button"
          class="value-tile"
          role="tab"
          aria-selected="${selected}"
          data-val-idx="${i}"
        >
          <div class="value-tile-head">
            <span class="value-tile-icon">${VALUE_ICONS[i % VALUE_ICONS.length]}</span>
            <span class="value-tile-num">${esc(num)}</span>
          </div>
          <h3>${esc(v.title)}</h3>
          <p class="value-tile-short">${esc(v.tagline)}</p>
        </button>
      `;
    }).join('');

    const cur = values[activeCoreValueIdx];
    const curNum = cur.number || String(activeCoreValueIdx + 1).padStart(2, '0');
    spot.innerHTML = `
      <div class="spotlight-badge-box">${esc(curNum)}</div>
      <div class="spotlight-content">
        <p class="spotlight-tagline">${esc(cur.tagline)}</p>
        <h3>${esc(cur.title)}</h3>
        <p>${esc(cur.description)}</p>
      </div>
    `;

    grid.querySelectorAll('.value-tile').forEach((btn) => {
      const select = () => {
        activeCoreValueIdx = Number(btn.dataset.valIdx);
        renderCoreValuesSpotlight();
      };
      btn.addEventListener('click', select);
      btn.addEventListener('mouseenter', select);
    });
  }

  // ==================== NJORD SCOPE ====================
  function renderNjordServicesExplorer(services) {
    if (!services?.length) return '';
    if (activeNjordSvcIdx >= services.length) activeNjordSvcIdx = 0;
    const active = services[activeNjordSvcIdx];

    return `
      <div class="njord-svc-explorer" id="njord-svc-explorer">
        <div class="njord-svc-list" role="tablist" aria-label="Energy efficiency services">
          ${services.map((s, i) => `
            <button type="button" class="njord-svc-btn ${i === activeNjordSvcIdx ? 'is-active' : ''}" data-svc-idx="${i}">
              <span class="svc-num">${esc(s.code)}</span>
              <span class="svc-name">${esc(s.title)}</span>
              <span class="svc-arrow">→</span>
            </button>
          `).join('')}
        </div>
        <div class="njord-svc-detail" id="njord-svc-detail" aria-live="polite">
          <span class="svc-detail-code">Service ${esc(active.code)} / 0${services.length}</span>
          <h5>${esc(active.title)}</h5>
          <p>${esc(active.description)}</p>
          <a href="#contact" class="btn btn-accent btn-sm svc-detail-cta">Request This Service</a>
        </div>
      </div>
    `;
  }

  function bindNjordServiceExplorer() {
    const services = cms.njordScope?.services || [];
    document.querySelectorAll('.njord-svc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeNjordSvcIdx = Number(btn.dataset.svcIdx);
        document.querySelectorAll('.njord-svc-btn').forEach((b, i) => b.classList.toggle('is-active', i === activeNjordSvcIdx));
        const active = services[activeNjordSvcIdx];
        const detail = document.getElementById('njord-svc-detail');
        if (detail && active) {
          detail.innerHTML = `
            <span class="svc-detail-code">Service ${esc(active.code)} / 0${services.length}</span>
            <h5>${esc(active.title)}</h5>
            <p>${esc(active.description)}</p>
            <a href="#contact" class="btn btn-accent btn-sm svc-detail-cta">Request This Service</a>
          `;
        }
      });
    });
  }

  function renderNjordScopeHTML() {
    const n = cms.njordScope;
    if (!n) return '';

    const kpisHTML = (n.kpis || []).map((k) => `
      <div class="njord-kpi">
        <strong>${esc(k.value)}${k.unit ? `<small>${esc(k.unit)}</small>` : ''}</strong>
        <span>${esc(k.label)}</span>
      </div>
    `).join('');

    const techHTML = (n.technologies || []).map((t) => {
      const pctWidth = Math.min(100, Math.round((Number(t.fuelSavingPct) || 0) * 6));
      return `
        <article class="tech-card">
          <span class="tech-cat">${esc(t.category)}</span>
          <h5>${esc(t.name)}</h5>
          <div class="tech-gauge" aria-hidden="true">
            <div class="tech-gauge-fill" style="width:${pctWidth}%"></div>
          </div>
          <div class="tech-stats">
            <span class="saving">~${esc(t.fuelSavingPct)}% fuel saving</span>
            <span>${esc(t.roiYears)} yr ROI</span>
          </div>
          <details class="tech-details">
            <summary>How it works +</summary>
            <p>${esc(t.description)}</p>
          </details>
        </article>
      `;
    }).join('');

    const accHTML = (n.acceleratorStages || []).map((a, i) => `
      <article class="acc-card">
        <div class="acc-card-top">
          <span class="acc-stage">${esc(a.stage)}</span>
          <span class="acc-step-circle">0${i + 1}</span>
        </div>
        <h5>${esc(a.title)}</h5>
        <span class="acc-audience">${esc(a.audience)}</span>
        <p>${esc(a.description)}</p>
      </article>
    `).join('');

    return `
      <div class="njord-scope-block" id="njord-calculator">
        <div class="njord-banner">
          <div>
            <p class="eyebrow">Njord Website Scope Integrated</p>
            <h3>${esc(n.heading)}</h3>
            <p>${esc(n.subheading)}</p>
          </div>
          <div class="njord-kpis">${kpisHTML}</div>
        </div>

        <div class="njord-body">
          <!-- Interactive 6-Service Explorer -->
          <div>
            <div class="njord-subhead">
              <h4>What We Do — Select a Service</h4>
              <span>Click any stage to inspect the scope</span>
            </div>
            ${renderNjordServicesExplorer(n.services || [])}
          </div>

          <!-- Interactive Calculator + 3-Step Quiz -->
          <div class="njord-tools-grid">
            <div class="njord-tool-card calc-card">
              <div class="njord-subhead" style="margin-bottom:0.85rem;">
                <h4>Calculate Your Vessel’s Potential</h4>
                <span>Instant ROI &amp; CO₂ Estimator</span>
              </div>
              <div class="calc-form-grid">
                <div class="field" style="margin-bottom:0;">
                  <label for="calc-vessel-type">Vessel Type</label>
                  <select id="calc-vessel-type">
                    <option value="1.0">Tanker / Product Carrier</option>
                    <option value="1.08">Bulk Carrier</option>
                    <option value="1.22">Container Vessel</option>
                    <option value="0.92">Gas Carrier / LNG</option>
                    <option value="0.88">RoRo / General Cargo</option>
                  </select>
                </div>
                <div class="field" style="margin-bottom:0;">
                  <label for="calc-dwt">Vessel Size (DWT)</label>
                  <select id="calc-dwt">
                    <option value="0.75">10k – 50k DWT</option>
                    <option value="1.0" selected>50k – 80k DWT</option>
                    <option value="1.35">80k – 120k DWT</option>
                    <option value="1.7">120k – 200k DWT</option>
                    <option value="2.1">200k – 320k DWT</option>
                  </select>
                </div>
                <div class="field" style="margin-bottom:0;">
                  <label for="calc-fuel-spend">Annual Fuel Spend (USD)</label>
                  <input type="number" id="calc-fuel-spend" value="3800000" min="250000" step="100000">
                </div>
                <div class="field" style="margin-bottom:0;">
                  <label for="calc-package">Technology Package</label>
                  <select id="calc-package">
                    <option value="quick">Quick-Win Hydro + AI Routing</option>
                    <option value="balanced" selected>Balanced Retrofit (ALS + Coatings)</option>
                    <option value="wind">Wind Propulsion + Full Stack</option>
                  </select>
                </div>
              </div>

              <div class="calc-results" aria-live="polite">
                <div class="calc-metric">
                  <strong id="res-saving-pct">13.5%</strong>
                  <span>Est. Fuel Saving</span>
                </div>
                <div class="calc-metric highlight">
                  <strong id="res-saving-usd">$513K</strong>
                  <span>Annual Savings</span>
                </div>
                <div class="calc-metric">
                  <strong id="res-co2-mt">2,458 MT</strong>
                  <span>CO₂ Cut / Year</span>
                </div>
                <div class="calc-metric">
                  <strong id="res-roi">1.8 yrs</strong>
                  <span>Est. Payback ROI</span>
                </div>
              </div>
              <div class="score-badge">
                Projected Efficiency Rating Upgrade:
                <span class="score-grade" id="res-score">D → B</span>
                <span>• FuelEU Maritime Ready</span>
              </div>
            </div>

            <div class="njord-tool-card">
              <div class="njord-subhead" style="margin-bottom:0.25rem;">
                <h4>30-Second Efficiency Advisor</h4>
                <span id="quiz-step-label">Step 1 of 3</span>
              </div>
              <div class="quiz-progress">
                <div class="quiz-progress-bar" id="quiz-progress-bar" style="width:33%;"></div>
              </div>
              <div id="quiz-container"></div>
            </div>
          </div>

          <!-- Visual Technology Portfolio Gauge Cards -->
          <div>
            <div class="njord-subhead">
              <h4>Energy Efficiency Technology Portfolio</h4>
              <span>Visual fuel-saving benchmark &amp; payback</span>
            </div>
            <div class="tech-grid">${techHTML}</div>
          </div>

          <!-- 3-Stage Accelerator Timeline -->
          <div>
            <div class="njord-subhead">
              <h4>Technology Accelerator Pathway</h4>
              <span>From concept validation to fleet-wide adoption</span>
            </div>
            <div class="accelerator-timeline">${accHTML}</div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== INITIATIVES TABS ====================
  function renderInitiativesTabs() {
    const tablist = document.getElementById('initiatives-tablist');
    const panelsWrap = document.getElementById('initiatives-panels');
    if (!tablist || !panelsWrap) return;

    const list = cms.initiatives || [];
    if (!list.some((i) => i.id === activeTabId) && list[0]) activeTabId = list[0].id;

    tablist.innerHTML = list.map((item) => {
      const selected = item.id === activeTabId;
      return `
        <button
          type="button"
          class="initiative-tab"
          role="tab"
          id="tab-${esc(item.id)}"
          data-tab-id="${esc(item.id)}"
          aria-selected="${selected}"
          tabindex="${selected ? '0' : '-1'}"
        >
          ${esc(item.shortLabel)}
          ${item.includeNjordScope ? '<span class="tab-badge">Njord Scope</span>' : ''}
        </button>
      `;
    }).join('');

    panelsWrap.innerHTML = list.map((item) => {
      const selected = item.id === activeTabId;
      const highlights = (item.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('');
      const metrics = (item.metrics || []).map((m) => `
        <div class="mini-metric">
          <strong>${esc(m.value)}</strong>
          <span>${esc(m.label)}</span>
        </div>
      `).join('');

      return `
        <div
          role="tabpanel"
          id="panel-${esc(item.id)}"
          aria-labelledby="tab-${esc(item.id)}"
          data-panel-id="${esc(item.id)}"
          ${selected ? '' : 'hidden="until-found"'}
        >
          <div class="initiative-panel-card">
            <div class="initiative-copy">
              <span class="initiative-status">${esc(item.status)}</span>
              <h3>${esc(item.title)}</h3>
              <p class="initiative-summary">${esc(item.summary)}</p>
              <ul class="initiative-highlights-pills">${highlights}</ul>
              <details class="initiative-brief-toggle">
                <summary>Read full technical brief</summary>
                <p class="initiative-desc">${esc(item.description)}</p>
              </details>
              <div class="initiative-mini-metrics">${metrics}</div>
            </div>
            <div class="initiative-media">
              <img src="${esc(item.image)}" alt="${esc(item.title)}">
              <span class="initiative-media-chip">${esc(item.status)}</span>
            </div>
          </div>
          ${item.includeNjordScope ? renderNjordScopeHTML() : ''}
        </div>
      `;
    }).join('');

    bindTabEvents();
    bindNjordServiceExplorer();
    bindNjordCalculator();
    initQuiz();
  }

  function selectTab(tabId, focusTab = false) {
    activeTabId = tabId;
    const tabs = Array.from(document.querySelectorAll('.initiative-tab'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    tabs.forEach((tab) => {
      const isSelected = tab.dataset.tabId === tabId;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (isSelected) {
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        if (focusTab) tab.focus();
      }
    });

    panels.forEach((panel) => {
      if (panel.dataset.panelId === tabId) panel.removeAttribute('hidden');
      else panel.setAttribute('hidden', 'until-found');
    });
  }

  function bindTabEvents() {
    const tabs = Array.from(document.querySelectorAll('.initiative-tab'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectTab(tab.dataset.tabId));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          selectTab(tabs[nextIdx].dataset.tabId, true);
        }
      });
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => selectTab(panel.dataset.panelId));
    });
  }

  // Interactive Njord Vessel Potential Calculator
  function bindNjordCalculator() {
    const typeEl = document.getElementById('calc-vessel-type');
    const dwtEl = document.getElementById('calc-dwt');
    const spendEl = document.getElementById('calc-fuel-spend');
    const pkgEl = document.getElementById('calc-package');
    if (!typeEl || !dwtEl || !spendEl || !pkgEl) return;

    const pkgConfig = {
      quick: { basePct: 7.5, roi: 0.9, grade: 'D → C' },
      balanced: { basePct: 13.5, roi: 1.8, grade: 'D → B' },
      wind: { basePct: 21.5, roi: 3.1, grade: 'D → A' }
    };

    function recalc() {
      const typeMult = parseFloat(typeEl.value) || 1;
      const dwtMult = parseFloat(dwtEl.value) || 1;
      const spend = Math.max(0, parseFloat(spendEl.value) || 0);
      const pkg = pkgConfig[pkgEl.value] || pkgConfig.balanced;

      const savingPct = Math.min(30, pkg.basePct * (0.85 + 0.15 * typeMult));
      const annualUsd = spend * (savingPct / 100);
      const co2Mt = (annualUsd / 650) * 3.114;
      const roiAdj = Math.max(0.5, pkg.roi / (0.82 + 0.18 * dwtMult));

      const formatUsd = (val) => (val >= 1e6 ? `$${(val / 1e6).toFixed(2)}M` : `$${Math.round(val / 1000)}K`);
      document.getElementById('res-saving-pct').textContent = `${savingPct.toFixed(1)}%`;
      document.getElementById('res-saving-usd').textContent = formatUsd(annualUsd);
      document.getElementById('res-co2-mt').textContent = `${Math.round(co2Mt).toLocaleString()} MT`;
      document.getElementById('res-roi').textContent = `${roiAdj.toFixed(1)} yrs`;
      document.getElementById('res-score').textContent = pkg.grade;
    }

    [typeEl, dwtEl, spendEl, pkgEl].forEach((el) => el.addEventListener('input', recalc));
    recalc();
  }

  // Interactive 3-Step Quiz
  let quizStep = 0;
  let quizAnswers = [];
  const quizQuestions = [
    {
      prompt: 'Where are you in your efficiency journey?',
      options: [
        { label: 'Just starting to explore', desc: 'Need a baseline fleet assessment', key: 'explore' },
        { label: 'Researching technologies', desc: 'Data-backed validation', key: 'research' },
        { label: 'Ready to install', desc: 'Retrofit delivery & execution', key: 'ready' }
      ]
    },
    {
      prompt: 'What is your top priority?',
      options: [
        { label: 'Regulatory compliance', desc: 'CII, EU ETS & FuelEU Maritime', key: 'compliance' },
        { label: 'Fuel costs & fast ROI', desc: 'Payback under 2.5 years', key: 'roi' },
        { label: 'Navigating supplier choices', desc: 'Shortlist from 15,000+ options', key: 'screen' }
      ]
    },
    {
      prompt: 'Target fleet size?',
      options: [
        { label: '1–5 vessels', desc: 'Focused high-impact retrofits', key: 'small' },
        { label: '6–20 vessels', desc: 'Mid-size fleet roadmap', key: 'mid' },
        { label: '20+ vessels', desc: 'Portfolio-wide strategy', key: 'large' }
      ]
    }
  ];

  function initQuiz() { renderQuiz(); }
  function renderQuiz() {
    const container = document.getElementById('quiz-container');
    const label = document.getElementById('quiz-step-label');
    const bar = document.getElementById('quiz-progress-bar');
    if (!container) return;

    if (quizStep >= quizQuestions.length) {
      if (label) label.textContent = 'Recommendation Ready';
      if (bar) bar.style.width = '100%';
      const isCompliance = quizAnswers[1] === 'compliance';
      const recTitle = isCompliance
        ? 'Compliance & FuelEU Strategy Package'
        : quizAnswers[0] === 'ready'
          ? 'Integration & Installation Management'
          : 'Efficiency Screening & Solution Design';
      const recDesc = isCompliance
        ? 'Start with a FuelEU Maritime & CII baseline modeling sprint paired with wind reward optimization.'
        : 'Start with a vessel-specific screening to shortlist sub-2.5 year ROI efficiency upgrades.';

      container.innerHTML = `
        <div class="quiz-result-box">
          <h5>${esc(recTitle)}</h5>
          <p>${esc(recDesc)}</p>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <a href="#contact" class="btn btn-primary btn-sm">Request Free Screening</a>
            <button type="button" class="btn btn-secondary btn-sm" id="quiz-restart">Start Over</button>
          </div>
        </div>
      `;
      document.getElementById('quiz-restart')?.addEventListener('click', () => {
        quizStep = 0; quizAnswers = []; renderQuiz();
      });
      return;
    }

    const q = quizQuestions[quizStep];
    if (label) label.textContent = `Step ${quizStep + 1} of ${quizQuestions.length}`;
    if (bar) bar.style.width = `${((quizStep + 1) / quizQuestions.length) * 100}%`;

    container.innerHTML = `
      <p style="margin:0; font-weight:600; color:var(--navy); font-size:0.95rem;">${esc(q.prompt)}</p>
      <div class="quiz-options">
        ${q.options.map((opt) => `
          <button type="button" class="quiz-option" data-quiz-key="${esc(opt.key)}">
            <strong>${esc(opt.label)}</strong>
            <span>${esc(opt.desc)}</span>
          </button>
        `).join('')}
      </div>
    `;
    container.querySelectorAll('.quiz-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizAnswers[quizStep] = btn.dataset.quizKey;
        quizStep += 1;
        renderQuiz();
      });
    });
  }

  // Posts (Cleaner Visual Cards — full excerpt & text live in modal)
  function renderPosts() {
    const grid = document.getElementById('posts-grid');
    if (!grid) return;
    const published = (cms.posts || []).filter((p) => (p.status || 'Published') === 'Published');
    const filtered = activePostFilter === 'All'
      ? published
      : published.filter((p) => p.category === activePostFilter);

    if (!filtered.length) {
      grid.innerHTML = `<p style="color:var(--muted); grid-column:1/-1;">No published items in this category yet.</p>`;
      return;
    }

    grid.innerHTML = filtered.map((p) => `
      <article class="post-card reveal" data-post-id="${esc(p.id)}" tabindex="0" role="button" aria-label="Read ${esc(p.title)}">
        <div class="post-thumb">
          <img src="${esc(p.image || 'assets/hero-vessel.jpg')}" alt="${esc(p.title)}">
        </div>
        <div class="post-body">
          <div class="post-meta">
            <span class="badge">${esc(p.category)}</span>
            <span class="post-date">${esc(p.date)}</span>
          </div>
          <h3>${esc(p.title)}</h3>
          <span class="post-read-more">Read brief →</span>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.post-card').forEach((card) => {
      const open = () => openArticleModal(card.dataset.postId);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  function openArticleModal(postId) {
    const post = (cms.posts || []).find((p) => p.id === postId);
    const dialog = document.getElementById('article-dialog');
    if (!post || !dialog) return;

    document.getElementById('article-dialog-img').src = post.image || 'assets/hero-vessel.jpg';
    document.getElementById('article-dialog-cat').textContent = post.category;
    document.getElementById('article-dialog-date').textContent = post.date;
    document.getElementById('article-dialog-title').textContent = post.title;
    document.getElementById('article-dialog-excerpt').textContent = post.excerpt;
    document.getElementById('article-dialog-content').textContent = post.body || post.excerpt;
    dialog.showModal();
  }

  function initDialogFallback() {
    const dialog = document.getElementById('article-dialog');
    if (!dialog) return;
    document.getElementById('article-dialog-close')?.addEventListener('click', () => dialog.close());
    document.getElementById('article-dialog-cta')?.addEventListener('click', () => dialog.close());

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
    }
  }

  function initRevealObserver() {
    const items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    items.forEach((el) => obs.observe(el));
  }

  function bindGlobalEvents() {
    const header = document.getElementById('site-header');
    window.addEventListener('scroll', () => {
      header?.classList.toggle('is-scrolled', window.scrollY > 30);
    }, { passive: true });

    document.getElementById('hide-admin-bar')?.addEventListener('click', () => {
      document.getElementById('wp-frontend-bar')?.classList.add('is-hidden');
    });

    const jumpToNjord = () => {
      selectTab('energy-efficiency');
      setTimeout(() => {
        document.getElementById('njord-calculator')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    };
    document.getElementById('nav-efficiency-link')?.addEventListener('click', (e) => {
      e.preventDefault(); jumpToNjord();
    });
    document.getElementById('hero-cta-secondary')?.addEventListener('click', (e) => {
      if (e.currentTarget.getAttribute('href') === '#njord-calculator') {
        e.preventDefault(); jumpToNjord();
      }
    });
    document.querySelectorAll('[data-jump-tab]').forEach((link) => {
      link.addEventListener('click', () => selectTab(link.dataset.jumpTab));
    });

    // Mission / Vision / Strategy tabs
    document.querySelectorAll('.mv-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.mvTab;
        document.querySelectorAll('.mv-tab').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.mv-panel').forEach((panel) => {
          panel.hidden = panel.id !== `mv-panel-${key}`;
        });
      });
    });

    // Active nav pill tracking
    document.querySelectorAll('.primary-nav a').forEach((link) => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.primary-nav a').forEach((l) => l.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });

    document.querySelectorAll('#post-filters .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#post-filters .filter-pill').forEach((p) => p.classList.remove('is-active'));
        pill.classList.add('is-active');
        activePostFilter = pill.dataset.filter;
        renderPosts();
        initRevealObserver();
      });
    });

    const drawer = document.getElementById('mobile-drawer');
    const toggle = document.getElementById('mobile-menu-toggle');
    const closeDrawer = () => {
      if (drawer) drawer.hidden = true;
      toggle?.setAttribute('aria-expanded', 'false');
    };
    toggle?.addEventListener('click', () => {
      if (drawer) drawer.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
    });
    document.getElementById('mobile-drawer-close')?.addEventListener('click', closeDrawer);
    document.getElementById('mobile-drawer-backdrop')?.addEventListener('click', closeDrawer);
    drawer?.querySelectorAll('.drawer-link').forEach((l) => l.addEventListener('click', closeDrawer));

    document.getElementById('partner-contact-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.MarisCMS.saveInquiry({
        type: fd.get('type') || 'General Inquiry',
        name: fd.get('name'),
        organization: fd.get('organization'),
        email: fd.get('email'),
        message: fd.get('message')
      });
      e.target.reset();
      showToast('Thank you! Your inquiry has been logged in the Admin Panel.');
    });

    document.getElementById('newsletter-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('nl-email').value;
      window.MarisCMS.saveInquiry({
        type: 'Newsletter Subscription',
        name: 'Subscriber',
        organization: 'Mailing List',
        email,
        message: 'Subscribed via website footer mailing list form.'
      });
      e.target.reset();
      showToast('Subscribed! Welcome to the Maris Horizon briefing.');
    });

    window.addEventListener('storage', (e) => {
      if (e.key === window.MarisCMS.STORAGE_KEY) {
        cms = window.MarisCMS.loadCMSData();
        renderSite();
        showToast('Site updated live from Admin Panel.');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderSite();
    initDialogFallback();
    bindGlobalEvents();
  });
})();
