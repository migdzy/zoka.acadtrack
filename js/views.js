/* --------------------------------------------------------------------- */
/* GLOBAL TOP BAR & NAVIGATION                                           */
/* --------------------------------------------------------------------- */
'use strict';
function renderGlobalSelectors() {
const yearSelect = document.getElementById('globalYearSelect');
const termSelect = document.getElementById('globalTermSelect');
const activeYear = getActiveYear();
const activeTerm = getActiveTerm();

yearSelect.innerHTML = state.years.map(y =>
`<option value="${escapeHtml(y.id)}" ${activeYear && y.id === activeYear.id ? 'selected' : ''}>${escapeHtml(y.name)}</option>`
).join('');

if (activeYear) {
termSelect.innerHTML = activeYear.terms.map(t =>
`<option value="${escapeHtml(t.id)}" ${activeTerm && t.id === activeTerm.id ? 'selected' : ''}>${escapeHtml(t.name)}</option>`
).join('');
} else {
termSelect.innerHTML = '';
}
}

function switchTab(tabName) {
activeTab = tabName;
document.querySelectorAll('.nav-tab').forEach(btn => {
const isMatch = btn.dataset.tab === tabName;
btn.classList.toggle('border-indigo-600', isMatch);
btn.classList.toggle('text-indigo-600', isMatch);
btn.classList.toggle('border-transparent', !isMatch);
btn.classList.toggle('text-slate-500', !isMatch);
});

document.querySelectorAll('.tab-panel').forEach(panel => {
panel.classList.toggle('hidden', panel.id !== `tab-${tabName}`);
});

renderActiveTab();
}

function renderActiveTab() {
if (activeTab === 'schedule') renderScheduleTab();
else if (activeTab === 'grades') renderGradesTab();
else if (activeTab === 'termGpa') renderTermGpaTab();
else if (activeTab === 'cgpa') renderCgpaTab();
else if (activeTab === 'goal') renderGoalTab();
else if (activeTab === 'planner') renderPlannerTab();
}

