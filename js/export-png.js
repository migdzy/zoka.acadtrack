/* --------------------------------------------------------------------- */
/* HIGH-DPI HTML5 CANVAS IMAGE EXPORT (CURRENT VIEW & 9:16 PORTRAIT)     */
/* --------------------------------------------------------------------- */
'use strict';
function wrapCanvasText(ctx, text, maxWidth) {
const words = String(text || '').split(/\s+/).filter(Boolean);
const lines = [];
let current = '';

const pushBrokenWord = (word) => {
    let chunk = '';
    for (const char of Array.from(word)) {
    const testChunk = chunk + char;
    if (ctx.measureText(testChunk).width <= maxWidth || !chunk) {
        chunk = testChunk;
    } else {
        lines.push(chunk);
        chunk = char;
    }
    }
    return chunk;
};

for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
    current = test;
    } else {
    if (current) {
        lines.push(current);
        current = '';
    }
    if (ctx.measureText(word).width <= maxWidth) {
        current = word;
    } else {
        current = pushBrokenWord(word);
    }
    }
}
if (current) lines.push(current);
return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
const radius = Math.min(r, w / 2, h / 2);
ctx.beginPath();
ctx.moveTo(x + radius, y);
ctx.arcTo(x + w, y, x + w, y + h, radius);
ctx.arcTo(x + w, y + h, x, y + h, radius);
ctx.arcTo(x, y + h, x, y, radius);
ctx.arcTo(x, y, x + w, y, radius);
ctx.closePath();
}

function loadImageAsync(src) {
return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
});
}

async function drawConfiguredBackground(ctx, width, height) {
const cfg = state.calendarSettings;
if (cfg.bgMode === 'gradient') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, cfg.bgGradStart || '#eef2ff');
    grad.addColorStop(1, cfg.bgGradEnd || '#e0e7ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
} else if (cfg.bgMode === 'image' && cfg.bgImage) {
    try {
    const img = await loadImageAsync(cfg.bgImage);
    const scale = Math.max(width / img.width, height / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    const alpha = (Number(cfg.bgOverlay) || 0) / 100;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(0, 0, width, height);
    } catch {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    }
} else {
    ctx.fillStyle = cfg.bgSolid || '#ffffff';
    ctx.fillRect(0, 0, width, height);
}
}

