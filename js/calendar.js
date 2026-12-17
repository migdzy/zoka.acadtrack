/* --------------------------------------------------------------------- */
/* TAB 1: CLASS SCHEDULE & CALENDAR                                      */
/* --------------------------------------------------------------------- */
'use strict';
function computeDynamicTimeBounds(classes) {
if (!classes || classes.length === 0) {
    return { startHour: 8, endHour: 17 };
}
let minMin = 24 * 60;
let maxMin = 0;
classes.forEach(cls => {
    const s = parseTimeToMinutes(cls.startTime);
    const e = parseTimeToMinutes(cls.endTime, true);
    if (s < minMin) minMin = s;
    if (e > maxMin) maxMin = e;
});
let startHour = Math.max(0, Math.floor(minMin / 60));
let endHour = Math.min(24, Math.ceil(maxMin / 60));
if (endHour <= startHour) endHour = Math.min(24, startHour + 1);
return { startHour, endHour };
}

function syncCustomizationControlsUI() {
const cfg = state.calendarSettings;

// View buttons
document.querySelectorAll('.cal-view-btn').forEach(btn => {
    const isSelected = btn.dataset.calview === cfg.view;
    btn.classList.toggle('bg-white', isSelected);
    btn.classList.toggle('text-indigo-600', isSelected);
    btn.classList.toggle('shadow-2xs', isSelected);
    btn.classList.toggle('text-slate-600', !isSelected);
});

// Visible fields checkboxes
document.querySelectorAll('#visibleFieldsCheckboxes input[type="checkbox"]').forEach(cb => {
    cb.checked = Boolean(cfg.visibleFields[cb.dataset.field]);
});

document.getElementById('showWeekendsToggle').checked = Boolean(cfg.showWeekends);

// Background mode buttons
document.querySelectorAll('.bg-mode-btn').forEach(btn => {
    const active = btn.dataset.bgmode === cfg.bgMode;
    btn.classList.toggle('bg-indigo-600', active);
    btn.classList.toggle('text-white', active);
    btn.classList.toggle('border-indigo-600', active);
    btn.classList.toggle('bg-white', !active);
    btn.classList.toggle('text-slate-700', !active);
    btn.classList.toggle('border-slate-200', !active);
});

document.getElementById('bgSolidControls').classList.toggle('hidden', cfg.bgMode !== 'solid');
document.getElementById('bgGradientControls').classList.toggle('hidden', cfg.bgMode !== 'gradient');
document.getElementById('bgImageControls').classList.toggle('hidden', cfg.bgMode !== 'image');

document.getElementById('bgSolidColorInput').value = cfg.bgSolid || '#ffffff';
document.getElementById('bgGradStart').value = cfg.bgGradStart || '#eef2ff';
document.getElementById('bgGradEnd').value = cfg.bgGradEnd || '#e0e7ff';
document.getElementById('bgImageUrlInput').value = cfg.bgImage && !cfg.bgImage.startsWith('data:') ? cfg.bgImage : '';
document.getElementById('bgOverlaySlider').value = cfg.bgOverlay ?? 25;

document.getElementById('calFontSelect').value = cfg.fontFamily || "'Inter', sans-serif";
document.getElementById('calWidthSlider').value = cfg.widthPercent || 100;
document.getElementById('calWidthLabel').textContent = `${cfg.widthPercent || 100}%`;
document.getElementById('calRowHeightSlider').value = cfg.rowHeight || 50;
document.getElementById('calRowHeightLabel').textContent = `${cfg.rowHeight || 50}px`;
}

