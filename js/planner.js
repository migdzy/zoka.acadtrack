/* --------------------------------------------------------------------- */
      /* TAB 6: SCHEDULE PLANNER & CONFLICT DETECTION                          */
      /* --------------------------------------------------------------------- */
     'use strict';
      function detectScheduleConflicts(classes) {
        const conflicts = [];
        for (let i = 0; i < classes.length; i++) {
          for (let j = i + 1; j < classes.length; j++) {
            const a = classes[i];
            const b = classes[j];
            const aStart = parseTimeToMinutes(a.startTime);
            const aEnd = parseTimeToMinutes(a.endTime, true);
            const bStart = parseTimeToMinutes(b.startTime);
            const bEnd = parseTimeToMinutes(b.endTime, true);
      
            if (aStart < bEnd && bStart < aEnd) {
              const sharedDays = DAYS_ORDER.filter(d => a.days.includes(d) && b.days.includes(d));
              sharedDays.forEach(day => {
                conflicts.push({ day, classA: a, classB: b });
              });
            }
          }
        }
        return conflicts;
      }
      
      function renderPlannerTab() {
        const year = getActiveYear();
        const term = ensureTermPlannerData(getActiveTerm());
        if (!term) return;
      
        const activePlan = getActivePlan();
        const classes = activePlan ? activePlan.classes : [];
        const cfg = state.calendarSettings;
      
        // Populate Plan Selector
        const planSelect = document.getElementById('plannerPlanSelect');
        planSelect.innerHTML = term.plannedSchedules.map(p =>
          `<option value="${escapeHtml(p.id)}" ${p.id === activePlan.id ? 'selected' : ''}>${escapeHtml(p.name)} (${p.classes.length})</option>`
        ).join('');
        
        // Populate "For Term" Selector (all Academic Years & Terms)
        const targetTermSelect = document.getElementById('plannerTargetTermSelect');
        if (targetTermSelect) {
          targetTermSelect.innerHTML = state.years.map(yr =>
            yr.terms.map(tm => {
              const val = `${yr.id}|${tm.id}`;
              const isSelected = year && term && yr.id === year.id && tm.id === term.id;
              return `<option value="${escapeHtml(val)}" ${isSelected ? 'selected' : ''}>${escapeHtml(yr.name)} — ${escapeHtml(tm.name)}</option>`;
            }).join('')
          ).join('');
        }
      
        document.getElementById('plannerDeletePlanBtn').disabled = term.plannedSchedules.length <= 1;
        document.getElementById('plannerDeletePlanBtn').classList.toggle('opacity-40', term.plannedSchedules.length <= 1);
      
        // Compute Summary & Time Conflicts
        const totalUnits = classes.reduce((sum, c) => sum + (Math.max(0, Number(c.units) || 0)), 0);
        const conflicts = detectScheduleConflicts(classes);
      
        const conflictHtml = conflicts.length > 0
          ? `<div class="inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
               <span>⚠️ ${conflicts.length} Time Conflict${conflicts.length > 1 ? 's' : ''}:</span>
               <span class="font-semibold">${conflicts.map(c => `${escapeHtml(c.classA.code)} & ${escapeHtml(c.classB.code)} (${c.day})`).join(', ')}</span>
             </div>`
          : `<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
               <span>✓ No Time Conflicts</span>
             </div>`;
      
        document.getElementById('plannerSummaryStrip').innerHTML = `
          <div class="flex flex-wrap items-center gap-4 text-xs">
            <span class="text-slate-500">Draft Mode: <strong class="text-indigo-700">Isolated from Grades &amp; GPA</strong></span>
            <span class="text-slate-600">Planned Classes: <strong class="text-slate-900">${classes.length}</strong></span>
            <span class="text-slate-600">Total Planned Units: <strong class="text-slate-900">${totalUnits.toFixed(1).replace(/\.0$/, '')}</strong></span>
          </div>
          <div>${conflictHtml}</div>
        `;
      
        // Quick Class Pills
        const strip = document.getElementById('plannerClassStrip');
        if (classes.length === 0) {
          strip.innerHTML = `<div class="text-xs text-slate-500 py-1">No classes in <strong>${escapeHtml(activePlan.name)}</strong> yet. Click <strong>+ Add Planned Class</strong> or <strong>Import Current Term Schedule</strong>.</div>`;
        } else {
          strip.innerHTML = classes.map(cls => `
            <button type="button" data-edit-planned-class="${escapeHtml(cls.id)}" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 shadow-2xs text-xs font-semibold text-slate-800 shrink-0 transition cursor-pointer">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${escapeHtml(cls.color)}"></span>
              <span>${getIconEmoji(cls.icon)}</span>
              <span>${escapeHtml(cls.code)}</span>
              <span class="text-slate-400 font-normal">(${escapeHtml(cls.days.join('/'))})</span>
            </button>
          `).join('');
        }
      
        // Render Timetable Grid (reuses Tab 1 styling & grid helpers)
        const bounds = computeDynamicTimeBounds(classes);
        const hasWeekendClasses = classes.some(c => c.days.includes('Sat') || c.days.includes('Sun'));
        const activeDays = (cfg.showWeekends || hasWeekendClasses)
          ? DAYS_ORDER
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      
        document.getElementById('plannerSubHeader').innerHTML = `
          <div class="flex items-center gap-2 text-xs font-bold text-slate-700">
            <span>${escapeHtml(year?.name || '')} • ${escapeHtml(term.name)} — ${escapeHtml(activePlan.name)}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px]">Draft Preview</span>
          </div>
          <div class="text-xs font-medium text-slate-500">
            Dynamic Range: <strong class="text-slate-700">${formatHourLabel(bounds.startHour)} – ${formatHourLabel(bounds.endHour)}</strong>
          </div>
        `;
      
        const wrapper = document.getElementById('plannerCanvasWrapper');
        const viewport = document.getElementById('plannerViewport');
        applyCalendarSurfaceStyle(wrapper);
        const dark = isDarkSurface();
        const borderCol = dark ? 'border-slate-700/80' : 'border-slate-200/80';
        const textCol = dark ? 'text-slate-100' : 'text-slate-800';
        const mutedCol = dark ? 'text-slate-400' : 'text-slate-500';
      
        renderTimeGridView(viewport, activeDays, classes, bounds, dark, borderCol, textCol, mutedCol);
      }