/* --------------------------------------------------------------------- */
/* TAB 2: CLASS GRADES & GRADING SCALE TEMPLATES                         */
/* --------------------------------------------------------------------- */
function renderGradesTab() {
document.getElementById('templateCountBadge').textContent = state.templates.length;
document.getElementById('assessTemplateCountBadge').textContent = (state.assessmentTemplates || []).length;
const term = getActiveTerm();
const classes = term ? term.classes : [];
const container = document.getElementById('gradesCardsContainer');

if (classes.length === 0) {
    container.innerHTML = `
    <div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
        <p class="text-sm font-semibold text-slate-700">No classes in the selected term yet.</p>
        <p class="text-xs text-slate-500">Add classes in Tab 1 to start tracking weighted assessments and configuring grading curves.</p>
    </div>
    `;
    return;
}

const assessTemplates = state.assessmentTemplates || [];

container.innerHTML = classes.map(cls => {
    const info = computeClassGradeInfo(cls);
    const gpaBadgeColor = info.gpa >= 3.5
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : info.gpa >= 2.0
        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
        : info.gpa > 0
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-rose-50 text-rose-700 border-rose-200';

    const weightWarning = Math.abs(info.totalWeight - 100) > 0.01
    ? `<span class="text-[11px] font-semibold text-amber-600">Allocated: ${info.totalWeight.toFixed(1)}% / 100%</span>`
    : `<span class="text-[11px] font-semibold text-emerald-600">Allocated: 100%</span>`;

    const assessmentsRows = (cls.assessments || []).map(a => {
    const contrib = ((Number(a.score) || 0) * (Number(a.weight) || 0)) / 100;
    return `
        <tr class="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
        <td class="py-2 px-2 text-xs font-semibold text-slate-800">
            <input type="text" value="${escapeHtml(a.name)}" data-assess-edit="name" data-class-id="${escapeHtml(cls.id)}" data-assess-id="${escapeHtml(a.id)}" class="w-full min-w-[110px] border border-transparent hover:border-slate-200 focus:border-indigo-400 focus:bg-white rounded-md px-2 py-1 text-xs font-semibold text-slate-800 bg-transparent focus:outline-none transition" />
        </td>
        <td class="py-2 px-2 text-right text-xs text-slate-600">
            <input type="number" min="0" max="100" step="0.01" value="${Number(a.weight)}" data-assess-edit="weight" data-class-id="${escapeHtml(cls.id)}" data-assess-id="${escapeHtml(a.id)}" class="w-16 text-right border border-slate-200 rounded-md px-1.5 py-0.5 text-xs font-semibold bg-white" />%
        </td>
        <td class="py-2 px-2 text-right text-xs text-slate-600">
            <input type="number" min="0" max="150" step="0.01" value="${Number(a.score)}" data-assess-edit="score" data-class-id="${escapeHtml(cls.id)}" data-assess-id="${escapeHtml(a.id)}" class="w-16 text-right border border-slate-200 rounded-md px-1.5 py-0.5 text-xs font-semibold bg-white" />%
        </td>
        <td class="py-2 px-3 text-right text-xs font-bold text-indigo-600">+${contrib.toFixed(2)}%</td>
        <td class="py-2 px-2 text-right">
            <button type="button" data-delete-assess="${escapeHtml(a.id)}" data-class-id="${escapeHtml(cls.id)}" class="text-slate-400 hover:text-rose-600 p-1 cursor-pointer" title="Remove assessment">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
        </td>
        </tr>
    `;
    }).join('');

    const templateBarHtml = assessTemplates.length > 0 ? `
    <div class="flex flex-wrap sm:flex-nowrap items-center gap-1.5 pb-2 border-b border-slate-200/70">
        <select data-template-select="${escapeHtml(cls.id)}" class="flex-1 min-w-[140px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500">
        ${assessTemplates.map(t => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)} (${Number(t.weight)}%)</option>`).join('')}
        </select>
        <input type="number" data-template-score="${escapeHtml(cls.id)}" min="0" max="150" step="0.01" placeholder="Score % (0)" class="w-24 bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-right focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        <button type="button" data-apply-assess-template="${escapeHtml(cls.id)}" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer shrink-0">+ Template</button>
    </div>
    ` : '';

    return `
    <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between">
        <div>
        <!-- Class Card Header -->
        <div class="p-4 border-b border-slate-100 flex flex-wrap items-start justify-between gap-2" style="border-left: 5px solid ${escapeHtml(cls.color)}">
            <div>
            <div class="flex items-center gap-2">
                <span class="text-base">${getIconEmoji(cls.icon)}</span>
                <span class="text-xs font-extrabold uppercase tracking-wider text-slate-500">${escapeHtml(cls.code)}</span>
                <span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">Pass: ${Number(cls.scale?.passingGrade ?? 60)}%</span>
            </div>
            <h3 class="text-base font-bold text-slate-900 mt-0.5">${escapeHtml(cls.name)}</h3>
            </div>

            <div class="flex items-center gap-2">
            <div class="text-right">
                <div class="text-lg font-extrabold text-slate-900 leading-none">${info.currentPercentage.toFixed(2)}%</div>
                <div class="mt-1">${weightWarning}</div>
            </div>
            <div class="px-3 py-1.5 rounded-xl border text-center ${gpaBadgeColor}">
                <div class="text-[10px] font-bold uppercase">GPA</div>
                <div class="text-base font-extrabold leading-tight">${info.gpa.toFixed(1)}</div>
            </div>
            </div>
        </div>

        <!-- Assessments Table -->
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
            <thead>
                <tr class="bg-slate-50/80 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <th class="py-2 px-3">Assessment</th>
                <th class="py-2 px-2 text-right">Weight</th>
                <th class="py-2 px-2 text-right">Score</th>
                <th class="py-2 px-3 text-right">Weighted</th>
                <th class="py-2 px-2 w-8"></th>
                </tr>
            </thead>
            <tbody>
                ${assessmentsRows || `<tr><td colspan="5" class="py-4 px-3 text-center text-xs text-slate-400">No assessments added yet.</td></tr>`}
            </tbody>
            </table>
        </div>
        </div>

        <!-- Add Assessment Inline Form + Configure Scale Footer -->
        <div class="p-3.5 bg-slate-50/70 border-t border-slate-100 space-y-2.5">
        ${templateBarHtml}
        <form data-add-assess-form="${escapeHtml(cls.id)}" class="flex flex-wrap sm:flex-nowrap items-center gap-1.5">
            <input type="text" name="name" required placeholder="Name (e.g., QUIZ # or Exam)" class="flex-1 min-w-[130px] bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <input type="number" name="weight" required min="0.1" max="100" step="0.01" placeholder="Wt %" class="w-20 bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-right focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <input type="number" name="score" required min="0" max="150" step="0.01" placeholder="Score %" class="w-20 bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-right focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer shrink-0">+ Add</button>
        </form>

        <div class="flex items-center justify-between pt-1">
            <span class="text-[11px] text-slate-500">4.0 &ge; ${cls.scale?.cutoffs?.['4.0'] ?? 95}% • 1.0 &ge; ${cls.scale?.cutoffs?.['1.0'] ?? 60}%</span>
            <button type="button" data-configure-scale="${escapeHtml(cls.id)}" class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg transition cursor-pointer">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>
            <span>Configure Scale</span>
            </button>
        </div>
        </div>
    </div>
    `;
}).join('');
}

/* --------------------------------------------------------------------- */
/* TAB 3: TERM GPA & HONORS CALCULATOR                                   */
/* --------------------------------------------------------------------- */
function renderTermGpaTab() {
const term = getActiveTerm();
const info = computeTermGpaInfo(term);

document.getElementById('termGpaBigDisplay').textContent = info.termGpa.toFixed(3);
document.getElementById('termTotalUnitsDisplay').textContent = info.totalUnits.toFixed(1).replace(/\.0$/, '');
document.getElementById('termLowestGpaDisplay').textContent = info.lowestCourseGpa !== null ? info.lowestCourseGpa.toFixed(1) : '—';

// Evaluate Honors Rules
const badgeContainer = document.getElementById('earnedHonorBadgeContainer');
const breakdownEl = document.getElementById('honorsRulesBreakdown');

let matchedRule = null;
const evaluations = state.honorRules.map(rule => {
    const res = evaluateHonorRule(rule, info);
    if (res.passed && !matchedRule) matchedRule = rule;
    return { rule, res };
});

const badgeStyles = {
    amber: 'bg-amber-50 text-amber-800 border-amber-300',
    indigo: 'bg-indigo-50 text-indigo-800 border-indigo-300',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    sky: 'bg-sky-50 text-sky-800 border-sky-300',
    rose: 'bg-rose-50 text-rose-800 border-rose-300'
};

if (matchedRule) {
    const style = badgeStyles[matchedRule.color] || badgeStyles.amber;
    badgeContainer.innerHTML = `
    <div class="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border-2 font-extrabold text-sm sm:text-base shadow-2xs ${style}">
        <span>🏅</span>
        <span>${escapeHtml(matchedRule.name)}</span>
    </div>
    `;
} else {
    badgeContainer.innerHTML = `
    <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-100 text-slate-600 font-bold text-xs sm:text-sm">
        <span>Regular Academic Standing (No Honors Matched)</span>
    </div>
    `;
}

breakdownEl.innerHTML = evaluations.map(({ rule, res }) => `
    <div class="flex items-center justify-between gap-2 py-1">
    <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full ${res.passed ? 'bg-emerald-500' : 'bg-slate-300'}"></span>
        <span class="font-bold ${res.passed ? 'text-slate-900' : 'text-slate-500'}">${escapeHtml(rule.name)}</span>
    </div>
    <span class="text-[11px] ${res.passed ? 'text-emerald-700 font-semibold' : 'text-slate-400'}">${escapeHtml(res.reason)}</span>
    </div>
`).join('');

// Table Body
const tbody = document.getElementById('termGpaTableBody');
const tfoot = document.getElementById('termGpaTableFoot');

if (info.rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-6 px-4 text-center text-xs text-slate-400">No classes found in this term.</td></tr>`;
    tfoot.innerHTML = '';
    return;
}

