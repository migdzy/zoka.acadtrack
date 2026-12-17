/* --------------------------------------------------------------------- */
/* APPLICATION STATE & STORAGE                                           */
/* --------------------------------------------------------------------- */
'use strict';

let state = loadState();
let activeTab = 'schedule';
let editingScaleClassId = null;

function loadState() {
try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.years) || parsed.years.length === 0) {
    return createSeedState();
    }
    // Ensure defaults for optional nested properties
    parsed.templates = Array.isArray(parsed.templates) ? parsed.templates : getDefaultTemplates();
    parsed.assessmentTemplates = Array.isArray(parsed.assessmentTemplates) ? parsed.assessmentTemplates : getDefaultAssessmentTemplates();
    parsed.honorRules = Array.isArray(parsed.honorRules) ? parsed.honorRules : getDefaultHonorRules();
    parsed.calendarSettings = { ...getDefaultCalendarSettings(), ...(parsed.calendarSettings || {}) };
    parsed.calendarSettings.visibleFields = {
    ...getDefaultCalendarSettings().visibleFields,
    ...(parsed.calendarSettings.visibleFields || {})
    };
    
    parsed.years.forEach(yr => {
    if (!Array.isArray(yr.terms) || yr.terms.length === 0) {
        yr.terms = [{ id: uid('term'), name: 'Term 1', classes: [] }];
    }
    yr.terms.forEach(tm => {
        if (!Array.isArray(tm.classes)) tm.classes = [];
        if (!Array.isArray(tm.plannedSchedules)) tm.plannedSchedules = [];
    });
    });
    
    return parsed;
} catch (err) {
    console.error('Failed to load state from localStorage:', err);
    return createSeedState();
}
}

function saveState() {
try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const badge = document.getElementById('saveStatus');
    if (badge) {
    badge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Saved';
    }
} catch (err) {
    console.error('Failed to save state:', err);
    showToast('Storage quota warning: unable to save automatically.', 'error');
}
}

function getActiveYear() {
let yr = state.years.find(y => y.id === state.selectedYearId);
if (!yr && state.years.length > 0) {
    yr = state.years[0];
    state.selectedYearId = yr.id;
}
return yr || null;
}

function getActiveTerm() {
const yr = getActiveYear();
if (!yr) return null;
let tm = yr.terms.find(t => t.id === state.selectedTermId);
if (!tm && yr.terms.length > 0) {
    tm = yr.terms[0];
    state.selectedTermId = tm.id;
}
return tm || null;
}

let classModalTarget = 'term'; // 'term' | 'planner'

function ensureTermPlannerData(term) {
if (!term) return null;
if (!Array.isArray(term.plannedSchedules)) {
    term.plannedSchedules = [];
}
if (term.plannedSchedules.length === 0) {
    term.plannedSchedules.push({
    id: uid('plan'),
    name: 'Plan A (Draft)',
    classes: []
    });
}
if (!term.selectedPlanId || !term.plannedSchedules.some(p => p.id === term.selectedPlanId)) {
    term.selectedPlanId = term.plannedSchedules[0].id;
}
return term;
}

function getActivePlan() {
const term = ensureTermPlannerData(getActiveTerm());
if (!term) return null;
return term.plannedSchedules.find(p => p.id === term.selectedPlanId) || term.plannedSchedules[0];
}