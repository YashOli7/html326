/**
 * Komorebi Ridge Ryokan - Core Data Store & LocalStorage Manager
 */
(function (root, factory) {
  if (typeof define === 'function' && define.amd) define([], factory);
  else if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RyokanStore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Viva: Universal Module Definition (UMD) wrapper exposing RyokanStore globally in browsers and Node.
  // Ensures strict mode execution without polluting the global namespace.

  const STORAGE_KEY = 'komorebi_ryokan_store_v2';

  const DEFAULT_CLEANING = [
    { id: 'step_1', text: 'Air out tatami mats & slide open shoji screens' },
    { id: 'step_2', text: 'Strip futon linens & replace with crisp organic bleached cotton' },
    { id: 'step_3', text: 'Scrub and oil Hinoki cypress onsen tub with natural citrus balm' },
    { id: 'step_4', text: 'Replenish ceremonial Uji matcha, fresh wagashi & spring kettle' },
    { id: 'step_5', text: 'Vacuum rush-grass tatami along the grain & dust cedar beams' },
    { id: 'step_6', text: 'Set fresh seasonal flower arrangement & pressed yukata' }
  ];

  const DEFAULT_INSPECTION = [
    { id: 'insp_1', text: 'Tatami aroma is fresh; seams free of dust; zero discoloration' },
    { id: 'insp_2', text: 'Hinoki tub immaculate, dry brim, cedar ladle centered on bamboo tray' },
    { id: 'insp_3', text: 'Tea canister sealed, handmade ceramic cups spotless, wagashi fresh' },
    { id: 'insp_4', text: 'Yukata pressed and folded by guest heights with paired indigo obi' },
    { id: 'insp_5', text: 'Shoji lattice slides silently; rice paper pristine without puncture' },
    { id: 'insp_6', text: 'Paper lanterns calibrated to gentle 2200K sunset golden glow' }
  ];
  // Viva: Defines the standard 6-step Ryokan cleaning protocol and 6-point white-glove supervisor audit.
  // Templates are cloned per room so each suite tracks independent completion states.

  const buildChecklist = (doneCount = 0) => DEFAULT_CLEANING.map((s, i) => ({ ...s, completed: i < doneCount }));
  const buildAudit = (passCount = 0) => DEFAULT_INSPECTION.map((s, i) => ({ ...s, passed: i < passCount }));
  const makeRoom = (cfg) => ({
    ...cfg,
    id: cfg.number,
    cleaningChecklist: buildChecklist(cfg.doneSteps || 0),
    inspectionChecklist: buildAudit(cfg.passSteps || 0)
  });
  // Viva: Compact factory helpers that clone default checklists with a specified number of completed steps.
  // Eliminates repetitive boilerplate across the 12 initial suite records.

  const INITIAL_SEED_DATA = {
    settings: {
      innName: 'Komorebi Ridge Ryokan',
      innSubtitle: 'Hillside Sanctuary',
      location: 'Mount Hakone Western Slope, Kanagawa',
      currentSeason: 'Late Autumn / First Frost',
      currentDate: 'Thursday, November 19, 2026',
      currentTime: '11:45 AM',
      weather: { condition: 'Misty Mountain Breeze', temp: '14°C', icon: 'mist' }
    },
    staff: [
      { id: 's1', name: 'Hana Shimizu', nickname: 'Hana', role: 'Senior Room Attendant', specialty: 'Tatami Care & Floral Arrangement', experience: '8 years at Komorebi', shift: 'Morning Shift (07:00 – 15:30)', status: 'Active Cleaning', activeRoomId: '103', avatarColor: '#5A8F69', bio: 'Meticulous tatami artisan who knows the grain and aroma of every rush-grass mat in the East Garden wing.' },
      { id: 's2', name: 'Kenji Sato', nickname: 'Kenji', role: 'Hinoki & Bath Artisan', specialty: 'Natural Timber Restoration & Hot Springs', experience: '5 years at Komorebi', shift: 'Morning Shift (07:30 – 16:00)', status: 'Available', activeRoomId: null, avatarColor: '#D99B43', bio: 'Master of woodcraft who maintains the fragrant Hinoki cypress tubs and volcanic mineral hot water balances.' },
      { id: 's3', name: 'Mei Kurosawa', nickname: 'Mei', role: 'Turnaround & Linen Specialist', specialty: 'Speed Turnaround & Cotton Folding', experience: '3 years at Komorebi', shift: 'Peak Turnaround (09:00 – 17:30)', status: 'Active Cleaning', activeRoomId: '204', avatarColor: '#C85A53', bio: 'Swift and graceful attendant renowned for crisp futon dressing and impeccable tea set preparation.' },
      { id: 's4', name: 'Sora Hayashi', nickname: 'Sora', role: 'Junior Room Attendant', specialty: 'Engawa Terraces & Courtyard Paths', experience: '1 year at Komorebi', shift: 'Morning Shift (08:00 – 16:30)', status: 'Available', activeRoomId: null, avatarColor: '#5B6B8C', bio: 'Apprentice room attendant dedicated to silent footwork, courtyard moss raking, and lantern upkeep.' },
      { id: 's5', name: 'Ren Ogata', nickname: 'Ren', role: 'Senior Housekeeping Supervisor', specialty: 'Quality Audits & VIP Welcoming Protocol', experience: '12 years in Ryokan Hospitality', shift: 'All-Day Supervisor (07:00 – 18:00)', status: 'On Inspection', activeRoomId: '305', avatarColor: '#6E4F3A', bio: 'Head supervisor holding the final standard of warm hospitality and white-glove readiness.' }
    ],
    rooms: [
      makeRoom({ number: '101', name: 'Cedar Whisper', wing: 'East Garden Wing', floor: '1F', type: 'Garden View Tatami', size: '12 Tatami Mats + 4-Mat Engawa', features: ['Moss garden outlook', 'Cedar timber ceiling', 'Stone basin view', 'Private tea nook'], status: 'ready', assignedStaffId: 's1', turnaroundUrgency: 'low', checkoutTime: '09:45 AM (Departed)', departedGuest: 'Mr. & Mrs. Abe', nextArrival: { guestName: 'Prof. J. Norstein', partySize: 2, eta: '16:00 (Standard)', isVip: false, specialRequests: 'Prefers roasted hojicha over green tea; quiet room for reading.' }, cleaningProgress: 100, doneSteps: 6, passSteps: 6, lastInspectedBy: 'Ren Ogata', lastInspectedAt: '10:45 AM Today', maintenanceIssueId: null, notes: 'Room in pristine condition. Tea set is set with autumn maple leaf sweets.' }),
      makeRoom({ number: '102', name: 'Moss Courtyard', wing: 'East Garden Wing', floor: '1F', type: 'Courtyard Suite with Stone Basin', size: '14 Tatami Mats + Veranda', features: ['Direct moss garden access', 'Granite soaking basin', 'Paper shoji partitions', 'Buckwheat pillow closet'], status: 'dirty', assignedStaffId: null, turnaroundUrgency: 'critical', checkoutTime: '10:15 AM (Departed)', departedGuest: 'The Hoshino Party', nextArrival: { guestName: 'Dr. Arisawa & Family', partySize: 4, eta: '13:30 (Early Arrival Requested)', isVip: true, specialRequests: 'Requires 2 extra children futons, non-allergenic linen, fresh bamboo toys.' }, cleaningProgress: 0, doneSteps: 0, passSteps: 0, lastInspectedBy: null, lastInspectedAt: null, maintenanceIssueId: null, notes: 'Needs immediate assignment! VIP early arrival in under 2 hours.' }),
      makeRoom({ number: '103', name: 'Stream Pavilion', wing: 'East Garden Wing', floor: '1F', type: 'Engawa Veranda Room', size: '10 Tatami Mats + Babbling Brook Deck', features: ['Sound of mountain brook', 'Reclining tatami seats', 'Hinoki interior tub'], status: 'cleaning', assignedStaffId: 's1', turnaroundUrgency: 'high', checkoutTime: '10:30 AM (Departed)', departedGuest: 'Ms. Keiko Moriyama', nextArrival: { guestName: 'Ambassador K. Tanaka', partySize: 2, eta: '14:45 (Standard)', isVip: true, specialRequests: 'Cypress aromatherapy oils, double matcha portion, fresh mountain spring water carafe.' }, cleaningProgress: 65, doneSteps: 4, passSteps: 0, lastInspectedBy: null, lastInspectedAt: null, maintenanceIssueId: null, notes: 'Hana is currently vacuuming tatami and arranging seasonal camellia flowers.' }),
      makeRoom({ number: '201', name: 'Sakura Canopy', wing: 'West Pavilion', floor: '2F', type: 'Open-Air Cedar Bath Suite', size: '16 Tatami Mats + Sky Terrace', features: ['Balcony viewing century-old Sakura', 'Private outdoor cedar tub', 'Alcove with calligraphic scroll'], status: 'inspecting', assignedStaffId: 's2', turnaroundUrgency: 'high', checkoutTime: '10:00 AM (Departed)', departedGuest: 'Y. Matsuoka', nextArrival: { guestName: 'Mr. David Chen & Partner', partySize: 2, eta: '14:30 (Standard)', isVip: false, specialRequests: 'Anniversary celebration. Welcome card and two celebratory wooden sake cups requested.' }, cleaningProgress: 100, doneSteps: 6, passSteps: 3, lastInspectedBy: 'Ren Ogata', lastInspectedAt: 'In Progress by Ren', maintenanceIssueId: null, notes: 'Cleaning completed by Kenji. Supervisor Ren is verifying the cedar bath water flow.' }),
      makeRoom({ number: '202', name: 'Pine Shadow', wing: 'West Pavilion', floor: '2F', type: 'Standard Tatami Chamber', size: '10 Tatami Mats', features: ['Black pine courtyard view', 'Deep wooden soaking tub', 'Floral alcove'], status: 'ready', assignedStaffId: 's4', turnaroundUrgency: 'low', checkoutTime: 'Stayover (Day 2 of 3)', departedGuest: null, nextArrival: { guestName: 'Stayover: Mr. & Mrs. Iida', partySize: 2, eta: 'Currently sightseeing in valley', isVip: false, specialRequests: 'Midday tidy-up requested: fresh towels, new tea bag canister, trash emptied.' }, cleaningProgress: 100, doneSteps: 6, passSteps: 6, lastInspectedBy: 'Ren Ogata', lastInspectedAt: '11:15 AM Today', maintenanceIssueId: null, notes: 'Stayover midday service completed. Room refreshed, fresh towels hung.' }),
      makeRoom({ number: '203', name: 'Mountain Spring', wing: 'West Pavilion', floor: '2F', type: 'Twin Futon Alcove', size: '12 Tatami Mats', features: ['Granite hot spring bath', 'Cedar louvers', 'Forest mountain view'], status: 'dirty', assignedStaffId: null, turnaroundUrgency: 'high', checkoutTime: '11:00 AM (Departed)', departedGuest: 'The Takahashi Group', nextArrival: { guestName: 'Ms. Reiko Shinohara', partySize: 1, eta: '15:15 (Standard)', isVip: false, specialRequests: 'Writer retreat. Prefers extra desk lamp, calligraphy brush set, and silent quiet hours.' }, cleaningProgress: 0, doneSteps: 0, passSteps: 0, lastInspectedBy: null, lastInspectedAt: null, maintenanceIssueId: null, notes: 'Departed guest left room neat. Standard turnover needed before 15:00.' }),
      makeRoom({ number: '204', name: 'Cloud Pavilion', wing: 'West Pavilion', floor: '2F', type: 'Panorama Mountain View Suite', size: '15 Tatami Mats + Sunken Hearth', features: ['Panoramic view of rolling clouds', 'Ceramic outdoor bath', 'Traditional hearth nook'], status: 'cleaning', assignedStaffId: 's3', turnaroundUrgency: 'high', checkoutTime: '10:45 AM (Departed)', departedGuest: 'Mr. Hiroshi Ogawa', nextArrival: { guestName: 'Lady Suzuran & Guest', partySize: 2, eta: '14:30 (Early Check-in Confirmed)', isVip: true, specialRequests: 'Traditional sencha ceremony setup with fresh sweets; plum wine chilled in mini-cellar.' }, cleaningProgress: 40, doneSteps: 2, passSteps: 0, lastInspectedBy: null, lastInspectedAt: null, maintenanceIssueId: null, notes: 'Mei is scrubbing the ceramic bath and airing out the futon compartment.' }),
      makeRoom({ number: '301', name: 'Lantern Loft', wing: 'Upper Ridge', floor: '3F', type: 'High Gable Attic Chamber', size: '12 Tatami Mats + Triangular Skylight', features: ['Exposed cedar rafters', 'Paper and bamboo lanterns', 'Cypress deep bath tub'], status: 'ready', assignedStaffId: 's4', turnaroundUrgency: 'low', checkoutTime: '09:30 AM (Departed)', departedGuest: 'The Ono Family', nextArrival: { guestName: 'S. Watanabe', partySize: 2, eta: '17:00 (Evening Arrival)', isVip: false, specialRequests: 'Requested late dinner service upon arrival.' }, cleaningProgress: 100, doneSteps: 6, passSteps: 6, lastInspectedBy: 'Ren Ogata', lastInspectedAt: '10:30 AM Today', maintenanceIssueId: null, notes: 'Fully inspected and sealed with Komorebi silk cord. Awaiting evening guest.' }),
      makeRoom({ number: '302', name: 'Bamboo Mist', wing: 'Upper Ridge', floor: '3F', type: 'Bamboo Garden Chamber', size: '14 Tatami Mats', features: ['Bamboo grove acoustic shield', 'Round moon window', 'Natural stone onsen'], status: 'maintenance', assignedStaffId: null, turnaroundUrgency: 'critical', checkoutTime: '09:00 AM (Departed)', departedGuest: 'Mr. T. Fujisawa', nextArrival: { guestName: 'Architect K. Kuma', partySize: 2, eta: '16:30 (Standard)', isVip: true, specialRequests: 'Wants to inspect traditional bamboo joinery. Special room request.' }, cleaningProgress: 20, doneSteps: 1, passSteps: 0, lastInspectedBy: null, lastInspectedAt: null, maintenanceIssueId: 'm1', notes: 'BLOCKED: Hinoki tub drain valve leaking slowly into bamboo sub-floor. Plumber dispatched.' }),
      makeRoom({ number: '305', name: 'Hinoki Suite', image: 'assets/suite-305-hinoki-master.jpg', wing: 'Upper Ridge', floor: '3F', type: 'Master Suite & Private Cypress Bath', size: '20 Tatami Mats + Two Tearooms', features: ['Handcrafted 100-year aged Hinoki onsen', 'Private garden bridge', 'Original ink paintings', 'Heated stone floor'], status: 'inspecting', assignedStaffId: 's5', turnaroundUrgency: 'critical', checkoutTime: '10:30 AM (Departed)', departedGuest: 'Governor M. Sato', nextArrival: { guestName: 'Lord Tachibana & Entourage', partySize: 3, eta: '14:00 (VIP Early Reception)', isVip: true, specialRequests: 'Highest tier imperial protocol. Gold leaf sweetmeats, ceremonial matcha, private tea master greeting.' }, cleaningProgress: 100, doneSteps: 6, passSteps: 4, lastInspectedBy: 'Ren Ogata', lastInspectedAt: 'Currently Underway', maintenanceIssueId: null, notes: 'Cleaning concluded by Sora & Mei. Ren is personally testing lantern warmth and tea quality.' }),
      makeRoom({ number: '308', name: 'Starlight Annex', wing: 'Upper Ridge', floor: '3F', type: 'Skylight Onsen Villa', size: '16 Tatami Mats + Stargazing Platform', features: ['Retractable glass roof over cedar tub', 'Panoramic night sky exposure', 'Japanese cypress aromatherapy'], status: 'dirty', assignedStaffId: null, turnaroundUrgency: 'critical', checkoutTime: '11:15 AM (Departed)', departedGuest: 'The Oakhaven Party', nextArrival: { guestName: 'Ms. M. Miyazaki (VIP Guest)', partySize: 2, eta: '13:45 (Early VIP Arrival)', isVip: true, specialRequests: 'Softest goose down futon underlayer, lavender cedar sachet, quiet hill orientation.' }, cleaningProgress: 0, doneSteps: 0, passSteps: 0, lastInspectedBy: null, lastInspectedAt: null, maintenanceIssueId: null, notes: 'Urgent turnaround! Departed at 11:15, VIP arriving in 2 hours. Needs staff pairing.' }),
      makeRoom({ number: '401', name: 'Moonlit Onsen Villa', wing: 'Hilltop Sanctuary', floor: '4F', type: 'Detached Imperial Villa', size: '24 Tatami Mats + Private Hot Spring Springhead', features: ['Direct sulfuric springhead feed', 'Moon viewing veranda', 'Master tatami suite', 'Dedicated tea arbor'], status: 'ready', assignedStaffId: 's1', turnaroundUrgency: 'low', checkoutTime: 'Yesterday (Prepped)', departedGuest: 'None', nextArrival: { guestName: 'Countess von B. & Guest', partySize: 2, eta: '15:30 (Standard)', isVip: true, specialRequests: 'Warm sake carafe ready at 16:00, silk embroidered yukatas, extra cedarwood bath pillows.' }, cleaningProgress: 100, doneSteps: 6, passSteps: 6, lastInspectedBy: 'Ren Ogata', lastInspectedAt: '09:00 AM Today', maintenanceIssueId: null, notes: 'Pristine, magnificent state. Imperial onsen stream running crystal clear.' })
    ],
    maintenanceIssues: [
      { id: 'm1', roomId: '302', roomNumber: '302', roomName: 'Bamboo Mist', title: 'Hinoki Bath Overflow Drainage Seep', category: 'Plumbing & Hot Spring', severity: 'critical', status: 'in_progress', reportedAt: '10:05 AM Today', reportedBy: 'Kenji Sato', description: 'Water drained slower than expected from the corner cypress tub, causing minor seepage onto outer drainage duckboards.', actionTaken: 'Onsen artisan Kenji shut down the supply line and is cleaning volcanic mineral sediment from the copper strainer.', blocksRoom: true },
      { id: 'm2', roomId: '204', roomNumber: '204', roomName: 'Cloud Pavilion', title: 'Shoji Screen Lattice Paper Micro-Tear', category: 'Woodwork & Shoji', severity: 'low', status: 'resolved', reportedAt: '08:45 AM Today', reportedBy: 'Mei Kurosawa', description: 'Corner shoji panel exhibited a small 1cm fingernail tear near the sliding groove.', actionTaken: 'Repaired with handmade mulberry paper cherry petal patch and natural rice starch paste. Invisible and charming.', blocksRoom: false },
      { id: 'm3', roomId: '103', roomNumber: '103', roomName: 'Stream Pavilion', title: 'Veranda Paper Lantern Dimmer Flicker', category: 'Electrical & Lighting', severity: 'medium', status: 'resolved', reportedAt: 'Yesterday 17:30', reportedBy: 'Sora Hayashi', description: 'Overhanging bamboo lantern flickered when adjusted past 50% luminosity.', actionTaken: 'Replaced with warm filament 2200K amber LED and cleaned copper rotary switch contacts.', blocksRoom: false }
    ]
  };
  // Viva: Holds the initial seed dataset for Komorebi Ridge Ryokan including 5 staff, 12 suites, and 3 defect logs.
  // Used on first launch or whenever the user triggers Reset Register.

  const timeNow = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  class Store {
    constructor() {
      this.listeners = [];
      this.data = null;
      this.init();
    }

    init() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        this.data = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
        if (!raw) this.save();
      } catch (e) {
        this.data = JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
      }

      if (typeof window !== 'undefined') {
        window.addEventListener('storage', (e) => {
          if (e.key === STORAGE_KEY && e.newValue) {
            try { this.data = JSON.parse(e.newValue); this.notify(); } catch (_) {}
          }
        });
      }
    }
    // Viva: Loads persisted state from localStorage or falls back to a deep clone of INITIAL_SEED_DATA.
    // Listens to window storage events so changes sync instantaneously across open browser tabs.

    save() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); } catch (_) {}
      this.notify();
    }

    notify() {
      this.listeners.forEach((cb) => { try { cb(this.data); } catch (_) {} });
    }

    subscribe(cb) {
      if (typeof cb === 'function') {
        this.listeners.push(cb);
        cb(this.data, { initial: true });
      }
      return () => { this.listeners = this.listeners.filter((l) => l !== cb); };
    }

    resetToDefault() {
      this.data = JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
      this.save();
      return this.data;
    }
    // Viva: Implements an observable pub-sub pattern (save, notify, subscribe) backed by localStorage.
    // Every state mutation persists automatically and notifies all subscribed UI components.

    getSettings() { return this.data.settings; }
    getRooms() { return this.data.rooms; }
    getRoom(id) { return this.data.rooms.find((r) => r.id === id) || null; }
    getStaff() { return this.data.staff; }
    getStaffMember(id) { return this.data.staff.find((s) => s.id === id) || null; }
    getMaintenanceIssues() { return this.data.maintenanceIssues; }
    getMaintenanceIssue(id) { return this.data.maintenanceIssues.find((m) => m.id === id) || null; }

    getStats() {
      const rooms = this.data.rooms;
      const count = (s) => rooms.filter((r) => r.status === s).length;
      const ready = count('ready');
      return {
        total: rooms.length, ready, cleaning: count('cleaning'),
        inspecting: count('inspecting'), dirty: count('dirty'), maintenance: count('maintenance'),
        urgent: rooms.filter((r) => r.turnaroundUrgency === 'critical' && r.status !== 'ready').length,
        vipPending: rooms.filter((r) => r.nextArrival.isVip && r.status !== 'ready').length,
        openIssues: this.data.maintenanceIssues.filter((m) => m.status !== 'resolved').length,
        readyPercent: rooms.length ? Math.round((ready / rooms.length) * 100) : 0
      };
    }
    // Viva: Provides read-only getters for rooms, staff, and maintenance logs plus a live getStats() aggregator.
    // Computes readiness percentages, urgent turnarounds, and VIP counts for the header and dashboard KPIs.

    updateRoom(id, updates) {
      const room = this.getRoom(id);
      if (!room) return null;
      Object.assign(room, updates);
      this.save();
      return room;
    }

    assignRoom(roomId, staffId) {
      const room = this.getRoom(roomId);
      if (!room) return null;
      this.data.staff.forEach((s) => {
        if (s.activeRoomId === roomId) { s.activeRoomId = null; s.status = 'Available'; }
      });
      room.assignedStaffId = staffId || null;
      if (staffId) {
        const member = this.getStaffMember(staffId);
        if (member) {
          member.activeRoomId = roomId;
          member.status = room.status === 'inspecting' ? 'On Inspection' : 'Active Cleaning';
        }
        if (room.status === 'dirty') room.status = 'cleaning';
      }
      this.save();
      return room;
    }

    startCleaning(roomId, staffId) {
      const room = this.getRoom(roomId);
      if (!room) return null;
      if (staffId) this.assignRoom(roomId, staffId);
      room.status = 'cleaning';
      if (room.cleaningProgress === 0) room.cleaningProgress = 10;
      this.save();
      return room;
    }
    // Viva: Handles room status updates and attendant assignments while clearing previous staff allocations.
    // Automatically transitions dirty rooms to cleaning when an attendant is assigned.

    toggleCleaningStep(roomId, stepId) {
      const room = this.getRoom(roomId);
      const step = room && room.cleaningChecklist.find((s) => s.id === stepId);
      if (!step) return null;
      step.completed = !step.completed;
      const done = room.cleaningChecklist.filter((s) => s.completed).length;
      room.cleaningProgress = Math.round((done / room.cleaningChecklist.length) * 100);
      if (room.cleaningProgress > 0 && room.status === 'dirty') room.status = 'cleaning';
      this.save();
      return room;
    }

    finishCleaning(roomId) {
      const room = this.getRoom(roomId);
      if (!room) return null;
      room.cleaningChecklist.forEach((s) => (s.completed = true));
      room.cleaningProgress = 100;
      room.status = 'inspecting';
      const staff = this.getStaffMember(room.assignedStaffId);
      if (staff) { staff.status = 'Available'; staff.activeRoomId = null; }
      this.save();
      return room;
    }
    // Viva: Toggles individual cleaning steps and recalculates percentage progress dynamically.
    // finishCleaning() marks all steps complete, releases the attendant, and moves the suite to the audit queue.

    toggleInspectionItem(roomId, itemId) {
      const room = this.getRoom(roomId);
      const item = room && room.inspectionChecklist.find((i) => i.id === itemId);
      if (!item) return null;
      item.passed = !item.passed;
      this.save();
      return room;
    }

    approveInspection(roomId, supervisor = 'Ren Ogata') {
      const room = this.getRoom(roomId);
      if (!room) return null;
      room.inspectionChecklist.forEach((i) => (i.passed = true));
      room.status = 'ready';
      room.cleaningProgress = 100;
      room.lastInspectedBy = supervisor;
      room.lastInspectedAt = `Just now (${timeNow()})`;
      this.save();
      return room;
    }

    rejectInspection(roomId, supervisor = 'Ren Ogata', reason = '') {
      const room = this.getRoom(roomId);
      if (!room) return null;
      room.status = 'cleaning';
      room.cleaningProgress = 75;
      room.lastInspectedBy = supervisor;
      room.lastInspectedAt = `Flagged Defect (${timeNow()})`;
      if (reason) room.notes = `AUDIT RETURNED: ${reason}`;
      this.save();
      return room;
    }
    // Viva: Powers the supervisor white-glove audit workflow: toggling items, approving to Ready, or rejecting with a note.
    // Stamps the supervisor name and current timestamp onto the room record upon approval or rejection.

    setRoomUrgency(roomId, urgency) { return this.updateRoom(roomId, { turnaroundUrgency: urgency }); }

    reportMaintenance(roomId, issueData) {
      const room = this.getRoom(roomId);
      if (!room) return null;
      const newId = 'm_' + Date.now();
      const issue = {
        id: newId, roomId: room.id, roomNumber: room.number, roomName: room.name,
        title: issueData.title || 'General Maintenance Inspection',
        category: issueData.category || 'General Woodwork & Tatami',
        severity: issueData.severity || 'medium', status: 'open',
        reportedAt: `Today ${timeNow()}`, reportedBy: issueData.reportedBy || 'Staff Attendant',
        description: issueData.description || '',
        actionTaken: issueData.actionTaken || 'Queued for maintenance craftsperson review.',
        blocksRoom: issueData.blocksRoom !== false
      };
      this.data.maintenanceIssues.unshift(issue);
      if (issue.blocksRoom) { room.status = 'maintenance'; room.maintenanceIssueId = newId; }
      this.save();
      return issue;
    }

    updateMaintenanceIssue(issueId, updates) {
      const issue = this.getMaintenanceIssue(issueId);
      if (!issue) return null;
      Object.assign(issue, updates);
      if (issue.status === 'resolved') {
        const room = this.getRoom(issue.roomId);
        if (room && room.maintenanceIssueId === issue.id) {
          room.maintenanceIssueId = null; room.status = 'cleaning';
          room.cleaningProgress = Math.max(room.cleaningProgress, 50);
        }
      }
      this.save();
      return issue;
    }

    resolveMaintenance(issueId, actionNote = '') {
      const issue = this.getMaintenanceIssue(issueId);
      if (!issue) return null;
      issue.status = 'resolved';
      if (actionNote) issue.actionTaken = actionNote;
      const room = this.getRoom(issue.roomId);
      if (room && room.maintenanceIssueId === issue.id) {
        room.maintenanceIssueId = null; room.status = 'cleaning';
        room.notes = `Maintenance completed (${issue.title}). Requires post-repair wipe & reset.`;
      }
      this.save();
      return issue;
    }
    // Viva: Logs new maintenance defects and resolves existing ones, automatically blocking or unblocking linked rooms.
    // Resolved rooms transition to cleaning rather than ready so they undergo a final wipe and audit first.
  }

  return new Store();
  // Viva: Returns a singleton Store instance so all 5 pages share unified state management.
  // Keeps all database logic isolated from DOM rendering code.
});