tbody.innerHTML = info.rows.map(r => `
    <tr class="hover:bg-slate-50/70">
    <td class="py-3 px-4">
        <div class="flex items-center gap-2.5">
        <span class="w-3 h-3 rounded-full shrink-0" style="background:${escapeHtml(r.cls.color)}"></span>
        <div>
            <div class="font-bold text-slate-900">${getIconEmoji(r.cls.icon)} ${escapeHtml(r.cls.code)}</div>
            <div class="text-xs text-slate-500">${escapeHtml(r.cls.name)}</div>
        </div>
        </div>
    </td>
    <td class="py-3 px-4 text-right font-semibold text-slate-700">${r.hasAssessments ? `${r.currentPercentage.toFixed(2)}%` : '—'}</td>
    <td class="py-3 px-4 text-center">
        ${r.hasAssessments
        ? `<span class="inline-block px-2.5 py-0.5 rounded-lg font-extrabold text-xs ${r.gpa >= 2.0 ? 'bg-indigo-50 text-indigo-700' : 'bg-rose-50 text-rose-700'}">${r.gpa.toFixed(1)}</span>`
        : `<span class="inline-block px-2.5 py-0.5 rounded-lg font-semibold text-xs bg-slate-100 text-slate-500">Ungraded</span>`
        }
    </td>
    <td class="py-3 px-4 text-center">
        <input type="number" min="0" max="20" step="0.5" value="${r.units}" data-term-units-input="${escapeHtml(r.cls.id)}" class="w-20 text-center border border-slate-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
    </td>
    <td class="py-3 px-4 text-right font-bold text-slate-900">${r.qualityPoints.toFixed(2)}</td>
    </tr>
`).join('');