function applyCalendarSurfaceStyle(el) {
const cfg = state.calendarSettings;
el.style.fontFamily = cfg.fontFamily || "'Inter', sans-serif";
// Give Weekly/Monthly views a wider minimum canvas on mobile so columns aren't squished
const baseMinWidth = cfg.view === 'daily' ? 360 : 680;
const pct = cfg.widthPercent || 100;
el.style.minWidth = `${baseMinWidth}px`;
el.style.width = `${pct}%`;

// Reset backgrounds
el.style.background = '';
el.style.backgroundColor = '';
el.style.backgroundImage = '';
el.style.backgroundSize = '';
el.style.backgroundPosition = '';

if (cfg.bgMode === 'solid') {
    el.style.backgroundColor = cfg.bgSolid || '#ffffff';
} else if (cfg.bgMode === 'gradient') {
    el.style.background = `linear-gradient(135deg, ${cfg.bgGradStart || '#eef2ff'}, ${cfg.bgGradEnd || '#e0e7ff'})`;
} else if (cfg.bgMode === 'image' && cfg.bgImage) {
    const alpha = (Number(cfg.bgOverlay) || 0) / 100;
    const safeUrl = String(cfg.bgImage).replace(/"/g, '\\"');
    el.style.backgroundImage = `linear-gradient(rgba(255,255,255,${alpha}), rgba(255,255,255,${alpha})), url("${safeUrl}")`;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
} else {
    el.style.backgroundColor = '#ffffff';
}
}

function getHexLuminance(hexStr) {
const hex = (hexStr || '').replace('#', '');
if (hex.length !== 6) return 255;
const r = parseInt(hex.slice(0, 2), 16);
const g = parseInt(hex.slice(2, 4), 16);
const b = parseInt(hex.slice(4, 6), 16);
return r * 0.299 + g * 0.587 + b * 0.114;
}

function isDarkSurface() {
const cfg = state.calendarSettings;
if (cfg.bgMode === 'solid') {
    return getHexLuminance(cfg.bgSolid || '#ffffff') < 128;
}
if (cfg.bgMode === 'gradient') {
    const avgLum = (getHexLuminance(cfg.bgGradStart) + getHexLuminance(cfg.bgGradEnd)) / 2;
    return avgLum < 128;
}
return false;
}

function renderClassBlockInnerHtml(cls, compact = false) {
const f = state.calendarSettings.visibleFields;
const emoji = getIconEmoji(cls.icon);
// Compact time format (e.g., "9:30a-11:00a") fits much better in narrow boxes
const compactTime = (t) => formatTime12h(t).replace(' AM', 'a').replace(' PM', 'p');
const timeStr = `${compactTime(cls.startTime)}-${compactTime(cls.endTime)}`;

let lines = [];
let topLineParts = [];
if (f.icon) topLineParts.push(`<span class="shrink-0">${emoji}</span>`);
if (f.code) topLineParts.push(`<span class="font-extrabold tracking-tight leading-none">${escapeHtml(cls.code)}</span>`);
if (f.section && cls.section) topLineParts.push(`<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/20 leading-none">${escapeHtml(cls.section)}</span>`);

if (topLineParts.length > 0) {
    lines.push(`<div class="flex items-center gap-1 text-[11px] sm:text-xs leading-tight">${topLineParts.join(' ')}</div>`);
}

if (f.name) {
    lines.push(`<div class="text-[10px] sm:text-[11px] font-semibold leading-snug ${compact ? 'line-clamp-1' : 'line-clamp-2'} opacity-95">${escapeHtml(cls.name)}</div>`);
}
if (f.time) {
    lines.push(`<div class="text-[10px] font-medium opacity-90 leading-tight break-words">${escapeHtml(timeStr)}</div>`);
}
if (f.room && cls.room) {
    lines.push(`<div class="text-[10px] opacity-90 leading-tight break-words">📍${escapeHtml(cls.room)}</div>`);
}
if (f.professor && cls.professor) {
    lines.push(`<div class="text-[10px] opacity-90 leading-tight break-words">👤${escapeHtml(cls.professor)}</div>`);
}

if (lines.length === 0) {
    lines.push(`<div class="text-[11px] font-bold leading-tight">${escapeHtml(cls.code)}</div>`);
}

return lines.join('');
}

function renderScheduleTab() {
syncCustomizationControlsUI();
const term = getActiveTerm();
const year = getActiveYear();
const classes = term ? term.classes : [];
const cfg = state.calendarSettings;

// Render quick class pills bar
const strip = document.getElementById('termClassStrip');
if (classes.length === 0) {
    strip.innerHTML = `<div class="text-xs text-slate-500 py-1">No classes scheduled in <strong>${escapeHtml(year?.name || '')} — ${escapeHtml(term?.name || '')}</strong> yet. Click <strong>+ Add Class</strong> to get started.</div>`;
} else {
    strip.innerHTML = classes.map(cls => `
    <button type="button" data-edit-class="${escapeHtml(cls.id)}" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs text-xs font-semibold text-slate-800 shrink-0 transition cursor-pointer">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${escapeHtml(cls.color)}"></span>
        <span>${getIconEmoji(cls.icon)}</span>
        <span>${escapeHtml(cls.code)}</span>
        <span class="text-slate-400 font-normal">(${escapeHtml(cls.days.join('/'))})</span>
    </button>
    `).join('');
}

const bounds = computeDynamicTimeBounds(classes);
const subHeader = document.getElementById('calendarSubHeader');
const wrapper = document.getElementById('calendarCanvasWrapper');
const viewport = document.getElementById('calendarViewport');

applyCalendarSurfaceStyle(wrapper);
const dark = isDarkSurface();
const borderCol = dark ? 'border-slate-700/80' : 'border-slate-200/80';
const textCol = dark ? 'text-slate-100' : 'text-slate-800';
const mutedCol = dark ? 'text-slate-400' : 'text-slate-500';

if (cfg.view === 'daily') {
    // Sub-header with Day Selector pills
    subHeader.innerHTML = `
    <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        ${DAYS_ORDER.map(day => {
        const active = cfg.selectedDay === day;
        const count = classes.filter(c => c.days.includes(day)).length;
        return `
            <button type="button" data-select-day="${day}" class="px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${active ? 'bg-indigo-600 text-white shadow-2xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'}">
            <span>${day}</span>
            ${count > 0 ? `<span class="text-[10px] px-1.5 py-0.2 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}">${count}</span>` : ''}
            </button>
        `;
        }).join('')}
    </div>
    <div class="text-xs font-medium text-slate-500">
        Time Axis: <strong class="text-slate-700">${formatHourLabel(bounds.startHour)} – ${formatHourLabel(bounds.endHour)}</strong>
    </div>
    `;

    renderTimeGridView(viewport, [cfg.selectedDay], classes, bounds, dark, borderCol, textCol, mutedCol);
} else if (cfg.view === 'weekly') {
    const hasWeekendClasses = classes.some(c => c.days.includes('Sat') || c.days.includes('Sun'));
    const activeDays = (cfg.showWeekends || hasWeekendClasses)
    ? DAYS_ORDER
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

    subHeader.innerHTML = `
    <div class="flex items-center gap-2 text-xs font-bold text-slate-700">
        <span>${escapeHtml(year?.name || '')} • ${escapeHtml(term?.name || '')} Weekly Timetable</span>
        <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px]">${classes.length} Classes</span>
    </div>
    <div class="text-xs font-medium text-slate-500">
        Dynamic Range: <strong class="text-slate-700">${formatHourLabel(bounds.startHour)} – ${formatHourLabel(bounds.endHour)}</strong>
    </div>
    `;

    renderTimeGridView(viewport, activeDays, classes, bounds, dark, borderCol, textCol, mutedCol);
} else {
    // Monthly View
    const cursor = cfg.monthCursor || new Date().toISOString().slice(0, 7);
    const [yNum, mNum] = cursor.split('-').map(Number);
    const monthDate = new Date(yNum, mNum - 1, 1);
    const monthTitle = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    subHeader.innerHTML = `
    <div class="flex items-center gap-2">
        <button type="button" id="prevMonthBtn" class="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer" title="Previous Month">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/></svg>
        </button>
        <span class="text-sm font-bold text-slate-900 min-w-[140px] text-center">${escapeHtml(monthTitle)}</span>
        <button type="button" id="nextMonthBtn" class="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer" title="Next Month">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/></svg>
        </button>
    </div>
    <div class="text-xs text-slate-500">Recurring weekly schedule mapped onto ${escapeHtml(monthTitle)}</div>
    `;

    renderMonthlyGridView(viewport, yNum, mNum - 1, classes, dark, borderCol, textCol, mutedCol);
}
}

function computeDayEventLayout(dayClasses) {
const sorted = [...dayClasses].sort((a, b) =>
    parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime) ||
    parseTimeToMinutes(b.endTime, true) - parseTimeToMinutes(a.endTime, true)
);

const positioned = [];
let cluster = [];
let clusterEnd = -1;

const flushCluster = () => {
    if (cluster.length === 0) return;
    const laneEnds = [];
    cluster.forEach(item => {
    let lane = laneEnds.findIndex(end => end <= item.start);
    if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(item.end);
    } else {
        laneEnds[lane] = item.end;
    }
    item.lane = lane;
    });
    const laneCount = laneEnds.length;
    cluster.forEach(item => {
    item.laneCount = laneCount;
    positioned.push(item);
    });
    cluster = [];
    clusterEnd = -1;
};

