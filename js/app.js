/**
 * Komorebi Ridge Ryokan - Application Controller
 */
(function (root, factory) {
  if (typeof define === 'function' && define.amd) define(['RyokanStore'], factory);
  else if (typeof module === 'object' && module.exports) module.exports = factory(require('./data.js'));
  else root.RyokanApp = factory(root.RyokanStore);
})(typeof self !== 'undefined' ? self : this, function (store) {
  'use strict';
  // Viva: UMD wrapper connecting RyokanApp to the RyokanStore singleton across browser and module environments.
  // Enforces strict mode so accidental globals or silent errors are caught immediately.

  const STATUS_MAP = {
    ready: 'Certified Ready', cleaning: 'In Turnover',
    inspecting: 'Audit Queue', dirty: 'Needs Turnover', maintenance: 'Maintenance Hold'
  };
  const ICONS = {
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
  };
  const $ = (id) => document.getElementById(id);
  const renderChecklist = (items, key, attr) => items.map((s) => `
    <div class="checklist-item ${s[key] ? 'is-checked' : ''}" ${attr}="${s.id}">
      <div class="custom-checkbox">${ICONS.check}</div>
      <span class="checklist-text">${s.text}</span>
    </div>`).join('');
  // Viva: Centralizes status display labels, SVG checkmarks, DOM lookup ($), and checklist HTML rendering.
  // Prevents duplicating identical status dictionaries and checklist markup across modals and workspaces.

  class ApplicationController {
    constructor() {
      this.activeFilter = 'all';
      this.searchQuery = '';
      this.activeModalRoomId = null;
      this.initCommon();
      this.routePage();
      store.subscribe((data) => {
        this.updateHeaderPill();
        this.refreshActivePage(data);
        if (this.activeModalRoomId) this.renderModalContent(this.activeModalRoomId);
      });
    }
    // Viva: Initializes shared UI elements, routes the active HTML page, and subscribes to RyokanStore updates.
    // Any state change automatically refreshes the header readiness pill, active page, and open modal.

    initCommon() {
      this.updateHeaderPill();
      if (!$('toast-container')) {
        const c = document.createElement('div');
        c.id = 'toast-container'; c.className = 'toast-container';
        document.body.appendChild(c);
      }
      this.initModalContainer();
      document.querySelectorAll('.btn-reset-store').forEach((btn) => btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Reset Komorebi Ridge Ryokan register to initial morning state?')) {
          store.resetToDefault();
          this.showToast('Register restored to morning seed state.', 'success');
        }
      }));
    }

    updateHeaderPill() {
      const stats = store.getStats(), pill = $('ready-rooms-pill');
      if (pill) pill.textContent = `${stats.ready} / ${stats.total} Ready (${stats.readyPercent}%)`;
    }

    showToast(message, type = 'success') {
      const c = $('toast-container');
      if (!c) return;
      const t = document.createElement('div');
      t.className = `toast toast-${type}`;
      t.innerHTML = `<span style="color:${type === 'urgent' ? 'var(--status-urgent)' : 'var(--accent-bronze)'};">✳</span><span>${message}</span>`;
      c.appendChild(t);
      setTimeout(() => {
        t.style.opacity = '0'; t.style.transform = 'translateY(10px)'; t.style.transition = 'all 0.3s ease';
        setTimeout(() => t.remove(), 320);
      }, 3500);
    }
    // Viva: Sets up global UI utilities: the live Ready-Room header counter, toast notifications, and Reset Register buttons.
    // Toasts auto-fade after 3.5 seconds to confirm user actions without interrupting workflow.

    initModalContainer() {
      if ($('room-detail-modal')) return;
      const modal = document.createElement('div');
      modal.id = 'room-detail-modal'; modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true">
          <div class="modal-header">
            <div id="modal-room-title-block"></div>
            <button class="btn-modal-close" aria-label="Close modal">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div style="padding:24px 28px;" id="modal-room-body"></div>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector('.btn-modal-close').addEventListener('click', () => this.closeModal());
      modal.addEventListener('click', (e) => { if (e.target === modal) this.closeModal(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.closeModal(); });
    }

    openRoomModal(id) {
      this.activeModalRoomId = id;
      this.renderModalContent(id);
      $('room-detail-modal')?.classList.add('is-active');
    }

    closeModal() {
      this.activeModalRoomId = null;
      $('room-detail-modal')?.classList.remove('is-active');
    }
    // Viva: Creates and manages the accessible Suite Dossier modal dialog across all pages.
    // Supports closing via the X button, clicking the backdrop, or pressing the Escape key.

    renderModalContent(roomId) {
      const room = store.getRoom(roomId), titleBlock = $('modal-room-title-block'), body = $('modal-room-body');
      if (!room || !titleBlock || !body) return;

      titleBlock.innerHTML = `
        <div>
          <div style="display:flex;align-items:baseline;gap:10px;">
            <span style="font-family:var(--font-serif);font-size:1.8rem;font-weight:700;">Suite ${room.number}</span>
            <span style="font-family:var(--font-serif);font-size:1.1rem;color:var(--accent-bronze);">${room.name}</span>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);text-transform:uppercase;margin-top:2px;">
            ${room.wing} • ${room.floor} • ${room.type}
          </div>
        </div>`;

      body.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:20px;">
          ${room.image ? `
            <div style="position:relative;border-radius:4px;overflow:hidden;border:1px solid var(--border-hairline);aspect-ratio:16/9;">
              <img src="${room.image}" alt="Suite ${room.number} - ${room.name}" style="width:100%;height:100%;object-fit:cover;display:block;">
              <div style="position:absolute;bottom:10px;left:10px;background:rgba(24,25,30,0.82);color:#FFF;padding:4px 10px;font-family:var(--font-mono);font-size:0.68rem;letter-spacing:0.1em;border-radius:2px;">
                SUITE ${room.number} — ARCHITECTURAL VIEW
              </div>
            </div>` : ''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
            <div>
              <label class="form-label">Register Status</label>
              <select class="form-control" id="modal-status-select">
                ${Object.entries(STATUS_MAP).map(([k, v]) => `<option value="${k}" ${room.status === k ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label">Assigned Attendant</label>
              <select class="form-control" id="modal-staff-select">
                <option value="">-- Unassigned --</option>
                ${store.getStaff().map((s) => `<option value="${s.id}" ${room.assignedStaffId === s.id ? 'selected' : ''}>${s.name} (${s.nickname})</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="background:#F6F3EC;border:1px solid var(--border-hairline);padding:16px;border-radius:4px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="form-label" style="margin:0;">Turnaround & Guest Dossier</span>
              ${room.nextArrival.isVip ? `<span style="font-family:var(--font-mono);font-size:0.72rem;background:#FBF1D8;color:#785806;padding:2px 8px;border-radius:2px;font-weight:700;">★ VIP GUEST</span>` : ''}
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:0.86rem;">
              <div><span class="form-label">Previous Departure</span><p style="font-weight:600;margin-top:2px;">${room.checkoutTime}</p><span style="color:var(--ink-muted);font-size:0.8rem;">Guest: ${room.departedGuest || 'Stayover'}</span></div>
              <div><span class="form-label">Incoming Arrival</span><p style="font-weight:600;margin-top:2px;">${room.nextArrival.guestName} (${room.nextArrival.partySize} Guests)</p><span style="color:var(--ink-muted);font-size:0.8rem;">ETA: ${room.nextArrival.eta}</span></div>
            </div>
            ${room.nextArrival.specialRequests ? `<div style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border-hairline);font-size:0.82rem;"><span class="form-label">Special Tea Service & Bedding Protocol</span><p style="color:var(--accent-bronze-dark);margin-top:3px;font-weight:500;">${room.nextArrival.specialRequests}</p></div>` : ''}
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;">
              <span style="font-family:var(--font-serif);font-size:1.15rem;font-weight:600;">6-Step Cleaning Protocol</span>
              <span style="font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-bronze);">${room.cleaningProgress}% Completed</span>
            </div>
            <div class="checklist-container">${renderChecklist(room.cleaningChecklist, 'completed', 'data-step-id')}</div>
          </div>
          <div style="font-size:0.82rem;color:var(--ink-secondary);background:#F6F3EC;padding:12px 16px;border-radius:4px;border-left:2px solid var(--accent-bronze);">
            <strong>Housekeeping Note:</strong> ${room.notes || 'No special conditions noted.'}
          </div>
        </div>`;

      $('modal-status-select').addEventListener('change', (e) => { store.updateRoom(room.id, { status: e.target.value }); this.showToast(`Suite ${room.number} status updated.`); });
      $('modal-staff-select').addEventListener('change', (e) => { store.assignRoom(room.id, e.target.value); this.showToast(`Suite ${room.number} attendant updated.`); });
      body.querySelectorAll('.checklist-item').forEach((el) => el.addEventListener('click', () => store.toggleCleaningStep(room.id, el.getAttribute('data-step-id'))));
    }
    // Viva: Renders the full interactive suite dossier inside the modal, including Suite 305's photo, status/staff selectors, and 6-step checklist.
    // Binds live change and click handlers directly to RyokanStore so edits persist immediately.

    routePage() {
      const p = window.location.pathname.split('/').pop() || 'index.html';
      if (p === 'index.html' || p === '') { this.renderRoomsGrid(); this.initDashboardFilters(); }
      else if (p === 'checkouts.html') this.initCheckoutsPage();
      else if (p === 'assignments.html') this.initAssignmentsPage();
      else if (p === 'inspections.html') this.initInspectionsPage();
      else if (p === 'maintenance.html') this.initMaintenancePage();
    }

    refreshActivePage() {
      const p = window.location.pathname.split('/').pop() || 'index.html';
      if (p === 'index.html' || p === '') this.renderRoomsGrid();
      else if (p === 'checkouts.html') this.renderCheckoutsPage();
      else if (p === 'assignments.html') this.renderAssignmentsPage();
      else if (p === 'inspections.html') this.renderInspectionsPage();
      else if (p === 'maintenance.html') this.renderMaintenancePage();
    }
    // Viva: Lightweight client-side router inspecting window.location.pathname to initialize the active HTML page.
    // refreshActivePage() re-renders only the current page's view whenever store data mutates.

    renderRoomsGrid() {
      const grid = $('rooms-grid-container');
      if (!grid) return;
      const filtered = store.getRooms().filter((r) => {
        const matchF = this.activeFilter === 'all' || r.status === this.activeFilter;
        const q = this.searchQuery.toLowerCase();
        const matchQ = !q || [r.number, r.name, r.nextArrival.guestName, r.wing].some((v) => v.toLowerCase().includes(q));
        return matchF && matchQ;
      });

      if (!filtered.length) {
        grid.innerHTML = `<div style="grid-column:1/-1;padding:60px;text-align:center;border:1px dashed var(--border-dark);border-radius:4px;"><p style="font-family:var(--font-serif);font-size:1.4rem;color:var(--ink-secondary);">No suites match the selected register filter or search query.</p></div>`;
        return;
      }

      grid.innerHTML = filtered.map((r) => {
        const staff = store.getStaffMember(r.assignedStaffId);
        return `
          <div class="editorial-room-card" data-room-id="${r.id}">
            <div class="room-card-masthead">
              <div class="card-num-title">
                <span class="card-room-num">Suite ${r.number}</span>
                <span class="card-room-name">${r.name}</span>
              </div>
              <span class="editorial-status-pill status-${r.status}">${STATUS_MAP[r.status] || r.status}</span>
            </div>
            <div class="room-card-content">
              <div class="card-meta-line"><span>${r.wing}</span><span>${r.floor}</span></div>
              <div class="card-arrival-dossier">
                <div class="card-arrival-guest">
                  <span>${r.nextArrival.guestName}</span>
                  ${r.nextArrival.isVip ? `<span class="vip-badge">VIP</span>` : ''}
                </div>
                <div class="card-arrival-eta">ETA: ${r.nextArrival.eta} • ${r.nextArrival.partySize} Guests</div>
              </div>
              <div class="card-progress-label"><span>TURNOVER PROGRESS</span><span>${r.cleaningProgress}%</span></div>
              <div class="card-progress-track"><div class="card-progress-fill" style="width:${r.cleaningProgress}%;"></div></div>
            </div>
            <div class="room-card-footer">
              <span class="card-attendant-label">Attendant: <strong>${staff ? staff.name : 'Unassigned'}</strong></span>
              <span class="card-inspect-link">Inspect Dossier ↗</span>
            </div>
          </div>`;
      }).join('');

      grid.querySelectorAll('.editorial-room-card').forEach((card) =>
        card.addEventListener('click', () => this.openRoomModal(card.getAttribute('data-room-id')))
      );
    }
    // Viva: Filters suites by status and search query, then renders the vintage sakura washi cards on index.html.
    // Attaches click listeners to each card to open its detailed modal dossier.

    initDashboardFilters() {
      const buttons = document.querySelectorAll('.filter-status-btn');
      buttons.forEach((btn) => btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeFilter = btn.getAttribute('data-filter');
        this.renderRoomsGrid();
      }));

      const search = $('room-search-input');
      if (search) {
        search.addEventListener('input', (e) => { this.searchQuery = e.target.value; this.renderRoomsGrid(); });
        this.initSearchTypewriter(search);
      }
    }

    initSearchTypewriter(search) {
      const icon = $('search-sakura-emblem');
      const phrases = [
        'Komorebi Ridge Ryokan',
        'Komorebi Ridge — Search Suites (e.g. 305)',
        'Komorebi Ridge — Search Guests (e.g. Lord Tachibana)',
        'Komorebi Ridge — Search Wings (e.g. East Garden)',
        'Komorebi Ridge — White-Glove Innkeeping'
      ];
      let pi = 0, ci = 0, del = false, paused = false, timer = null;

      const tick = () => {
        if (paused || document.activeElement === search || search.value.trim()) return;
        const text = phrases[pi];
        ci += del ? -1 : 1;
        search.setAttribute('placeholder', text.substring(0, ci));
        if (!del && ci === text.length) { del = true; timer = setTimeout(tick, 2600); return; }
        if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; timer = setTimeout(tick, 400); return; }
        timer = setTimeout(tick, del ? 32 : 65);
      };
      tick();

      search.addEventListener('focus', () => {
        paused = true; clearTimeout(timer);
        if (!search.value.trim()) search.setAttribute('placeholder', 'Type suite number, guest, or wing...');
        if (icon) icon.style.transform = 'rotate(25deg) scale(1.18)';
      });
      search.addEventListener('blur', () => {
        if (icon) icon.style.transform = 'rotate(0deg) scale(1)';
        if (!search.value.trim()) { paused = false; ci = 0; del = false; clearTimeout(timer); tick(); }
      });
      if (icon) icon.addEventListener('click', () => { icon.style.transform = 'rotate(360deg) scale(1.25)'; search.focus(); });
      window.addEventListener('keydown', (e) => {
        const editing = ['input', 'textarea', 'select'].includes(document.activeElement.tagName.toLowerCase());
        if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !editing)) { e.preventDefault(); search.focus(); }
      });
    }
    // Viva: Binds dashboard filter tabs, live search input, Cmd+K / "/" keyboard shortcuts, and the animated typewriter placeholder.
    // Pauses typing cleanly while the user focuses or types in the search box and spins the sakura emblem on click.

    initCheckoutsPage() {
      this.renderCheckoutsPage();
      const btns = document.querySelectorAll('.filter-turnaround-btn');
      btns.forEach((btn) => btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderCheckoutsPage(btn.getAttribute('data-filter'));
      }));
    }

    renderCheckoutsPage(mode = 'all') {
      const tbody = $('turnaround-table-body');
      if (!tbody) return;
      let rooms = store.getRooms().slice();
      if (mode === 'critical') rooms = rooms.filter((r) => r.turnaroundUrgency === 'critical');
      else if (mode === 'vip') rooms = rooms.filter((r) => r.nextArrival.isVip);
      else if (mode === 'pending') rooms = rooms.filter((r) => r.status !== 'ready');

      const rank = { critical: 0, high: 1, low: 2 };
      rooms.sort((a, b) => rank[a.turnaroundUrgency] - rank[b.turnaroundUrgency]);

      tbody.innerHTML = rooms.map((r) => {
        const staff = store.getStaffMember(r.assignedStaffId);
        return `
          <tr style="cursor:pointer;" class="turnaround-row" data-room-id="${r.id}">
            <td><div style="display:flex;align-items:baseline;gap:8px;"><span style="font-family:var(--font-serif);font-size:1.25rem;font-weight:700;">Suite ${r.number}</span><span style="font-family:var(--font-serif);color:var(--accent-bronze-dark);">${r.name}</span></div><div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);text-transform:uppercase;">${r.wing} • ${r.floor}</div></td>
            <td><div style="font-weight:600;">${r.checkoutTime}</div><div style="font-size:0.78rem;color:var(--ink-muted);">Departed: ${r.departedGuest || 'Stayover'}</div></td>
            <td><div style="display:flex;align-items:center;gap:6px;"><span style="font-weight:600;">${r.nextArrival.guestName}</span>${r.nextArrival.isVip ? `<span style="font-family:var(--font-mono);font-size:0.65rem;color:#785806;background:#FBF1D8;padding:1px 4px;border-radius:2px;">VIP</span>` : ''}</div><div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-bronze-dark);">ETA: ${r.nextArrival.eta} (${r.nextArrival.partySize} Guests)</div></td>
            <td><div style="max-width:260px;font-size:0.8rem;color:var(--ink-secondary);">${r.nextArrival.specialRequests || 'Standard Ryokan tea and yukata preparation.'}</div></td>
            <td><span class="editorial-status-pill status-${r.status}">${STATUS_MAP[r.status] || r.status}</span><div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);margin-top:4px;">Attendant: ${staff ? staff.name : 'Unassigned'}</div></td>
            <td><span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:600;text-transform:uppercase;color:${r.turnaroundUrgency === 'critical' ? 'var(--status-urgent)' : 'var(--ink-primary)'};">${r.turnaroundUrgency}</span></td>
            <td><span style="font-size:0.8rem;font-weight:600;color:var(--ink-primary);">Manage ↗</span></td>
          </tr>`;
      }).join('');
      tbody.querySelectorAll('.turnaround-row').forEach((row) => row.addEventListener('click', () => this.openRoomModal(row.getAttribute('data-room-id'))));
    }
    // Viva: Renders the Turnaround Matrix on checkouts.html, sorting rooms by urgency (critical, high, low).
    // Supports filtering by critical, VIP, or pending turnarounds and opens the room modal on row click.

    initAssignmentsPage() { this.selectedAttendantRoomId = null; this.renderAssignmentsPage(); }

    renderAssignmentsPage() {
      const roster = $('staff-roster-grid'), unassigned = $('unassigned-rooms-list'), workspace = $('attendant-cleaning-workspace');
      const staff = store.getStaff(), rooms = store.getRooms();

      if (roster) {
        roster.innerHTML = staff.map((m) => {
          const assigned = rooms.filter((r) => r.assignedStaffId === m.id);
          const active = m.activeRoomId ? store.getRoom(m.activeRoomId) : null;
          return `
            <div style="background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:4px;padding:20px;display:flex;flex-direction:column;gap:12px;">
              <div style="display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--border-subtle);padding-bottom:12px;">
                <div style="width:38px;height:38px;border-radius:2px;background:var(--ink-primary);color:#FFF;display:flex;align-items:center;justify-content:center;font-family:var(--font-serif);font-size:1.1rem;font-weight:700;">${m.name.charAt(0)}</div>
                <div><div style="font-family:var(--font-serif);font-size:1.2rem;font-weight:700;line-height:1.1;">${m.name}</div><div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-bronze);text-transform:uppercase;">${m.role}</div></div>
              </div>
              <div style="font-size:0.8rem;color:var(--ink-secondary);"><strong>Craft Specialty:</strong> ${m.specialty}</div>
              <div style="font-family:var(--font-mono);font-size:0.74rem;background:#F6F3EC;padding:10px;border-radius:2px;display:flex;flex-direction:column;gap:4px;">
                <div style="display:flex;justify-content:space-between;"><span>STATUS:</span><strong>${m.status}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span>ACTIVE LOCATION:</span><span>${active ? `Suite ${active.number}` : 'Engawa Break'}</span></div>
                <div style="display:flex;justify-content:space-between;"><span>ASSIGNED SUITES:</span><span>${assigned.map((r) => r.number).join(', ') || 'None'}</span></div>
              </div>
            </div>`;
        }).join('');
      }

      if (unassigned) {
        const todo = rooms.filter((r) => !r.assignedStaffId && r.status !== 'ready');
        unassigned.innerHTML = todo.length ? todo.map((r) => `
          <div style="background:#FFF;border:1px solid var(--border-hairline);border-radius:4px;padding:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="display:flex;align-items:baseline;gap:8px;"><span style="font-family:var(--font-serif);font-size:1.2rem;font-weight:700;">Suite ${r.number}</span><span style="font-size:0.88rem;color:var(--accent-bronze-dark);">${r.name}</span></div>
              <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);">ARRIVAL: ${r.nextArrival.guestName} (${r.nextArrival.eta})</div>
            </div>
            <select class="form-control select-quick-assign" data-room-id="${r.id}" style="font-size:0.8rem;padding:5px 8px;">
              <option value="">Assign Attendant...</option>
              ${staff.map((s) => `<option value="${s.id}">${s.name} (${s.nickname})</option>`).join('')}
            </select>
          </div>`).join('') : `<div style="padding:20px;text-align:center;color:var(--ink-muted);font-size:0.88rem;">All turnover suites are allocated to attendants.</div>`;

        unassigned.querySelectorAll('.select-quick-assign').forEach((sel) => sel.addEventListener('change', (e) => {
          if (e.target.value) { store.assignRoom(sel.getAttribute('data-room-id'), e.target.value); this.showToast(`Suite ${sel.getAttribute('data-room-id')} assigned.`); }
        }));
      }

      if (workspace) {
        const activeRooms = rooms.filter((r) => r.status === 'cleaning' || r.status === 'dirty');
        if (!activeRooms.length) { workspace.innerHTML = `<div style="padding:32px;text-align:center;color:var(--ink-muted);">No active cleaning sessions. Select a suite to begin turnover.</div>`; return; }
        if (!this.selectedAttendantRoomId || !store.getRoom(this.selectedAttendantRoomId)) this.selectedAttendantRoomId = activeRooms[0].id;
        const room = store.getRoom(this.selectedAttendantRoomId), att = store.getStaffMember(room.assignedStaffId);

        workspace.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px;border-bottom:1px solid var(--border-hairline);padding-bottom:12px;">
            <div>
              <div style="display:flex;align-items:baseline;gap:8px;"><span style="font-family:var(--font-serif);font-size:1.6rem;font-weight:700;">Suite ${room.number}</span><span style="font-family:var(--font-serif);font-size:1.1rem;color:var(--accent-bronze);">${room.name}</span></div>
              <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);">ATTENDANT: ${att ? att.name : 'Unassigned'} • ETA: ${room.nextArrival.eta}</div>
            </div>
            <select id="attendant-room-switcher" class="form-control" style="font-size:0.8rem;padding:5px 8px;">
              ${activeRooms.map((r) => `<option value="${r.id}" ${r.id === room.id ? 'selected' : ''}>Switch to Suite ${r.number}</option>`).join('')}
            </select>
          </div>
          <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);margin-bottom:4px;"><span>PROTOCOL COMPLETION</span><span>${room.cleaningProgress}%</span></div>
            <div style="height:2px;background:var(--border-hairline);"><div style="height:100%;width:${room.cleaningProgress}%;background:var(--accent-bronze);"></div></div>
          </div>
          <div class="checklist-container" style="margin-bottom:20px;">${renderChecklist(room.cleaningChecklist, 'completed', 'data-cleaning-step')}</div>
          <button class="btn-solid-dark" id="btn-submit-inspection" style="width:100%;justify-content:center;"><span>Submit for White-Glove Supervisor Audit ↗</span></button>`;

        $('attendant-room-switcher')?.addEventListener('change', (e) => { this.selectedAttendantRoomId = e.target.value; this.renderAssignmentsPage(); });
        workspace.querySelectorAll('[data-cleaning-step]').forEach((el) => el.addEventListener('click', () => store.toggleCleaningStep(room.id, el.getAttribute('data-cleaning-step'))));
        $('btn-submit-inspection')?.addEventListener('click', () => { store.finishCleaning(room.id); this.showToast(`Suite ${room.number} submitted to Audit Queue!`); });
      }
    }
    // Viva: Renders the three sections of assignments.html: staff roster, unassigned room queue, and interactive cleaning workspace.
    // Lets attendants check off the 6-step protocol and submit finished suites directly to the supervisor audit queue.

    initInspectionsPage() { this.selectedInspectionRoomId = null; this.renderInspectionsPage(); }

    renderInspectionsPage() {
      const queue = $('inspection-rooms-queue'), workspace = $('inspection-audit-workspace');
      if (!queue || !workspace) return;
      const pending = store.getRooms().filter((r) => r.status === 'inspecting');

      if (!pending.length) {
        queue.innerHTML = `<div style="padding:16px;text-align:center;color:var(--ink-muted);font-size:0.84rem;">No suites pending supervisor audit.</div>`;
        workspace.innerHTML = `<div style="padding:48px 24px;text-align:center;color:var(--ink-muted);"><div style="font-family:var(--font-serif);font-size:1.6rem;margin-bottom:8px;color:var(--ink-primary);">All Suites Inspected & Released</div><p style="font-size:0.88rem;max-width:440px;margin:0 auto;">Completed turnarounds appear here automatically for Ren Ogata's white-glove certification.</p></div>`;
        return;
      }

      if (!this.selectedInspectionRoomId || !pending.some((r) => r.id === this.selectedInspectionRoomId)) this.selectedInspectionRoomId = pending[0].id;
      queue.innerHTML = pending.map((r) => {
        const staff = store.getStaffMember(r.assignedStaffId), sel = r.id === this.selectedInspectionRoomId;
        return `
          <div style="padding:12px 14px;background:${sel ? '#F6F3EC' : '#FFF'};border:1px solid ${sel ? 'var(--ink-primary)' : 'var(--border-hairline)'};border-radius:4px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;" data-insp-room-id="${r.id}">
            <div><div style="font-family:var(--font-serif);font-size:1.15rem;font-weight:700;">Suite ${r.number}</div><div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);text-transform:uppercase;">Cleaned by ${staff ? staff.name : 'Attendant'}</div></div>
            <span style="font-family:var(--font-mono);font-size:0.7rem;font-weight:600;text-transform:uppercase;">${r.turnaroundUrgency}</span>
          </div>`;
      }).join('');
      queue.querySelectorAll('[data-insp-room-id]').forEach((el) => el.addEventListener('click', () => { this.selectedInspectionRoomId = el.getAttribute('data-insp-room-id'); this.renderInspectionsPage(); }));

      const room = store.getRoom(this.selectedInspectionRoomId), cleaner = store.getStaffMember(room.assignedStaffId);
      workspace.innerHTML = `
        <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:16px;border-bottom:1px solid var(--border-hairline);padding-bottom:14px;">
          <div><div style="display:flex;align-items:baseline;gap:10px;"><span style="font-family:var(--font-serif);font-size:2rem;font-weight:700;">Suite ${room.number}</span><span style="font-family:var(--font-serif);font-size:1.25rem;color:var(--accent-bronze);">${room.name}</span></div><div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--ink-muted);text-transform:uppercase;">${room.wing} • Attendant: <strong>${cleaner ? cleaner.name : 'Guild'}</strong></div></div>
          <span class="editorial-status-pill status-inspecting">Under White-Glove Audit</span>
        </div>
        <div style="background:#F6F3EC;padding:14px 18px;border-radius:4px;margin-bottom:20px;font-size:0.86rem;display:flex;justify-content:space-between;align-items:center;">
          <div><strong>Guest:</strong> ${room.nextArrival.guestName} (${room.nextArrival.partySize} Guests)<div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--ink-muted);margin-top:2px;">ETA: ${room.nextArrival.eta}</div></div>
          ${room.nextArrival.isVip ? `<span style="font-family:var(--font-mono);font-size:0.72rem;background:#FBF1D8;color:#785806;padding:2px 8px;border-radius:2px;font-weight:700;">★ VIP PROTOCOL</span>` : ''}
        </div>
        <h4 style="font-family:var(--font-serif);font-size:1.2rem;margin-bottom:12px;">6-Point White-Glove Supervisor Inspection Checklist</h4>
        <div class="checklist-container" style="margin-bottom:24px;">${renderChecklist(room.inspectionChecklist, 'passed', 'data-insp-item-id')}</div>
        <div style="display:flex;justify-content:flex-end;gap:14px;border-top:1px solid var(--border-hairline);padding-top:20px;">
          <button class="btn-solid-dark" style="background:#FFF;color:var(--status-urgent);border-color:var(--status-urgent);" id="btn-reject-inspection"><span>Flag Defect & Return to Attendant</span></button>
          <button class="btn-solid-dark" id="btn-approve-inspection"><span>Approve & Release to Ready ↗</span></button>
        </div>`;

      workspace.querySelectorAll('[data-insp-item-id]').forEach((el) => el.addEventListener('click', () => store.toggleInspectionItem(room.id, el.getAttribute('data-insp-item-id'))));
      $('btn-approve-inspection')?.addEventListener('click', () => { store.approveInspection(room.id, 'Ren Ogata'); this.showToast(`Suite ${room.number} certified & released to Ready!`); });
      $('btn-reject-inspection')?.addEventListener('click', () => {
        const reason = prompt('Specify the defect observed:');
        if (reason !== null) { store.rejectInspection(room.id, 'Ren Ogata', reason); this.showToast(`Suite ${room.number} returned for corrections.`, 'warning'); }
      });
    }
    // Viva: Manages the Supervisor Audit Queue on inspections.html with a selectable pending list and 6-point checklist.
    // Allows approving suites to Certified Ready or flagging defects to return them to cleaning.

    initMaintenancePage() { this.renderMaintenancePage(); this.initMaintenanceForm(); }

    renderMaintenancePage() {
      const container = $('maintenance-issues-list');
      if (!container) return;
      const issues = store.getMaintenanceIssues();
      if (!issues.length) {
        container.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-muted);">No open conditions. All facilities and onsen tubs are in optimal condition.</div>`;
        return;
      }

      container.innerHTML = issues.map((issue) => `
        <div style="background:var(--bg-card);border:1px solid var(--border-hairline);border-radius:4px;padding:20px;display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <div><div style="font-family:var(--font-serif);font-size:1.3rem;font-weight:700;">${issue.title}</div><div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted);text-transform:uppercase;margin-top:2px;">Suite ${issue.roomNumber} (${issue.roomName}) • ${issue.category} • ${issue.reportedAt} by ${issue.reportedBy}</div></div>
            <span class="editorial-status-pill status-${issue.status === 'resolved' ? 'ready' : 'maintenance'}">${issue.status.replace('_', ' ')}</span>
          </div>
          <div style="font-size:0.86rem;color:var(--ink-secondary);">${issue.description}</div>
          <div style="font-size:0.82rem;background:#F6F3EC;padding:10px 14px;border-radius:2px;border-left:2px solid var(--accent-bronze);"><strong>Craftsperson Action:</strong> ${issue.actionTaken}</div>
          ${issue.status !== 'resolved' ? `<div style="display:flex;justify-content:flex-end;margin-top:6px;"><button class="btn-solid-dark btn-resolve-issue" data-issue-id="${issue.id}" style="padding:8px 16px;font-size:0.82rem;"><span>Mark Repaired & Release Suite ↗</span></button></div>` : ''}
        </div>`).join('');

      container.querySelectorAll('.btn-resolve-issue').forEach((btn) => btn.addEventListener('click', () => {
        const note = prompt('Enter craftsperson repair summary:', 'Repaired and verified leak-free.');
        if (note !== null) { store.resolveMaintenance(btn.getAttribute('data-issue-id'), note); this.showToast('Condition resolved. Suite unblocked.'); }
      }));
    }

    initMaintenanceForm() {
      const form = $('report-maintenance-form'), select = $('maint-room-select');
      if (!form || !select) return;
      select.innerHTML = store.getRooms().map((r) => `<option value="${r.id}">Suite ${r.number} — ${r.name}</option>`).join('');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const roomId = select.value, title = $('maint-title-input').value.trim(), desc = $('maint-desc-input').value.trim();
        if (!title || !desc) { alert('Please provide an issue title and description.'); return; }
        store.reportMaintenance(roomId, {
          title, category: $('maint-category-select').value, severity: $('maint-severity-select').value,
          description: desc, blocksRoom: $('maint-block-checkbox').checked, reportedBy: 'Housekeeping Staff'
        });
        form.reset();
        this.showToast(`Defect logged for Suite ${roomId}.`, 'warning');
      });
    }
    // Viva: Renders the Maintenance & Conditions log on maintenance.html and handles new defect form submissions.
    // Resolving a defect prompts for a repair note and unblocks the associated suite in RyokanStore.
  }

  const start = () => { window.ryokanApp = new ApplicationController(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
  return ApplicationController;
  // Viva: Instantiates ApplicationController once the DOM is ready and exposes it as window.ryokanApp.
  // Returns the class to support both browser script tags and CommonJS/AMD environments.
});