tfoot.innerHTML = `
    <tr>
    <td colspan="3" class="py-3 px-4 text-right text-slate-600">Totals &amp; Weighted Term GPA:</td>
    <td class="py-3 px-4 text-center text-slate-900">${info.totalUnits.toFixed(1).replace(/\.0$/, '')} units</td>
    <td class="py-3 px-4 text-right text-indigo-700">${info.totalQualityPoints.toFixed(2)} pts (${info.termGpa.toFixed(3)})</td>
    </tr>
`;
}

/* --------------------------------------------------------------------- */
/* TAB 4: CUMULATIVE GPA (CGPA) OVERVIEW                                 */
/* --------------------------------------------------------------------- */
function renderCgpaTab() {
const stats = computeCumulativeStats();
document.getElementById('overallCgpaDisplay').textContent = stats.cgpa.toFixed(3);
document.getElementById('overallUnitsDisplay').textContent = stats.grandUnits.toFixed(1).replace(/\.0$/, '');
document.getElementById('overallQpDisplay').textContent = stats.grandQualityPoints.toFixed(2);
document.getElementById('overallTermsCountDisplay').textContent = stats.recordedTermsCount;

const container = document.getElementById('cgpaYearsContainer');
container.innerHTML = stats.yearSummaries.map(ys => `
    <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
    <div class="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
        <span class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">${escapeHtml(ys.year.name)}</span>
        <span class="text-xs font-semibold text-slate-500">${ys.termSummaries.length} Term(s)</span>
        </div>
        <div class="flex items-center gap-4 text-xs">
        <span class="text-slate-600">Year Units: <strong class="text-slate-900">${ys.yearUnits.toFixed(1).replace(/\.0$/, '')}</strong></span>
        <span class="text-slate-600">Year GPA: <strong class="text-indigo-700 text-sm">${ys.yearGpa.toFixed(3)}</strong></span>
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        ${ys.termSummaries.map(ts => {
        let matchedHonor = null;
        for (const r of state.honorRules) {
            if (evaluateHonorRule(r, ts).passed) {
            matchedHonor = r;
            break;
            }
        }
        return `
            <div class="rounded-xl border border-slate-200 p-4 hover:border-indigo-300 transition flex flex-col justify-between bg-white">
            <div>
                <div class="flex items-center justify-between">
                <h4 class="font-bold text-slate-900 text-sm">${escapeHtml(ts.term.name)}</h4>
                <button type="button" data-jump-term="${escapeHtml(ys.year.id)}|${escapeHtml(ts.term.id)}" class="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer">Open Term →</button>
                </div>
                <div class="mt-2 flex items-baseline justify-between">
                <span class="text-2xl font-extrabold ${ts.totalUnits > 0 ? 'text-slate-900' : 'text-slate-300'}">${ts.termGpa.toFixed(3)}</span>
                <span class="text-xs font-semibold text-slate-500">${ts.totalUnits.toFixed(1).replace(/\.0$/, '')} units • ${ts.rows.length} classes</span>
                </div>
            </div>
            <div class="mt-3 pt-2.5 border-t border-slate-100">
                ${matchedHonor
                ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">🏅 ${escapeHtml(matchedHonor.name)}</span>`
                : `<span class="text-[11px] text-slate-400">${ts.totalUnits > 0 ? 'Regular Standing' : 'No graded units yet'}</span>`
                }
            </div>
            </div>
        `;
        }).join('')}
    </div>
    </div>
`).join('');
}

