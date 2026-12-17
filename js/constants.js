/* --------------------------------------------------------------------- */
/* CONSTANTS & HELPERS                                                   */
/* --------------------------------------------------------------------- */
'use strict';
const STORAGE_KEY = 'acadtrack_state_v1';
const DAYS_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_FULL_NAMES = {
Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday'
};
const GPA_TIERS = [4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 1.0];

const CLASS_SWATCHES = [
'#4f46e5', '#0284c7', '#059669', '#d97706',
'#e11d48', '#7c3aed', '#0d9488', '#db2777',
'#ea580c', '#2563eb', '#475569', '#65a30d'
];

const CLASS_ICONS = [
{ id: 'book', emoji: '📚', label: 'Book' },
{ id: 'code', emoji: '💻', label: 'Code' },
{ id: 'flask', emoji: '🧪', label: 'Science' },
{ id: 'calc', emoji: '📐', label: 'Math' },
{ id: 'atom', emoji: '⚛️', label: 'Physics' },
{ id: 'globe', emoji: '🌐', label: 'World' },
{ id: 'palette', emoji: '🎨', label: 'Arts' },
{ id: 'cpu', emoji: '🖥️', label: 'Hardware' },
{ id: 'scale', emoji: '⚖️', label: 'Law' },
{ id: 'music', emoji: '🎵', label: 'Music' },
{ id: 'briefcase', emoji: '💼', label: 'Business' },
{ id: 'microscope', emoji: '🔬', label: 'Biology' },
{ id: 'brain', emoji: '🧠', label: 'Psych' },
{ id: 'chart', emoji: '📊', label: 'Stats' },
{ id: 'pen', emoji: '✍️', label: 'Writing' },
{ id: 'trophy', emoji: '🏛️', label: 'History' }
];

function uid(prefix = 'id') {
return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str) {
if (str === null || str === undefined) return '';
return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseTimeToMinutes(timeStr, isEndTime = false) {
if (!timeStr || !timeStr.includes(':')) return 540;
const [h, m] = timeStr.split(':').map(Number);
if (isEndTime && h === 0 && (m || 0) === 0) return 24 * 60;
return (h * 60) + (m || 0);
}

function formatTime12h(timeStr) {
if (!timeStr) return '';
const [hRaw, mRaw] = timeStr.split(':').map(Number);
const period = hRaw >= 12 ? 'PM' : 'AM';
const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
return `${h12}:${String(mRaw).padStart(2, '0')} ${period}`;
}

function formatHourLabel(hour24) {
const period = hour24 >= 12 && hour24 < 24 ? 'PM' : 'AM';
const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
return `${h12}:00 ${period}`;
}

function getIconEmoji(iconId) {
const found = CLASS_ICONS.find(i => i.id === iconId);
return found ? found.emoji : '📚';
}

function showToast(message, type = 'info', action = null) {
const container = document.getElementById('toastContainer');
const toast = document.createElement('div');
const styles = {
    success: 'bg-emerald-900 text-white border-emerald-700',
    error: 'bg-rose-900 text-white border-rose-700',
    info: 'bg-slate-900 text-white border-slate-700'
};
toast.className = `pointer-events-auto px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold flex items-center justify-between gap-3 transition-all duration-200 ${styles[type] || styles.info}`;
toast.innerHTML = `<span>${escapeHtml(message)}</span>`;

if (action && action.label && typeof action.onClick === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold shrink-0 cursor-pointer';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
    action.onClick();
    toast.remove();
    });
    toast.appendChild(btn);
}

container.appendChild(toast);
setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    setTimeout(() => toast.remove(), 220);
}, action ? 4500 : 2800);
}