function getCanvasFontFamily() {
const raw = state.calendarSettings.fontFamily || "'Inter', sans-serif";
return raw.replace(/'/g, '');
}

async function exportCalendarPng(mode = 'current') {
const term = getActiveTerm();
const year = getActiveYear();
const classes = term ? term.classes : [];
const cfg = state.calendarSettings;
const f = cfg.visibleFields;
const fontFam = getCanvasFontFamily();
const dark = isDarkSurface();
const primaryText = dark ? '#f8fafc' : '#0f172a';
const secondaryText = dark ? '#94a3b8' : '#475569';
const gridStroke = dark ? 'rgba(148,163,184,0.28)' : 'rgba(148,163,184,0.38)';

const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');

if (mode === 'portrait916') {
    // Dedicated Mobile Wallpaper 9:16 (1080 x 1920)
    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    await drawConfiguredBackground(ctx, W, H);

    // Top Header Banner
    ctx.fillStyle = primaryText;
    ctx.font = `800 44px ${fontFam}`;
    ctx.fillText('CLASS SCHEDULE', 40, 105);

    ctx.fillStyle = secondaryText;
    ctx.font = `600 28px ${fontFam}`;
    ctx.fillText(`${year ? year.name : ''} • ${term ? term.name : ''}`, 40, 150);

    const hasWeekendClasses = classes.some(c => c.days.includes('Sat') || c.days.includes('Sun'));
    const daysList = (cfg.showWeekends || hasWeekendClasses)
    ? DAYS_ORDER
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const bounds = computeDynamicTimeBounds(classes);

    const frameX = 28;
    const frameW = W - 56;
    const gridTop = 210;
    const timeColW = 122;
    const gridLeft = frameX + timeColW;
    const gridRight = frameX + frameW;
    const gridBottom = H - 90;
    const gridW = gridRight - gridLeft;
    const gridH = gridBottom - gridTop;
    const headerH = 62;
    const bodyTop = gridTop + headerH;
    const bodyH = gridH - headerH;
    const totalHours = bounds.endHour - bounds.startHour;
    const hourH = bodyH / totalHours;
    const colW = gridW / daysList.length;

    // Outer frame background + grid lines clipped inside rounded corners
    ctx.save();
    drawRoundedRect(ctx, frameX, gridTop, frameW, gridH, 24);
    ctx.fillStyle = dark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.68)';
    ctx.fill();
    ctx.clip();

    // Day Headers & Vertical Lines
    ctx.font = `700 ${daysList.length > 5 ? 20 : 24}px ${fontFam}`;
    ctx.textAlign = 'center';
    daysList.forEach((d, idx) => {
    const cx = gridLeft + idx * colW + colW / 2;
    ctx.fillStyle = primaryText;
    ctx.fillText(d.toUpperCase(), cx, gridTop + 40);
    ctx.beginPath();
    ctx.moveTo(gridLeft + idx * colW, gridTop);
    ctx.lineTo(gridLeft + idx * colW, gridBottom);
    ctx.strokeStyle = gridStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    });

    // Horizontal Hour Lines
    for (let h = bounds.startHour; h < bounds.endHour; h++) {
    const y = bodyTop + (h - bounds.startHour) * hourH;
    ctx.beginPath();
    ctx.moveTo(frameX, y);
    ctx.lineTo(gridRight, y);
    ctx.strokeStyle = gridStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    }
    ctx.restore();

    // Outer frame border stroke drawn cleanly on top
    drawRoundedRect(ctx, frameX, gridTop, frameW, gridH, 24);
    ctx.strokeStyle = gridStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Time Labels (always kept inside the left border)
    ctx.textAlign = 'right';
    ctx.font = `600 ${daysList.length > 5 ? 15 : 17}px ${fontFam}`;
    ctx.fillStyle = secondaryText;
    for (let h = bounds.startHour; h < bounds.endHour; h++) {
    const y = bodyTop + (h - bounds.startHour) * hourH;
    ctx.fillText(
        formatHourLabel(h),
        gridLeft - 12,
        y + Math.min(24, hourH * 0.65),
        timeColW - 22
    );
    }

    // Draw Class Blocks
    ctx.textAlign = 'left';
    const startMin = bounds.startHour * 60;
    daysList.forEach((day, dIdx) => {
    const laidOut = computeDayEventLayout(classes.filter(c => c.days.includes(day)));
    laidOut.forEach(({ cls, start, end, lane, laneCount }) => {
        const gap = laneCount > 1 ? 4 : 0;
        const slotW = (colW - 10) / laneCount;
        const bx = gridLeft + dIdx * colW + 5 + lane * slotW;
        const bw = slotW - gap;
        const by = bodyTop + ((start - startMin) / 60) * hourH + 3;
        const bh = Math.max(30, ((end - start) / 60) * hourH - 6);

        drawRoundedRect(ctx, bx, by, bw, bh, 14);
        ctx.fillStyle = cls.color;
        ctx.fill();

        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'top';

        const pad = bw < 110 ? 6 : 9;
        const padX = bx + pad;
        const innerW = bw - pad * 2;
        const bottomLimit = by + bh - 6;
        let ty = by + pad;

        // Gently shrink text if columns are narrow (e.g., 7-day view or overlapping classes)
        const scale = Math.max(0.68, Math.min(1, bw / 162));
        const titleSize = Math.round(17 * scale);
        const titleLH = titleSize + 4;
        const nameSize = Math.round(15 * scale);
        const nameLH = nameSize + 4;
        const metaSize = Math.round(14 * scale);
        const metaLH = metaSize + 4;

        const drawWrappedLines = (text, fontStr, lineH, maxLines = 4) => {
        if (ty + lineH > bottomLimit) return;
        ctx.font = fontStr;
        const lines = wrapCanvasText(ctx, text, innerW).slice(0, maxLines);
        for (const line of lines) {
            if (ty + lineH > bottomLimit) break;
            ctx.fillText(line, padX, ty);
            ty += lineH;
        }
        };

        const titleBits = [];
        if (f.icon) titleBits.push(getIconEmoji(cls.icon));
        if (f.code) titleBits.push(cls.code);
        if (f.section && cls.section) titleBits.push(`[${cls.section}]`);
        if (titleBits.length > 0) {
        drawWrappedLines(titleBits.join(' '), `800 ${titleSize}px ${fontFam}`, titleLH, 3);
        ty += 2;
        }
        if (f.name && cls.name) {
        drawWrappedLines(cls.name, `600 ${nameSize}px ${fontFam}`, nameLH, 3);
        ty += 2;
        }
        if (f.time) {
        ctx.font = `500 ${metaSize}px ${fontFam}`;
        const startLbl = formatTime12h(cls.startTime);
        const endLbl = formatTime12h(cls.endTime);
        const fullTime = `${startLbl} - ${endLbl}`;
        const compactTime = `${startLbl.replace(' AM', 'a').replace(' PM', 'p')} - ${endLbl.replace(' AM', 'a').replace(' PM', 'p')}`;
        const timeText = ctx.measureText(fullTime).width <= innerW ? fullTime : compactTime;
        drawWrappedLines(timeText, `500 ${metaSize}px ${fontFam}`, metaLH, 2);
        }
        if (f.room && cls.room) {
        drawWrappedLines(`📍 ${cls.room}`, `500 ${metaSize}px ${fontFam}`, metaLH, 2);
        }
        if (f.professor && cls.professor) {
        drawWrappedLines(`👤 ${cls.professor}`, `500 ${metaSize}px ${fontFam}`, metaLH, 3);
        }

        ctx.restore();
    });
    });

    ctx.fillStyle = secondaryText;
    ctx.font = `500 20px ${fontFam}`;
    ctx.textAlign = 'center';
    ctx.fillText('Generated with AcadTrack', W / 2, H - 38);

    triggerCanvasDownload(canvas, `Schedule_${year?.name || 'Term'}_${term?.name || ''}_9x16.png`);
    showToast('Exported 9:16 mobile portrait PNG!', 'success');
    return;
}

// Standard Current View Export (Daily / Weekly / Monthly)
if (cfg.view === 'monthly') {
    const W = 1400;
    const H = 1050;
    canvas.width = W;
    canvas.height = H;
    await drawConfiguredBackground(ctx, W, H);

    const cursor = cfg.monthCursor || new Date().toISOString().slice(0, 7);
    const [yNum, mNum] = cursor.split('-').map(Number);
    const monthTitle = new Date(yNum, mNum - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    ctx.fillStyle = primaryText;
    ctx.font = `800 32px ${fontFam}`;
    ctx.fillText(`${monthTitle} — ${year?.name || ''} (${term?.name || ''})`, 48, 64);

    const monthDaysHeader = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const firstDayWeekday = new Date(yNum, mNum - 1, 1).getDay();
    const daysInMonth = new Date(yNum, mNum, 0).getDate();
    const rowsCount = Math.ceil((firstDayWeekday + daysInMonth) / 7);

    const topY = 95;
    const leftX = 48;
    const gridW = W - 96;
    const headerH = 44;
    const gridH = H - topY - 48;
    const cellW = gridW / 7;
    const cellH = (gridH - headerH) / rowsCount;

    drawRoundedRect(ctx, leftX, topY, gridW, gridH, 16);
    ctx.fillStyle = dark ? 'rgba(15,23,42,0.5)' : 'rgba(255,255,255,0.75)';
    ctx.fill();
    ctx.strokeStyle = gridStroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `700 18px ${fontFam}`;
    ctx.textAlign = 'center';
    monthDaysHeader.forEach((d, idx) => {
    ctx.fillStyle = primaryText;
    ctx.fillText(d, leftX + idx * cellW + cellW / 2, topY + 29);
    });

    ctx.textAlign = 'left';
    for (let cell = 0; cell < rowsCount * 7; cell++) {
    const r = Math.floor(cell / 7);
    const c = cell % 7;
    const cx = leftX + c * cellW;
    const cy = topY + headerH + r * cellH;
    ctx.strokeStyle = gridStroke;
    ctx.strokeRect(cx, cy, cellW, cellH);

    const dayNum = cell - firstDayWeekday + 1;
    if (dayNum >= 1 && dayNum <= daysInMonth) {
        ctx.fillStyle = primaryText;
        ctx.font = `700 15px ${fontFam}`;
        ctx.fillText(String(dayNum), cx + 10, cy + 22);

        const weekdayShort = monthDaysHeader[c];
        const dayClasses = classes
        .filter(cl => cl.days.includes(weekdayShort))
        .sort((a, b) => parseTimeToMinutes(a.startTime) - parseTimeToMinutes(b.startTime));
        let pillY = cy + 30;
        dayClasses.forEach(cls => {
        if (pillY + 22 <= cy + cellH - 4) {
            drawRoundedRect(ctx, cx + 6, pillY, cellW - 12, 22, 6);
            ctx.fillStyle = cls.color;
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = `700 12px ${fontFam}`;
            const label = `${f.icon ? getIconEmoji(cls.icon) + ' ' : ''}${f.code ? cls.code : cls.name}${f.section && cls.section ? ' (' + cls.section + ')' : ''}`;
            ctx.fillText(label.slice(0, 22), cx + 12, pillY + 15);
            pillY += 26;
        }
        });
    }
    }

    triggerCanvasDownload(canvas, `Schedule_Monthly_${cursor}.png`);
    showToast('Exported Monthly calendar PNG!', 'success');
    return;
}

// Daily or Weekly Timetable Export
const hasWeekendClasses = classes.some(c => c.days.includes('Sat') || c.days.includes('Sun'));
const daysList = cfg.view === 'daily'
    ? [cfg.selectedDay]
    : ((cfg.showWeekends || hasWeekendClasses) ? DAYS_ORDER : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);

const bounds = computeDynamicTimeBounds(classes);
const totalHours = bounds.endHour - bounds.startHour;
const scaleFactor = (Number(cfg.widthPercent) || 100) / 100;
const W = Math.round((cfg.view === 'daily' ? 900 : 1440) * scaleFactor);
const rowH = Math.round((Number(cfg.rowHeight) || 68) * 1.25);
const topY = 95;
const headerH = 50;
const H = topY + headerH + totalHours * rowH + 45;

canvas.width = W;
canvas.height = H;
await drawConfiguredBackground(ctx, W, H);

ctx.fillStyle = primaryText;
ctx.font = `800 30px ${fontFam}`;
const viewLabel = cfg.view === 'daily' ? `${DAY_FULL_NAMES[cfg.selectedDay]} Schedule` : 'Weekly Class Schedule';
ctx.fillText(`${viewLabel} — ${year?.name || ''} (${term?.name || ''})`, 45, 58);

const leftX = 45;
const timeColW = 115;
const gridLeft = leftX + timeColW;
const gridRight = W - 45;
const gridW = gridRight - gridLeft;
const bodyTop = topY + headerH;
const gridH = headerH + totalHours * rowH;
const colW = gridW / daysList.length;

drawRoundedRect(ctx, leftX, topY, W - 90, gridH, 18);
ctx.fillStyle = dark ? 'rgba(15,23,42,0.52)' : 'rgba(255,255,255,0.72)';
ctx.fill();
ctx.strokeStyle = gridStroke;
ctx.lineWidth = 1.5;
ctx.stroke();

ctx.font = `700 18px ${fontFam}`;
ctx.textAlign = 'center';
daysList.forEach((d, idx) => {
    ctx.fillStyle = primaryText;
    ctx.fillText(DAY_FULL_NAMES[d], gridLeft + idx * colW + colW / 2, topY + 32);
    ctx.beginPath();
    ctx.moveTo(gridLeft + idx * colW, topY);
    ctx.lineTo(gridLeft + idx * colW, topY + gridH);
    ctx.strokeStyle = gridStroke;
    ctx.stroke();
});

ctx.textAlign = 'right';
ctx.font = `600 15px ${fontFam}`;
for (let h = bounds.startHour; h <= bounds.endHour; h++) {
    const y = bodyTop + (h - bounds.startHour) * rowH;
    ctx.beginPath();
    ctx.moveTo(leftX, y);
    ctx.lineTo(gridRight, y);
    ctx.strokeStyle = gridStroke;
    ctx.stroke();
    if (h < bounds.endHour) {
    ctx.fillStyle = secondaryText;
    ctx.fillText(formatHourLabel(h), gridLeft - 12, y + 20);
    }
}

ctx.textAlign = 'left';
const startMin = bounds.startHour * 60;
daysList.forEach((day, dIdx) => {
    const laidOut = computeDayEventLayout(classes.filter(c => c.days.includes(day)));
    laidOut.forEach(({ cls, start, end, lane, laneCount }) => {
        const slotW = (colW - 12) / laneCount;
        const bx = gridLeft + dIdx * colW + 6 + lane * slotW;
        const bw = slotW - (laneCount > 1 ? 4 : 0);
        const by = bodyTop + ((start - startMin) / 60) * rowH + 3;
        const bh = Math.max(30, ((end - start) / 60) * rowH - 6);

    drawRoundedRect(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = cls.color;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    let ty = by + 20;
    const padX = bx + 10;
    const innerW = bw - 20;

    const head = [];
    if (f.icon) head.push(getIconEmoji(cls.icon));
    if (f.code) head.push(cls.code);
    if (f.section && cls.section) head.push(`[${cls.section}]`);
    if (head.length) {
        ctx.font = `800 16px ${fontFam}`;
        ctx.fillText(head.join(' '), padX, ty);
        ty += 19;
    }
    if (f.name && ty < by + bh - 4) {
        ctx.font = `600 14px ${fontFam}`;
        wrapCanvasText(ctx, cls.name, innerW).slice(0, 2).forEach(line => {
        if (ty < by + bh - 4) {
            ctx.fillText(line, padX, ty);
            ty += 16;
        }
        });
    }
    if (f.time && ty < by + bh - 4) {
        ctx.font = `500 13px ${fontFam}`;
        ctx.fillText(`${formatTime12h(cls.startTime)} - ${formatTime12h(cls.endTime)}`, padX, ty);
        ty += 15;
    }
    if (f.room && cls.room && ty < by + bh - 4) {
        ctx.font = `500 13px ${fontFam}`;
        ctx.fillText(`📍 ${cls.room}`, padX, ty);
        ty += 15;
    }
    if (f.professor && cls.professor && ty < by + bh - 4) {
        ctx.font = `500 13px ${fontFam}`;
        ctx.fillText(`👤 ${cls.professor}`, padX, ty);
    }
    ctx.restore();
    });
});

triggerCanvasDownload(canvas, `Schedule_${cfg.view}_${year?.name || 'Term'}_${term?.name || ''}.png`);
showToast('Calendar PNG exported!', 'success');
}

function triggerCanvasDownload(canvas, filename) {
const cleanName = filename.replace(/\s+/g, '_');

canvas.toBlob(async (blob) => {
    if (!blob) {
    showToast('Failed to generate PNG image.', 'error');
    return;
    }

    const file = new File([blob], cleanName, { type: 'image/png' });

    // 1. Mobile (iOS / Android): Open native Share Sheet ("Save Image" to Photos)
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
        await navigator.share({
        files: [file],
        title: cleanName
        });
        return;
    } catch (err) {
        // If the user simply dismissed the share sheet, stop here
        if (err.name === 'AbortError') return;
    }
    }

    // 2. Desktop / Fallback: Trigger standard Blob URL download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = cleanName;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
}, 'image/png');
}