/* --------------------------------------------------------------------- */
/* TAB 5: TARGET / GOAL CGPA CALCULATOR                                  */
/* --------------------------------------------------------------------- */
function renderGoalTab(syncFromActual = true) {
const stats = computeCumulativeStats();
const customToggle = document.getElementById('goalCustomBaselineToggle');
const curUnitsEl = document.getElementById('goalCurrentUnitsInput');
const curCgpaEl = document.getElementById('goalCurrentCgpaInput');

curUnitsEl.disabled = !customToggle.checked;
curCgpaEl.disabled = !customToggle.checked;

if (!customToggle.checked && syncFromActual) {
    curUnitsEl.value = stats.grandUnits;
    curCgpaEl.value = stats.cgpa.toFixed(3);
}

let completedUnits;
let currentCgpa;
if (!customToggle.checked) {
    completedUnits = stats.grandUnits;
    currentCgpa = stats.cgpa;
    if (syncFromActual) {
    curUnitsEl.value = completedUnits;
    curCgpaEl.value = currentCgpa.toFixed(3);
    }
} else {
    completedUnits = Math.max(0, Number(curUnitsEl.value) || 0);
    currentCgpa = Math.min(4, Math.max(0, Number(curCgpaEl.value) || 0));
}

const remainingUnits = Math.max(0.5, Number(document.getElementById('goalRemainingUnitsInput').value) || 0.5);
const targetInputEl = document.getElementById('goalTargetCgpaInput');
const targetCgpa = Math.min(4, Math.max(0, Number(targetInputEl.value) || 0));
if (Number(targetInputEl.value) > 4) targetInputEl.value = '4.00';

document.getElementById('goalSliderReadout').textContent = targetCgpa.toFixed(3);

const totalUnits = completedUnits + remainingUnits;
const currentQp = completedUnits * currentCgpa;
const targetTotalQp = totalUnits * targetCgpa;
const requiredAvgGpa = (targetTotalQp - currentQp) / remainingUnits;

const maxPossible = (currentQp + remainingUnits * 4.0) / totalUnits;
const minPossible = currentQp / totalUnits;

document.getElementById('goalTotalUnitsProj').textContent = totalUnits.toFixed(1).replace(/\.0$/, '');
document.getElementById('goalMaxPossibleCgpa').textContent = maxPossible.toFixed(3);
document.getElementById('goalMinPossibleCgpa').textContent = minPossible.toFixed(3);

const banner = document.getElementById('goalResultBanner');
if (requiredAvgGpa <= 0) {
    banner.className = 'mt-3 p-5 rounded-2xl border bg-emerald-50 border-emerald-200 text-emerald-900';
    banner.innerHTML = `
    <div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
        <span>✅ Goal Already Secured</span>
    </div>
    <div class="text-3xl font-extrabold mt-1">0.000 GPA Required</div>
    <p class="text-xs mt-1.5 text-emerald-800">Even with 0.0 across your remaining ${remainingUnits} units, your CGPA will remain at or above ${targetCgpa.toFixed(3)}.</p>
    `;
} else if (requiredAvgGpa <= 4.0) {
    const difficulty = requiredAvgGpa >= 3.7 ? 'Challenging — requires near-4.0 performance'
    : requiredAvgGpa >= 3.2 ? 'Achievable with strong, consistent grades'
        : 'Comfortably achievable';
    banner.className = 'mt-3 p-5 rounded-2xl border bg-indigo-50 border-indigo-200 text-indigo-950';
    banner.innerHTML = `
    <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-extrabold uppercase tracking-wider text-indigo-700">✅ Mathematically Achievable</span>
        <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">${difficulty}</span>
    </div>
    <div class="text-3xl sm:text-4xl font-extrabold mt-1.5 text-indigo-700">${requiredAvgGpa.toFixed(3)} <span class="text-base font-bold text-indigo-500">Avg GPA Needed</span></div>
    <p class="text-xs mt-1.5 text-indigo-900">You need an average GPA of at least <strong>${requiredAvgGpa.toFixed(3)}</strong> across your remaining <strong>${remainingUnits} units</strong> to graduate with a <strong>${targetCgpa.toFixed(3)} CGPA</strong>.</p>
    `;
} else {
    banner.className = 'mt-3 p-5 rounded-2xl border bg-rose-50 border-rose-200 text-rose-950';
    banner.innerHTML = `
    <div class="text-xs font-extrabold uppercase tracking-wider text-rose-700">⚠️ Mathematically Unachievable (&gt; 4.000)</div>
    <div class="text-3xl sm:text-4xl font-extrabold mt-1.5 text-rose-700">${requiredAvgGpa.toFixed(3)} <span class="text-base font-bold text-rose-500">Avg GPA Needed</span></div>
    <p class="text-xs mt-1.5 text-rose-900">Because the maximum possible GPA is <strong>4.000</strong>, reaching <strong>${targetCgpa.toFixed(3)}</strong> within ${remainingUnits} units is not mathematically possible. Your highest reachable CGPA is <strong>${maxPossible.toFixed(3)}</strong>.</p>
    `;
}
}