sorted.forEach(cls => {
    const start = parseTimeToMinutes(cls.startTime);
    const end = parseTimeToMinutes(cls.endTime, true);
    if (cluster.length > 0 && start >= clusterEnd) {
    flushCluster();
    }
    cluster.push({ cls, start, end, lane: 0, laneCount: 1 });
    if (end > clusterEnd) clusterEnd = end;
});
flushCluster();

return positioned;
}

function renderTimeGridView(viewport, daysList, classes, bounds, dark, borderCol, textCol, mutedCol) {
const rowHeight = Number(state.calendarSettings.rowHeight) || 50;
const totalHours = bounds.endHour - bounds.startHour;
const gridHeight = totalHours * rowHeight;
const startMin = bounds.startHour * 60;

let hourRowsHtml = '';
for (let h = bounds.startHour; h < bounds.endHour; h++) {
    hourRowsHtml += `
    <div class="flex border-b ${borderCol}" style="height:${rowHeight}px;">
        <div class="w-16 sm:w-20 shrink-0 pr-2.5 pt-1 text-right text-[11px] font-semibold ${mutedCol} border-r ${borderCol} select-none">
        ${formatHourLabel(h)}
        </div>
        <div class="flex-1 grid" style="grid-template-columns: repeat(${daysList.length}, minmax(0, 1fr));">
        ${daysList.map(() => `<div class="border-r last:border-r-0 ${borderCol}"></div>`).join('')}
        </div>
    </div>
    `;
}

let columnsOverlayHtml = daysList.map(day => {
    const laidOut = computeDayEventLayout(classes.filter(c => c.days.includes(day)));
    const blocksHtml = laidOut.map(({ cls, start, end, lane, laneCount }) => {
    const topPx = ((start - startMin) / 60) * rowHeight;
    const heightPx = Math.max(24, ((end - start) / 60) * rowHeight);
    const widthPct = 100 / laneCount;
    const leftPct = lane * widthPct;
    const hasConflict = laneCount > 1;

    return `
        <div data-edit-class="${escapeHtml(cls.id)}"
            style="top:${topPx}px; height:${heightPx}px; left:calc(${leftPct}% + 3px); width:calc(${widthPct}% - 6px); background-color:${escapeHtml(cls.color)};"
            class="absolute rounded-xl px-2 py-1.5 text-white shadow-sm hover:brightness-110 transition cursor-pointer overflow-hidden flex flex-col justify-start border ${hasConflict ? 'border-rose-300 ring-2 ring-rose-500/70' : 'border-white/25'} select-none">
        ${renderClassBlockInnerHtml(cls, heightPx < 48 || laneCount > 1)}
        </div>
    `;
    }).join('');

    return `<div class="relative h-full">${blocksHtml}</div>`;
}).join('');

viewport.innerHTML = `
    <!-- Day Column Headers -->
    <div class="flex border-b ${borderCol} ${dark ? 'bg-slate-900/40' : 'bg-slate-50/60'} backdrop-blur-2xs">
    <div class="w-16 sm:w-20 shrink-0 py-2.5 text-center text-[11px] font-bold uppercase tracking-wider ${mutedCol} border-r ${borderCol}">Time</div>
    <div class="flex-1 grid" style="grid-template-columns: repeat(${daysList.length}, minmax(0, 1fr));">
        ${daysList.map(d => `
        <div class="py-2.5 px-2 text-center text-xs font-extrabold ${textCol} border-r last:border-r-0 ${borderCol}">
            <span class="sm:hidden">${d}</span>
            <span class="hidden sm:inline">${DAY_FULL_NAMES[d]}</span>
        </div>
        `).join('')}
    </div>
    </div>

    <!-- Hourly Grid + Absolute Positioned Class Blocks -->
    <div class="relative" style="height:${gridHeight}px;">
    ${hourRowsHtml}
    <div class="absolute inset-0 flex pointer-events-none">
        <div class="w-16 sm:w-20 shrink-0"></div>
        <div class="flex-1 grid pointer-events-auto" style="grid-template-columns: repeat(${daysList.length}, minmax(0, 1fr));">
        ${columnsOverlayHtml}
        </div>
    </div>
    </div>
`;
}

