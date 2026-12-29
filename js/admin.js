/**
 * Maris Horizon — WordPress-Inspired CMS Admin Panel Logic
 * Edits window.MarisCMS data live and syncs across open tabs via localStorage.
 */

(function () {
  'use strict';

  let cms = window.MarisCMS.loadCMSData();
  let inquiries = window.MarisCMS.loadInquiries();
  let currentView = location.hash.replace('#', '') || 'dashboard';
  let isDirty = false;
  let editingPostId = null;

  const PRESETS = [
    { name: 'Energi Editorial', primaryNavy: '#0A0101', secondaryTeal: '#04022C', accentEmerald: '#3344DD', accentGold: '#ABA234', surfaceLight: '#F7F7F7' },
    { name: 'Oceanic Authority', primaryNavy: '#071C2E', secondaryTeal: '#0B4F6C', accentEmerald: '#0F9D8F', accentGold: '#D99B26', surfaceLight: '#F4F7FA' },
    { name: 'Nordic Maritime', primaryNavy: '#0A2540', secondaryTeal: '#1B5E7A', accentEmerald: '#00A896', accentGold: '#E0A458', surfaceLight: '#F2F6F9' },
    { name: 'Emerald Transition', primaryNavy: '#062C2B', secondaryTeal: '#0E5C53', accentEmerald: '#18A979', accentGold: '#D4A338', surfaceLight: '#F2F8F6' }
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
    const el = document.getElementById('admin-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 3200);
  }

  function markDirty() {
    isDirty = true;
    const badge = document.getElementById('unsaved-badge');
    if (badge) badge.hidden = false;
  }

  function publishAll() {
    window.MarisCMS.saveCMSData(cms);
    isDirty = false;
    const badge = document.getElementById('unsaved-badge');
    if (badge) badge.hidden = true;
    updateTopbarMeta();
    showToast('Published! All changes are now live on the website.');
  }

  function updateTopbarMeta() {
    document.getElementById('topbar-initials').textContent = cms.brand.logoInitials || 'MH';
    document.getElementById('topbar-site-name').textContent = cms.brand.name || 'Site Admin';
    const newCount = inquiries.filter((i) => i.status === 'New').length;
    document.getElementById('sidebar-inq-count').textContent = String(newCount);
    const savedEl = document.getElementById('last-saved-label');
    if (savedEl && cms.meta?.lastUpdated) {
      const t = new Date(cms.meta.lastUpdated);
      savedEl.textContent = `Saved ${t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
  }

  function switchView(view) {
    currentView = view;
    location.hash = view;
    document.querySelectorAll('.wp-menu-item').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.view === view);
    });
    document.getElementById('wp-sidebar')?.classList.remove('is-open');
    renderView();
  }

  function mediaOptionsHTML(selectedUrl) {
    return (cms.media || []).map((m) => `
      <option value="${esc(m.url)}" ${m.url === selectedUrl ? 'selected' : ''}>${esc(m.name)}</option>
    `).join('');
  }

  // ==================== VIEW RENDERERS ====================

  function renderDashboard() {
    const publishedPosts = (cms.posts || []).filter((p) => p.status === 'Published').length;
    const newInq = inquiries.filter((i) => i.status === 'New').length;
    const recentInqRows = inquiries.slice(0, 5).map((q) => `
      <tr>
        <td><strong>${esc(q.name)}</strong><br><small style="color:var(--wp-muted);">${esc(q.organization)}</small></td>
        <td>${esc(q.type)}</td>
        <td><span class="row-badge ${q.status === 'New' ? 'badge-amber' : 'badge-green'}">${esc(q.status)}</span></td>
        <td>${new Date(q.date).toLocaleDateString()}</td>
      </tr>
    `).join('');

    return `
      <div class="wp-page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your WordPress-inspired Site CMS. Edit anything below and click <strong>Publish Changes</strong>.</p>
        </div>
      </div>

      <section class="wp-welcome">
        <div>
          <h2>Customize ${esc(cms.brand.name)} in Real Time</h2>
          <p>Update colors, mission &amp; vision statements, GCMD-style initiative tabs, the integrated Njord energy efficiency scope, all 8 core values, media, and case studies—with instant cross-tab live sync.</p>
        </div>
        <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
          <button type="button" class="wp-btn wp-btn-primary" data-goto="customizer">Customize Appearance</button>
          <a href="index.html" target="_blank" rel="noopener" class="wp-btn wp-btn-secondary">Preview Live Site ↗</a>
        </div>
      </section>

      <div class="wp-grid-4" style="margin-bottom:1.25rem;">
        <div class="stat-tile"><strong>${(cms.initiatives || []).length}</strong><span>Initiative Tabs</span></div>
        <div class="stat-tile"><strong>${(cms.coreValues || []).length}</strong><span>Core Values</span></div>
        <div class="stat-tile"><strong>${(cms.njordScope?.technologies || []).length}</strong><span>Njord Energy Techs</span></div>
        <div class="stat-tile"><strong>${publishedPosts}</strong><span>Published Insights</span></div>
      </div>

      <div class="wp-grid-2">
        <div class="wp-card">
          <div class="wp-card-head">
            <h3>At a Glance — Quick Actions</h3>
          </div>
          <div class="wp-card-body" style="display:grid; gap:0.6rem;">
            <button type="button" class="wp-btn wp-btn-secondary" data-goto="pages" style="justify-content:space-between;"><span>Edit Hero, Mission &amp; Vision</span><span>→</span></button>
            <button type="button" class="wp-btn wp-btn-secondary" data-goto="njord" style="justify-content:space-between;"><span>Edit Njord Energy Efficiency Scope</span><span>→</span></button>
            <button type="button" class="wp-btn wp-btn-secondary" data-goto="values" style="justify-content:space-between;"><span>Manage 8 Core Values</span><span>→</span></button>
            <button type="button" class="wp-btn wp-btn-secondary" data-goto="posts" style="justify-content:space-between;"><span>Write New Case Study / Pilot</span><span>→</span></button>
            <button type="button" class="wp-btn wp-btn-secondary" data-goto="settings" style="justify-content:space-between;"><span>Export / Backup Site JSON</span><span>→</span></button>
          </div>
        </div>

        <div class="wp-card">
          <div class="wp-card-head">
            <h3>Recent Inquiries (${newInq} new)</h3>
            <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" data-goto="inquiries">View All</button>
          </div>
          <div class="wp-table-wrap">
            <table class="wp-table">
              <thead><tr><th>Contact</th><th>Type</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>${recentInqRows || '<tr><td colspan="4">No inquiries yet.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderCustomizer() {
    const t = cms.theme;
    const visItems = [
      ['hero', 'Hero Banner & KPI Strip'],
      ['missionVision', 'Mission, Vision & 4 Pillars'],
      ['initiatives', '4 Initiatives Tabs (+ Njord Scope)'],
      ['coreValues', '8 Core Values Grid'],
      ['news', 'Case Studies, Pilots & Insights'],
      ['partners', 'Ecosystem Partners & Quotes'],
      ['contact', 'Partner With Us Contact Form']
    ];

    return `
      <div class="wp-page-header">
        <div>
          <h1>Appearance &amp; Theme Customizer</h1>
          <p>Change brand identity, oceanic color presets, custom colors, and section visibility.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>One-Click Theme Presets</h2></div>
        <div class="wp-card-body">
          <div class="preset-grid">
            ${PRESETS.map((p, idx) => `
              <button type="button" class="preset-btn" data-preset="${idx}">
                <div class="preset-swatches">
                  <span style="background:${p.primaryNavy}"></span>
                  <span style="background:${p.secondaryTeal}"></span>
                  <span style="background:${p.accentEmerald}"></span>
                  <span style="background:${p.accentGold}"></span>
                </div>
                <strong>${esc(p.name)}</strong>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="wp-grid-2">
        <div class="wp-card">
          <div class="wp-card-head"><h2>Site Identity</h2></div>
          <div class="wp-card-body">
            <div class="wp-field">
              <label for="b-name">Company / Brand Name</label>
              <input type="text" id="b-name" value="${esc(cms.brand.name)}">
            </div>
            <div class="wp-field">
              <label for="b-tagline">Tagline</label>
              <input type="text" id="b-tagline" value="${esc(cms.brand.tagline)}">
            </div>
            <div class="wp-field">
              <label for="b-initials">Logo Mark Initials (2–3 chars)</label>
              <input type="text" id="b-initials" maxlength="3" value="${esc(cms.brand.logoInitials)}">
            </div>
            <div class="wp-toggle-row">
              <span><strong>Show top Admin Bar on public site</strong><br><small style="color:var(--wp-muted);">Lets admins jump directly back to the CMS</small></span>
              <input type="checkbox" id="b-adminbar" ${cms.brand.adminBarEnabled !== false ? 'checked' : ''}>
            </div>
          </div>
        </div>

        <div class="wp-card">
          <div class="wp-card-head"><h2>Brand Color Palette</h2></div>
          <div class="wp-card-body">
            <div class="wp-field">
              <label>Primary Deep Navy</label>
              <div class="wp-color-row">
                <input type="color" id="t-navy" value="${esc(t.primaryNavy)}">
                <input type="text" id="t-navy-hex" value="${esc(t.primaryNavy)}">
              </div>
            </div>
            <div class="wp-field">
              <label>Secondary Ocean Teal</label>
              <div class="wp-color-row">
                <input type="color" id="t-teal" value="${esc(t.secondaryTeal)}">
                <input type="text" id="t-teal-hex" value="${esc(t.secondaryTeal)}">
              </div>
            </div>
            <div class="wp-field">
              <label>Accent Emerald (Buttons &amp; Active Tabs)</label>
              <div class="wp-color-row">
                <input type="color" id="t-accent" value="${esc(t.accentEmerald)}">
                <input type="text" id="t-accent-hex" value="${esc(t.accentEmerald)}">
              </div>
            </div>
            <div class="wp-field">
              <label>Highlight Gold (Savings &amp; ROI)</label>
              <div class="wp-color-row">
                <input type="color" id="t-gold" value="${esc(t.accentGold)}">
                <input type="text" id="t-gold-hex" value="${esc(t.accentGold)}">
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Homepage Section Visibility</h2></div>
        <div class="wp-card-body">
          ${visItems.map(([key, label]) => `
            <div class="wp-toggle-row">
              <strong>${esc(label)}</strong>
              <input type="checkbox" data-vis="${key}" ${cms.visibility?.[key] !== false ? 'checked' : ''}>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderPages() {
    return `
      <div class="wp-page-header">
        <div>
          <h1>Pages &amp; Hero Editor</h1>
          <p>Customize the Hero banner, KPI strip, Mission &amp; Vision statements, and Strategic Pillars.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Hero Section</h2></div>
        <div class="wp-card-body">
          <div class="wp-grid-2">
            <div class="wp-field">
              <label for="h-eyebrow">Eyebrow Label</label>
              <input type="text" id="h-eyebrow" value="${esc(cms.hero.eyebrow)}">
            </div>
            <div class="wp-field">
              <label for="h-bg-sel">Background Image (from Media Library)</label>
              <select id="h-bg-sel">${mediaOptionsHTML(cms.hero.backgroundImage)}</select>
            </div>
          </div>
          <div class="wp-field">
            <label for="h-title">Hero Headline (H1)</label>
            <input type="text" id="h-title" value="${esc(cms.hero.title)}">
          </div>
          <div class="wp-field">
            <label for="h-sub">Hero Subtitle</label>
            <textarea id="h-sub" rows="3">${esc(cms.hero.subtitle)}</textarea>
          </div>
          <div class="wp-grid-2">
            <div class="wp-field">
              <label for="h-cta1">Primary Button Label</label>
              <input type="text" id="h-cta1" value="${esc(cms.hero.primaryCtaLabel)}">
            </div>
            <div class="wp-field">
              <label for="h-cta2">Secondary Button Label</label>
              <input type="text" id="h-cta2" value="${esc(cms.hero.secondaryCtaLabel)}">
            </div>
          </div>
          <h4 style="margin:0.8rem 0 0.6rem;">Hero Impact Stats Strip</h4>
          <div class="wp-grid-4">
            ${(cms.hero.stats || []).map((s, i) => `
              <div style="border:1px solid var(--wp-border); padding:0.6rem; border-radius:4px;">
                <div class="wp-field" style="margin-bottom:0.45rem;">
                  <label>Stat ${i + 1} Value</label>
                  <input type="text" data-hstat-val="${i}" value="${esc(s.value)}">
                </div>
                <div class="wp-field" style="margin-bottom:0;">
                  <label>Label</label>
                  <input type="text" data-hstat-lbl="${i}" value="${esc(s.label)}">
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Mission &amp; Vision Statements</h2></div>
        <div class="wp-card-body">
          <div class="wp-grid-2">
            <div>
              <div class="wp-field">
                <label for="mv-m-title">Mission Heading</label>
                <input type="text" id="mv-m-title" value="${esc(cms.missionVision.missionTitle)}">
              </div>
              <div class="wp-field">
                <label for="mv-m-stmt">Mission Statement</label>
                <textarea id="mv-m-stmt" rows="3">${esc(cms.missionVision.missionStatement)}</textarea>
              </div>
              <div class="wp-field">
                <label for="mv-m-sup">Mission Supporting Copy</label>
                <textarea id="mv-m-sup" rows="2">${esc(cms.missionVision.missionSupport)}</textarea>
              </div>
            </div>
            <div>
              <div class="wp-field">
                <label for="mv-v-title">Vision Heading</label>
                <input type="text" id="mv-v-title" value="${esc(cms.missionVision.visionTitle)}">
              </div>
              <div class="wp-field">
                <label for="mv-v-stmt">Vision Statement</label>
                <textarea id="mv-v-stmt" rows="3">${esc(cms.missionVision.visionStatement)}</textarea>
              </div>
              <div class="wp-field">
                <label for="mv-v-sup">Vision Supporting Copy</label>
                <textarea id="mv-v-sup" rows="2">${esc(cms.missionVision.visionSupport)}</textarea>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>4 Strategic Pillars</h2></div>
        <div class="wp-card-body wp-grid-2">
          ${(cms.pillars || []).map((p, i) => `
            <div class="repeater-item">
              <div class="wp-field">
                <label>Pillar ${i + 1} Title</label>
                <input type="text" data-pillar-t="${i}" value="${esc(p.title)}">
              </div>
              <div class="wp-field" style="margin-bottom:0;">
                <label>Description</label>
                <textarea rows="2" data-pillar-d="${i}">${esc(p.description)}</textarea>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderInitiatives() {
    return `
      <div class="wp-page-header">
        <div>
          <h1>Initiatives (4 GCMD-Style Tabs)</h1>
          <p>Edit each tabbed programme. Tab 4 hosts the integrated <strong>Njord Website Scope</strong>.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
      </div>
      ${(cms.initiatives || []).map((item, i) => `
        <div class="wp-card">
          <div class="wp-card-head">
            <h2>Tab ${i + 1}: ${esc(item.shortLabel)}</h2>
            ${item.includeNjordScope ? '<span class="row-badge badge-green">Includes Njord Scope</span>' : ''}
          </div>
          <div class="wp-card-body">
            <div class="wp-grid-3">
              <div class="wp-field">
                <label>Tab Short Label</label>
                <input type="text" data-init-field="${i}:shortLabel" value="${esc(item.shortLabel)}">
              </div>
              <div class="wp-field">
                <label>Status Badge</label>
                <input type="text" data-init-field="${i}:status" value="${esc(item.status)}">
              </div>
              <div class="wp-field">
                <label>Feature Image</label>
                <select data-init-field="${i}:image">${mediaOptionsHTML(item.image)}</select>
              </div>
            </div>
            <div class="wp-field">
              <label>Full Title</label>
              <input type="text" data-init-field="${i}:title" value="${esc(item.title)}">
            </div>
            <div class="wp-field">
              <label>Summary Lead</label>
              <textarea rows="2" data-init-field="${i}:summary">${esc(item.summary)}</textarea>
            </div>
            <div class="wp-field">
              <label>Detailed Description</label>
              <textarea rows="3" data-init-field="${i}:description">${esc(item.description)}</textarea>
            </div>
            <div class="wp-field">
              <label>Bullet Highlights (one per line)</label>
              <textarea rows="4" data-init-highlights="${i}">${esc((item.highlights || []).join('\n'))}</textarea>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  function renderNjord() {
    const n = cms.njordScope;
    return `
      <div class="wp-page-header">
        <div>
          <h1>Njord Energy Efficiency Scope</h1>
          <p>Customize everything inside the <strong>Scaling Adoption of Energy Efficient Technologies</strong> tab.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Banner &amp; Headline KPIs</h2></div>
        <div class="wp-card-body">
          <div class="wp-field">
            <label for="nj-head">Section Heading</label>
            <input type="text" id="nj-head" value="${esc(n.heading)}">
          </div>
          <div class="wp-field">
            <label for="nj-sub">Subheading</label>
            <textarea id="nj-sub" rows="2">${esc(n.subheading)}</textarea>
          </div>
          <div class="wp-grid-4">
            ${(n.kpis || []).map((k, i) => `
              <div style="border:1px solid var(--wp-border); padding:0.6rem; border-radius:4px;">
                <div class="wp-field"><label>Value</label><input type="text" data-nj-kpi="${i}:value" value="${esc(k.value)}"></div>
                <div class="wp-field"><label>Unit</label><input type="text" data-nj-kpi="${i}:unit" value="${esc(k.unit)}"></div>
                <div class="wp-field" style="margin-bottom:0;"><label>Label</label><input type="text" data-nj-kpi="${i}:label" value="${esc(k.label)}"></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>6 Core Services</h2></div>
        <div class="wp-card-body wp-grid-2">
          ${(n.services || []).map((s, i) => `
            <div class="repeater-item">
              <div class="wp-field"><label>Service ${esc(s.code)} Title</label><input type="text" data-nj-svc="${i}:title" value="${esc(s.title)}"></div>
              <div class="wp-field" style="margin-bottom:0;"><label>Description</label><textarea rows="2" data-nj-svc="${i}:description">${esc(s.description)}</textarea></div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head">
          <h2>Energy Efficiency Technology Portfolio</h2>
          <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" id="add-nj-tech">+ Add Technology</button>
        </div>
        <div class="wp-card-body">
          ${(n.technologies || []).map((t, i) => `
            <div class="repeater-item">
              <div class="repeater-head">
                <strong>${esc(t.name)}</strong>
                <button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-tech="${i}">Remove</button>
              </div>
              <div class="wp-grid-4">
                <div class="wp-field"><label>Name</label><input type="text" data-nj-tech="${i}:name" value="${esc(t.name)}"></div>
                <div class="wp-field"><label>Category</label><input type="text" data-nj-tech="${i}:category" value="${esc(t.category)}"></div>
                <div class="wp-field"><label>Fuel Saving %</label><input type="number" step="0.5" data-nj-tech="${i}:fuelSavingPct" value="${esc(t.fuelSavingPct)}"></div>
                <div class="wp-field"><label>ROI (Years)</label><input type="number" step="0.1" data-nj-tech="${i}:roiYears" value="${esc(t.roiYears)}"></div>
              </div>
              <div class="wp-field" style="margin-bottom:0;"><label>Description</label><input type="text" data-nj-tech="${i}:description" value="${esc(t.description)}"></div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>3-Stage Accelerator</h2></div>
        <div class="wp-card-body wp-grid-3">
          ${(n.acceleratorStages || []).map((a, i) => `
            <div class="repeater-item">
              <div class="wp-field"><label>Stage</label><input type="text" data-nj-acc="${i}:stage" value="${esc(a.stage)}"></div>
              <div class="wp-field"><label>Title</label><input type="text" data-nj-acc="${i}:title" value="${esc(a.title)}"></div>
              <div class="wp-field"><label>Target Audience</label><input type="text" data-nj-acc="${i}:audience" value="${esc(a.audience)}"></div>
              <div class="wp-field" style="margin-bottom:0;"><label>Description</label><textarea rows="3" data-nj-acc="${i}:description">${esc(a.description)}</textarea></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderValues() {
    return `
      <div class="wp-page-header">
        <div>
          <h1>Core Values Manager</h1>
          <p>Pre-populated verbatim with all 8 client core values. Edit, reorder, add, or remove any item.</p>
        </div>
        <div style="display:flex; gap:0.5rem;">
          <button type="button" class="wp-btn wp-btn-secondary" id="add-value-btn">+ Add Core Value</button>
          <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
        </div>
      </div>
      ${(cms.coreValues || []).map((v, i) => `
        <div class="wp-card">
          <div class="wp-card-head">
            <h3>${esc(v.number)} — ${esc(v.title)}</h3>
            <div style="display:flex; gap:0.35rem;">
              <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" data-move-val="${i}:-1" ${i === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" data-move-val="${i}:1" ${i === cms.coreValues.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-val="${i}">Delete</button>
            </div>
          </div>
          <div class="wp-card-body">
            <div class="wp-grid-2">
              <div class="wp-field">
                <label>Title</label>
                <input type="text" data-val="${i}:title" value="${esc(v.title)}">
              </div>
              <div class="wp-field">
                <label>Tagline</label>
                <input type="text" data-val="${i}:tagline" value="${esc(v.tagline)}">
              </div>
            </div>
            <div class="wp-field" style="margin-bottom:0;">
              <label>Description</label>
              <textarea rows="2" data-val="${i}:description">${esc(v.description)}</textarea>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  }

  function renderPosts() {
    if (editingPostId) {
      const post = cms.posts.find((p) => p.id === editingPostId);
      if (post) {
        return `
          <div class="wp-page-header">
            <div><h1>Edit Post</h1><p>WordPress-style article editor for Case Studies, Pilots &amp; Insights.</p></div>
            <div style="display:flex; gap:0.5rem;">
              <button type="button" class="wp-btn wp-btn-secondary" id="post-back-btn">← Back to All Posts</button>
              <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
            </div>
          </div>
          <div class="wp-card">
            <div class="wp-card-body">
              <div class="wp-field"><label>Title</label><input type="text" id="ep-title" value="${esc(post.title)}"></div>
              <div class="wp-grid-3">
                <div class="wp-field"><label>Category</label>
                  <select id="ep-cat">
                    <option ${post.category === 'Case Study' ? 'selected' : ''}>Case Study</option>
                    <option ${post.category === 'Pilot Report' ? 'selected' : ''}>Pilot Report</option>
                    <option ${post.category === 'Insights' ? 'selected' : ''}>Insights</option>
                  </select>
                </div>
                <div class="wp-field"><label>Status</label>
                  <select id="ep-status">
                    <option ${post.status === 'Published' ? 'selected' : ''}>Published</option>
                    <option ${post.status === 'Draft' ? 'selected' : ''}>Draft</option>
                  </select>
                </div>
                <div class="wp-field"><label>Date</label><input type="text" id="ep-date" value="${esc(post.date)}"></div>
              </div>
              <div class="wp-field"><label>Featured Image</label><select id="ep-img">${mediaOptionsHTML(post.image)}</select></div>
              <div class="wp-field"><label>Excerpt</label><textarea id="ep-excerpt" rows="2">${esc(post.excerpt)}</textarea></div>
              <div class="wp-field"><label>Full Body Content</label><textarea id="ep-body" rows="6">${esc(post.body)}</textarea></div>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="wp-page-header">
        <div>
          <h1>Posts &amp; Case Studies</h1>
          <p>Manage newsroom updates, pilot reports, and case studies displayed on the homepage.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="add-post-btn">+ Add New Post</button>
      </div>
      <div class="wp-card">
        <div class="wp-table-wrap">
          <table class="wp-table">
            <thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              ${(cms.posts || []).map((p, i) => `
                <tr>
                  <td><strong>${esc(p.title)}</strong></td>
                  <td>${esc(p.category)}</td>
                  <td><span class="row-badge ${p.status === 'Published' ? 'badge-green' : 'badge-amber'}">${esc(p.status)}</span></td>
                  <td>${esc(p.date)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" data-edit-post="${esc(p.id)}">Edit</button>
                    <button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-post="${i}">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderPartners() {
    return `
      <div class="wp-page-header">
        <div>
          <h1>Partners &amp; Testimonials</h1>
          <p>Manage ecosystem partners by tier and executive quotes.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
      </div>

      <div class="wp-card">
        <div class="wp-card-head">
          <h2>Ecosystem Partners</h2>
          <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" id="add-partner-btn">+ Add Partner</button>
        </div>
        <div class="wp-card-body">
          ${(cms.partners || []).map((p, i) => `
            <div class="repeater-item">
              <div class="wp-grid-4" style="align-items:end;">
                <div class="wp-field" style="margin-bottom:0;"><label>Organisation</label><input type="text" data-part="${i}:name" value="${esc(p.name)}"></div>
                <div class="wp-field" style="margin-bottom:0;"><label>Tier</label>
                  <select data-part="${i}:tier">
                    ${['Strategic Partner', 'Impact Partner', 'Coalition Partner', 'Knowledge Partner', 'Enabling Partner'].map((t) => `<option ${p.tier === t ? 'selected' : ''}>${t}</option>`).join('')}
                  </select>
                </div>
                <div class="wp-field" style="margin-bottom:0;"><label>Sector</label><input type="text" data-part="${i}:sector" value="${esc(p.sector)}"></div>
                <div><button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-part="${i}">Remove</button></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head">
          <h2>Executive Testimonials</h2>
          <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" id="add-test-btn">+ Add Quote</button>
        </div>
        <div class="wp-card-body">
          ${(cms.testimonials || []).map((t, i) => `
            <div class="repeater-item">
              <div class="repeater-head"><strong>Quote ${i + 1}</strong><button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-test="${i}">Remove</button></div>
              <div class="wp-field"><label>Quote</label><textarea rows="2" data-test="${i}:quote">${esc(t.quote)}</textarea></div>
              <div class="wp-grid-2">
                <div class="wp-field" style="margin-bottom:0;"><label>Author</label><input type="text" data-test="${i}:author" value="${esc(t.author)}"></div>
                <div class="wp-field" style="margin-bottom:0;"><label>Role &amp; Company</label><input type="text" data-test="${i}:role" value="${esc(t.role)}"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderMedia() {
    return `
      <div class="wp-page-header">
        <div>
          <h1>Media Library</h1>
          <p>Upload new images from your device or link external URLs, then use them across Hero, Initiatives, and Posts.</p>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Add New Media</h2></div>
        <div class="wp-card-body wp-grid-2">
          <div>
            <div class="wp-field">
              <label for="media-file-input">Upload Image File (JPG/PNG/WebP)</label>
              <input type="file" id="media-file-input" accept="image/*">
              <small>Stored locally inside browser storage as an optimized data URL.</small>
            </div>
          </div>
          <form id="media-url-form" style="display:flex; flex-direction:column; gap:0.5rem;">
            <div class="wp-field" style="margin-bottom:0;">
              <label for="media-url-name">Or Add by Image URL — Name</label>
              <input type="text" id="media-url-name" placeholder="e.g. Offshore Wind Farm" required>
            </div>
            <div style="display:flex; gap:0.5rem;">
              <input type="url" id="media-url-val" placeholder="https://..." required style="flex:1; padding:0.48rem 0.65rem; border:1px solid #8c8f94; border-radius:4px;">
              <button type="submit" class="wp-btn wp-btn-primary">Add URL</button>
            </div>
          </form>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>All Media (${(cms.media || []).length})</h2></div>
        <div class="wp-card-body">
          <div class="media-grid">
            ${(cms.media || []).map((m, i) => `
              <div class="media-item">
                <img src="${esc(m.url)}" alt="${esc(m.name)}">
                <div class="media-item-meta">
                  <strong>${esc(m.name)}</strong>
                  <small style="color:var(--wp-muted);">${esc(m.type || 'Uploaded')}</small>
                  <div class="media-item-actions">
                    <button type="button" class="wp-btn wp-btn-secondary wp-btn-sm" data-copy-media="${esc(m.url)}">Copy Path</button>
                    ${m.type !== 'Built-in' ? `<button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-media="${i}">Delete</button>` : ''}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderInquiries() {
    return `
      <div class="wp-page-header">
        <div>
          <h1>Inquiries &amp; Leads</h1>
          <p>Submissions from the Contact form, Vessel Assessment requests, and Footer Newsletter.</p>
        </div>
      </div>
      <div class="wp-card">
        <div class="wp-table-wrap">
          <table class="wp-table">
            <thead><tr><th>Sender</th><th>Interest</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${inquiries.length ? inquiries.map((q, i) => `
                <tr>
                  <td>
                    <strong>${esc(q.name)}</strong><br>
                    <small>${esc(q.organization)}</small><br>
                    <a href="mailto:${esc(q.email)}" style="font-size:0.78rem;">${esc(q.email)}</a>
                  </td>
                  <td><span class="row-badge badge-blue">${esc(q.type)}</span></td>
                  <td style="max-width:340px;">${esc(q.message)}</td>
                  <td>
                    <select data-inq-status="${i}" style="padding:0.25rem 0.4rem; border-radius:4px; border:1px solid #8c8f94;">
                      ${['New', 'Reviewed', 'Archived'].map((s) => `<option ${q.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                  </td>
                  <td><button type="button" class="wp-btn wp-btn-danger wp-btn-sm" data-del-inq="${i}">Delete</button></td>
                </tr>
              `).join('') : '<tr><td colspan="5">No inquiries received yet. Submit a form on the live site to test.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderSettings() {
    const s = cms.settings;
    return `
      <div class="wp-page-header">
        <div>
          <h1>Settings &amp; Backup</h1>
          <p>Update contact metadata, footer text, export/import your full CMS JSON, or reset demo defaults.</p>
        </div>
        <button type="button" class="wp-btn wp-btn-primary" id="save-inline">Save &amp; Publish</button>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Contact &amp; Footer Information</h2></div>
        <div class="wp-card-body">
          <div class="wp-grid-2">
            <div class="wp-field"><label for="s-email">Public Email</label><input type="email" id="s-email" value="${esc(s.email)}"></div>
            <div class="wp-field"><label for="s-phone">Phone Number</label><input type="text" id="s-phone" value="${esc(s.phone)}"></div>
          </div>
          <div class="wp-field"><label for="s-addr">Headquarters Address</label><input type="text" id="s-addr" value="${esc(s.address)}"></div>
          <div class="wp-field"><label for="s-about">Footer About Paragraph</label><textarea id="s-about" rows="3">${esc(s.footerAbout)}</textarea></div>
          <div class="wp-field"><label for="s-copy">Copyright Text</label><input type="text" id="s-copy" value="${esc(s.copyright)}"></div>
        </div>
      </div>

      <div class="wp-card">
        <div class="wp-card-head"><h2>Backup, Export &amp; Import</h2></div>
        <div class="wp-card-body" style="display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">
          <button type="button" class="wp-btn wp-btn-primary" id="btn-export-json">Export CMS JSON</button>
          <label class="wp-btn wp-btn-secondary" style="cursor:pointer;">
            Import CMS JSON
            <input type="file" id="input-import-json" accept="application/json" hidden>
          </label>
          <button type="button" class="wp-btn wp-btn-danger" id="btn-reset-cms">Reset to Default Demo</button>
        </div>
      </div>
    `;
  }

  // ==================== DISPATCH & BIND ====================

  function renderView() {
    const main = document.getElementById('wp-main');
    if (!main) return;
    updateTopbarMeta();

    const views = {
      dashboard: renderDashboard,
      customizer: renderCustomizer,
      pages: renderPages,
      initiatives: renderInitiatives,
      njord: renderNjord,
      values: renderValues,
      posts: renderPosts,
      partners: renderPartners,
      media: renderMedia,
      inquiries: renderInquiries,
      settings: renderSettings
    };

    main.innerHTML = (views[currentView] || renderDashboard)();
    bindViewEvents();
  }

  function bindViewEvents() {
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.goto));
    });
    document.getElementById('save-inline')?.addEventListener('click', publishAll);

    // Customizer
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = PRESETS[Number(btn.dataset.preset)];
        if (!p) return;
        cms.theme = Object.assign({}, cms.theme, p);
        markDirty();
        renderView();
        showToast(`Applied preset: ${p.name}. Click Publish Changes to update live site.`);
      });
    });
    const bindInput = (id, cb) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => { cb(el.type === 'checkbox' ? el.checked : el.value); markDirty(); });
    };
    bindInput('b-name', (v) => { cms.brand.name = v; });
    bindInput('b-tagline', (v) => { cms.brand.tagline = v; });
    bindInput('b-initials', (v) => { cms.brand.logoInitials = v; });
    bindInput('b-adminbar', (v) => { cms.brand.adminBarEnabled = v; });

    const bindColor = (pickerId, hexId, key) => {
      const p = document.getElementById(pickerId);
      const h = document.getElementById(hexId);
      if (p && h) {
        p.addEventListener('input', () => { h.value = p.value; cms.theme[key] = p.value; markDirty(); });
        h.addEventListener('input', () => { if (/^#[0-9a-fA-F]{6}$/.test(h.value)) { p.value = h.value; cms.theme[key] = h.value; markDirty(); } });
      }
    };
    bindColor('t-navy', 't-navy-hex', 'primaryNavy');
    bindColor('t-teal', 't-teal-hex', 'secondaryTeal');
    bindColor('t-accent', 't-accent-hex', 'accentEmerald');
    bindColor('t-gold', 't-gold-hex', 'accentGold');

    document.querySelectorAll('[data-vis]').forEach((cb) => {
      cb.addEventListener('change', () => { cms.visibility[cb.dataset.vis] = cb.checked; markDirty(); });
    });

    // Pages & Hero
    bindInput('h-eyebrow', (v) => { cms.hero.eyebrow = v; });
    bindInput('h-bg-sel', (v) => { cms.hero.backgroundImage = v; });
    bindInput('h-title', (v) => { cms.hero.title = v; });
    bindInput('h-sub', (v) => { cms.hero.subtitle = v; });
    bindInput('h-cta1', (v) => { cms.hero.primaryCtaLabel = v; });
    bindInput('h-cta2', (v) => { cms.hero.secondaryCtaLabel = v; });
    document.querySelectorAll('[data-hstat-val]').forEach((el) => el.addEventListener('input', () => { cms.hero.stats[el.dataset.hstatVal].value = el.value; markDirty(); }));
    document.querySelectorAll('[data-hstat-lbl]').forEach((el) => el.addEventListener('input', () => { cms.hero.stats[el.dataset.hstatLbl].label = el.value; markDirty(); }));
    bindInput('mv-m-title', (v) => { cms.missionVision.missionTitle = v; });
    bindInput('mv-m-stmt', (v) => { cms.missionVision.missionStatement = v; });
    bindInput('mv-m-sup', (v) => { cms.missionVision.missionSupport = v; });
    bindInput('mv-v-title', (v) => { cms.missionVision.visionTitle = v; });
    bindInput('mv-v-stmt', (v) => { cms.missionVision.visionStatement = v; });
    bindInput('mv-v-sup', (v) => { cms.missionVision.visionSupport = v; });
    document.querySelectorAll('[data-pillar-t]').forEach((el) => el.addEventListener('input', () => { cms.pillars[el.dataset.pillarT].title = el.value; markDirty(); }));
    document.querySelectorAll('[data-pillar-d]').forEach((el) => el.addEventListener('input', () => { cms.pillars[el.dataset.pillarD].description = el.value; markDirty(); }));

    // Initiatives
    document.querySelectorAll('[data-init-field]').forEach((el) => {
      el.addEventListener('input', () => {
        const [idx, field] = el.dataset.initField.split(':');
        cms.initiatives[Number(idx)][field] = el.value;
        markDirty();
      });
    });
    document.querySelectorAll('[data-init-highlights]').forEach((el) => {
      el.addEventListener('input', () => {
        cms.initiatives[Number(el.dataset.initHighlights)].highlights = el.value.split('\n').map((s) => s.trim()).filter(Boolean);
        markDirty();
      });
    });

    // Njord Scope
    bindInput('nj-head', (v) => { cms.njordScope.heading = v; });
    bindInput('nj-sub', (v) => { cms.njordScope.subheading = v; });
    document.querySelectorAll('[data-nj-kpi]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.njKpi.split(':'); cms.njordScope.kpis[i][k] = el.value; markDirty();
    }));
    document.querySelectorAll('[data-nj-svc]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.njSvc.split(':'); cms.njordScope.services[i][k] = el.value; markDirty();
    }));
    document.querySelectorAll('[data-nj-tech]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.njTech.split(':');
      cms.njordScope.technologies[i][k] = (k === 'fuelSavingPct' || k === 'roiYears') ? parseFloat(el.value) || 0 : el.value;
      markDirty();
    }));
    document.querySelectorAll('[data-del-tech]').forEach((btn) => btn.addEventListener('click', () => {
      cms.njordScope.technologies.splice(Number(btn.dataset.delTech), 1); markDirty(); renderView();
    }));
    document.getElementById('add-nj-tech')?.addEventListener('click', () => {
      cms.njordScope.technologies.push({ id: 'tech-' + Date.now(), name: 'New Efficiency Tech', category: 'Propulsion', fuelSavingPct: 5, roiYears: 2.0, description: 'Describe expected savings and vessel suitability.' });
      markDirty(); renderView();
    });
    document.querySelectorAll('[data-nj-acc]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.njAcc.split(':'); cms.njordScope.acceleratorStages[i][k] = el.value; markDirty();
    }));

    // Core Values
    document.querySelectorAll('[data-val]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.val.split(':'); cms.coreValues[i][k] = el.value; markDirty();
    }));
    document.querySelectorAll('[data-move-val]').forEach((btn) => btn.addEventListener('click', () => {
      const [iStr, dirStr] = btn.dataset.moveVal.split(':');
      const i = Number(iStr); const j = i + Number(dirStr);
      if (j < 0 || j >= cms.coreValues.length) return;
      [cms.coreValues[i], cms.coreValues[j]] = [cms.coreValues[j], cms.coreValues[i]];
      cms.coreValues.forEach((v, idx) => { v.number = String(idx + 1).padStart(2, '0'); });
      markDirty(); renderView();
    }));
    document.querySelectorAll('[data-del-val]').forEach((btn) => btn.addEventListener('click', () => {
      cms.coreValues.splice(Number(btn.dataset.delVal), 1);
      cms.coreValues.forEach((v, idx) => { v.number = String(idx + 1).padStart(2, '0'); });
      markDirty(); renderView();
    }));
    document.getElementById('add-value-btn')?.addEventListener('click', () => {
      const num = String(cms.coreValues.length + 1).padStart(2, '0');
      cms.coreValues.push({ id: 'cv-' + Date.now(), number: num, title: 'New Core Value', tagline: 'Tagline goes here', description: 'Describe how this core value shapes your mission.' });
      markDirty(); renderView();
    });

    // Posts
    document.getElementById('add-post-btn')?.addEventListener('click', () => {
      const id = 'post-' + Date.now();
      cms.posts.unshift({ id, title: 'New Pilot / Case Study', category: 'Case Study', status: 'Published', date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), image: cms.media[0]?.url || 'assets/hero-vessel.jpg', excerpt: 'Short summary displayed on the homepage card.', body: 'Write the full pilot brief or announcement here.' });
      editingPostId = id; markDirty(); renderView();
    });
    document.querySelectorAll('[data-edit-post]').forEach((btn) => btn.addEventListener('click', () => { editingPostId = btn.dataset.editPost; renderView(); }));
    document.querySelectorAll('[data-del-post]').forEach((btn) => btn.addEventListener('click', () => { cms.posts.splice(Number(btn.dataset.delPost), 1); markDirty(); renderView(); }));
    document.getElementById('post-back-btn')?.addEventListener('click', () => { editingPostId = null; renderView(); });
    if (editingPostId) {
      const post = cms.posts.find((p) => p.id === editingPostId);
      if (post) {
        bindInput('ep-title', (v) => { post.title = v; });
        bindInput('ep-cat', (v) => { post.category = v; });
        bindInput('ep-status', (v) => { post.status = v; });
        bindInput('ep-date', (v) => { post.date = v; });
        bindInput('ep-img', (v) => { post.image = v; });
        bindInput('ep-excerpt', (v) => { post.excerpt = v; });
        bindInput('ep-body', (v) => { post.body = v; });
      }
    }

    // Partners & Testimonials
    document.querySelectorAll('[data-part]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.part.split(':'); cms.partners[i][k] = el.value; markDirty();
    }));
    document.querySelectorAll('[data-del-part]').forEach((btn) => btn.addEventListener('click', () => {
      cms.partners.splice(Number(btn.dataset.delPart), 1); markDirty(); renderView();
    }));
    document.getElementById('add-partner-btn')?.addEventListener('click', () => {
      cms.partners.push({ id: 'p-' + Date.now(), name: 'New Partner Org', tier: 'Impact Partner', sector: 'Maritime' }); markDirty(); renderView();
    });
    document.querySelectorAll('[data-test]').forEach((el) => el.addEventListener('input', () => {
      const [i, k] = el.dataset.test.split(':'); cms.testimonials[i][k] = el.value; markDirty();
    }));
    document.querySelectorAll('[data-del-test]').forEach((btn) => btn.addEventListener('click', () => {
      cms.testimonials.splice(Number(btn.dataset.delTest), 1); markDirty(); renderView();
    }));
    document.getElementById('add-test-btn')?.addEventListener('click', () => {
      cms.testimonials.push({ id: 't-' + Date.now(), quote: 'Add partner quote here.', author: 'Executive Name', role: 'Title, Company' }); markDirty(); renderView();
    });

    // Media Library
    document.getElementById('media-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        cms.media.unshift({ id: 'm-' + Date.now(), name: file.name, url: reader.result, type: 'Uploaded' });
        markDirty(); publishAll(); renderView();
      };
      reader.readAsDataURL(file);
    });
    document.getElementById('media-url-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      cms.media.unshift({ id: 'm-' + Date.now(), name: document.getElementById('media-url-name').value, url: document.getElementById('media-url-val').value, type: 'External URL' });
      markDirty(); publishAll(); renderView();
    });
    document.querySelectorAll('[data-copy-media]').forEach((btn) => btn.addEventListener('click', () => {
      navigator.clipboard?.writeText(btn.dataset.copyMedia);
      showToast('Image path copied to clipboard.');
    }));
    document.querySelectorAll('[data-del-media]').forEach((btn) => btn.addEventListener('click', () => {
      cms.media.splice(Number(btn.dataset.delMedia), 1); markDirty(); publishAll(); renderView();
    }));

    // Inquiries
    document.querySelectorAll('[data-inq-status]').forEach((sel) => sel.addEventListener('change', () => {
      inquiries[Number(sel.dataset.inqStatus)].status = sel.value;
      window.MarisCMS.updateInquiries(inquiries);
      updateTopbarMeta();
      showToast('Inquiry status updated.');
    }));
    document.querySelectorAll('[data-del-inq]').forEach((btn) => btn.addEventListener('click', () => {
      inquiries.splice(Number(btn.dataset.delInq), 1);
      window.MarisCMS.updateInquiries(inquiries);
      renderView();
    }));

    // Settings
    bindInput('s-email', (v) => { cms.settings.email = v; });
    bindInput('s-phone', (v) => { cms.settings.phone = v; });
    bindInput('s-addr', (v) => { cms.settings.address = v; });
    bindInput('s-about', (v) => { cms.settings.footerAbout = v; });
    bindInput('s-copy', (v) => { cms.settings.copyright = v; });

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(cms, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `maris-horizon-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON exported!');
    });

    document.getElementById('input-import-json')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          cms = parsed;
          publishAll();
          renderView();
        } catch (err) {
          showToast('Invalid JSON file. Import cancelled.');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-reset-cms')?.addEventListener('click', () => {
      if (confirm('Reset all site content, colors, and values back to default demo data?')) {
        cms = window.MarisCMS.resetCMSData();
        isDirty = false;
        document.getElementById('unsaved-badge').hidden = true;
        renderView();
        showToast('Site reset to default demo data.');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.wp-menu-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingPostId = null;
        switchView(btn.dataset.view);
      });
    });
    document.getElementById('btn-publish-all')?.addEventListener('click', publishAll);
    document.getElementById('admin-menu-toggle')?.addEventListener('click', () => {
      document.getElementById('wp-sidebar')?.classList.toggle('is-open');
    });
    window.addEventListener('hashchange', () => {
      const h = location.hash.replace('#', '');
      if (h && h !== currentView) switchView(h);
    });

    switchView(currentView);
  });
})();