function renderMonthlyGridView(viewport, year, monthIndex, classes, dark, borderCol, textCol, mutedCol) {
// Sunday-first calendar grid
const monthDaysHeader = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const firstDayWeekday = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
const totalCells = Math.ceil((firstDayWeekday + daysInMonth) / 7) * 7;

let cellsHtml = '';
for (let cell = 0; cell < totalCells; cell++) {
    const dayNum = cell - firstDayWeekday + 1;
    if (dayNum < 1 || dayNum > daysInMonth) {
    cellsHtml += `<div class="min-h-[105px] p-1.5 border-r border-b ${borderCol} ${dark ? 'bg-slate-900/30' : 'bg-slate-100/40'}"></div>`;
    } else {
    const weekdayShort = monthDaysHeader[cell % 7];
    const dayClasses = classes
        .filter(c => c.days.includes(weekdayShort))
        .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));

    cellsHtml += `
        <div class="min-h-[110px] p-1.5 border-r border-b ${borderCol} flex flex-col gap-1">
        <div class="text-right text-xs font-bold ${textCol} px-1">${dayNum}</div>
        <div class="space-y-1">
            ${dayClasses.map(cls => `
            <div data-edit-class="${escapeHtml(cls.id)}" style="background-color:${escapeHtml(cls.color)};" class="rounded-lg px-1.5 py-1 text-white text-[10px] leading-tight shadow-2xs cursor-pointer hover:brightness-110 transition">
                ${renderClassBlockInnerHtml(cls, true)}
            </div>
            `).join('')}
        </div>
        </div>
    `;
    }
}

viewport.innerHTML = `
    <div class="grid grid-cols-7 border-b ${borderCol} ${dark ? 'bg-slate-900/40' : 'bg-slate-50/70'}">
    ${monthDaysHeader.map(d => `<div class="py-2 text-center text-xs font-extrabold ${textCol} border-r last:border-r-0 ${borderCol}">${d}</div>`).join('')}
    </div>
    <div class="grid grid-cols-7">
    ${cellsHtml}
    </div>
`;
}