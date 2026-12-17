/* --------------------------------------------------------------------- */
      /* MODAL CONTROLLERS (ADD/EDIT CLASS, YEARS/TERMS, SCALES, HONORS)       */
      /* --------------------------------------------------------------------- */
      'use strict';
      function openModal(id) {
        document.getElementById(id).classList.remove('hidden');
      }
      function closeModal(id) {
        document.getElementById(id).classList.add('hidden');
      }

      function initClassModalPickers() {
        const swatchesEl = document.getElementById('classColorSwatches');
        swatchesEl.innerHTML = CLASS_SWATCHES.map(hex => `
          <button type="button" data-pick-color="${hex}" style="background:${hex}" class="w-6 h-6 rounded-full border border-white shadow-2xs ring-1 ring-slate-300 cursor-pointer hover:scale-110 transition"></button>
        `).join('');

        const iconsEl = document.getElementById('classIconGrid');
        iconsEl.innerHTML = CLASS_ICONS.map(ic => `
          <button type="button" data-pick-icon="${ic.id}" class="icon-pick-btn flex flex-col items-center justify-center p-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 cursor-pointer transition" title="${ic.label}">
            <span class="text-base">${ic.emoji}</span>
          </button>
        `).join('');
      }

      function setClassModalSelectedDays(daysArr) {
        document.querySelectorAll('#classDaysSelector .day-toggle-btn').forEach(btn => {
          const active = daysArr.includes(btn.dataset.day);
          btn.classList.toggle('bg-indigo-600', active);
          btn.classList.toggle('text-white', active);
          btn.classList.toggle('border-indigo-600', active);
          btn.classList.toggle('bg-slate-50', !active);
          btn.classList.toggle('text-slate-600', !active);
          btn.classList.toggle('border-slate-200', !active);
        });
      }

      function setClassModalSelectedIcon(iconId) {
        document.querySelectorAll('#classIconGrid .icon-pick-btn').forEach(btn => {
          const active = btn.dataset.pickIcon === iconId;
          btn.classList.toggle('border-indigo-600', active);
          btn.classList.toggle('bg-indigo-100', active);
          btn.classList.toggle('ring-2', active);
          btn.classList.toggle('ring-indigo-500/40', active);
        });
        document.getElementById('classIconGrid').dataset.selectedIcon = iconId;
      }

      function openClassModal(classId = null, target = 'term') {
        classModalTarget = target;
        const term = getActiveTerm();
        if (!term) {
          showToast('Please create an Academic Year and Term first.', 'error');
          return;
        }
        const sourceList = target === 'planner' ? (getActivePlan()?.classes || []) : term.classes;
        const delBtn = document.getElementById('deleteClassModalBtn');
      
        if (classId) {
          const cls = sourceList.find(c => c.id === classId);
          if (!cls) return;
          document.getElementById('classModalTitle').textContent =
            `${target === 'planner' ? 'Edit Planned Class' : 'Edit Class'} — ${cls.code}`;
          document.getElementById('classIdInput').value = cls.id;
          document.getElementById('classCodeInput').value = cls.code;
          document.getElementById('classSectionInput').value = cls.section || '';
          document.getElementById('classNameInput').value = cls.name;
          document.getElementById('classStartTimeInput').value = cls.startTime;
          document.getElementById('classEndTimeInput').value = cls.endTime;
          document.getElementById('classUnitsInput').value = cls.units ?? 3;
          document.getElementById('classRoomInput').value = cls.room || '';
          document.getElementById('classProfInput').value = cls.professor || '';
          document.getElementById('classColorInput').value = cls.color || '#4f46e5';
          setClassModalSelectedDays(cls.days || []);
          setClassModalSelectedIcon(cls.icon || 'book');
          delBtn.classList.remove('hidden');
        } else {
          document.getElementById('classModalTitle').textContent =
            target === 'planner' ? 'Add Planned Class' : 'Add New Class';
          document.getElementById('classIdInput').value = '';
          document.getElementById('classForm').reset();
          document.getElementById('classStartTimeInput').value = '09:00';
          document.getElementById('classEndTimeInput').value = '10:30';
          document.getElementById('classUnitsInput').value = '3';
          document.getElementById('classColorInput').value = CLASS_SWATCHES[sourceList.length % CLASS_SWATCHES.length];
          setClassModalSelectedDays(['Mon', 'Wed']);
          setClassModalSelectedIcon('book');
          delBtn.classList.add('hidden');
        }
        openModal('classModal');
      }

      function renderYearsTermsModal() {
        const container = document.getElementById('yearsTermsList');
        container.innerHTML = state.years.map((yr, index) => `
          <div data-year-index="${index}" class="year-item-card border border-slate-200 rounded-2xl p-3.5 bg-slate-50/70 space-y-2.5 transition-shadow">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 min-w-0 flex-1">
                ${state.years.length > 1 ? `
                  <span data-year-drag-handle="${index}" style="touch-action: none;" class="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 px-1 py-1 select-none shrink-0" title="Drag to reorder">⋮⋮</span>
                ` : ''}
                <input type="text" value="${escapeHtml(yr.name)}" data-rename-year="${escapeHtml(yr.id)}" class="font-bold text-sm text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1 w-32 sm:w-40 min-w-0" />
              </div>
              <div class="flex items-center gap-1 shrink-0">
                ${index > 0 ? `<button type="button" data-move-year="${index}|up" class="p-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200/70 bg-white border border-slate-200 rounded-lg cursor-pointer" title="Move Year Up">↑</button>` : ''}
                ${index < state.years.length - 1 ? `<button type="button" data-move-year="${index}|down" class="p-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200/70 bg-white border border-slate-200 rounded-lg cursor-pointer" title="Move Year Down">↓</button>` : ''}
                <button type="button" data-add-term-to="${escapeHtml(yr.id)}" class="text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg cursor-pointer">+ Term</button>
                ${state.years.length > 1 ? `<button type="button" data-delete-year="${escapeHtml(yr.id)}" class="text-xs font-bold text-rose-600 hover:bg-rose-100 px-2 py-1 rounded-lg cursor-pointer">Delete</button>` : ''}
              </div>
            </div>
            <div class="space-y-1.5 pl-2 border-l-2 border-indigo-200">
              ${yr.terms.map(tm => `
                <div class="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200/80">
                  <input type="text" value="${escapeHtml(tm.name)}" data-rename-term="${escapeHtml(yr.id)}|${escapeHtml(tm.id)}" class="text-xs font-semibold text-slate-800 border border-transparent focus:border-indigo-300 rounded px-1.5 py-0.5 flex-1 min-w-0" />
                  <span class="text-[11px] text-slate-400 shrink-0">${tm.classes.length} classes</span>
                  ${yr.terms.length > 1 ? `<button type="button" data-delete-term="${escapeHtml(yr.id)}|${escapeHtml(tm.id)}" class="text-[11px] font-semibold text-rose-500 hover:text-rose-700 cursor-pointer shrink-0">Remove</button>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        `).join('');
      }

      /* Scale Configuration Modal */
      function openScaleModal(classId) {
        const term = getActiveTerm();
        const cls = term?.classes.find(c => c.id === classId);
        if (!cls) return;
        editingScaleClassId = classId;

        document.getElementById('scaleModalSubtitle').textContent = `${cls.code} — ${cls.name}`;
        document.getElementById('scalePassingGradeInput').value = cls.scale?.passingGrade ?? 60;

        populateScaleTemplatePicker();
        renderScaleTierInputs(cls.scale);
        openModal('scaleModal');
      }

      function populateScaleTemplatePicker() {
        const picker = document.getElementById('scaleTemplatePicker');
        picker.innerHTML = state.templates.map(t =>
          `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)} (Pass: ${t.passingGrade}%)</option>`
        ).join('');
      }

      function renderScaleTierInputs(scale) {
        const tbody = document.getElementById('scaleTiersTableBody');
        const cutoffs = scale?.cutoffs || { '4.0': 95, '3.5': 89, '3.0': 83, '2.5': 77, '2.0': 71, '1.5': 65, '1.0': 60 };
        tbody.innerHTML = GPA_TIERS.map((tier, idx) => {
          const key = tier.toFixed(1);
          const val = cutoffs[key] ?? 60;
          const prevKey = idx > 0 ? GPA_TIERS[idx - 1].toFixed(1) : null;
          const upperText = idx === 0 ? '100%' : `< ${cutoffs[prevKey]}%`;
          return `
            <tr>
              <td class="py-2 px-3 font-extrabold text-indigo-700">${key}</td>
              <td class="py-2 px-3">
                <input type="number" min="0" max="100" step="0.01" data-tier-cutoff="${key}" value="${val}" class="w-24 border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white" /> %
              </td>
              <td class="py-2 px-3 text-right text-slate-500 font-medium">${val}% – ${upperText}</td>
            </tr>
          `;
        }).join('');
      }

      function readScaleFromModalInputs() {
        const rawPass = parseFloat(document.getElementById('scalePassingGradeInput').value);
        const passingGrade = Math.min(100, Math.max(0, Number.isNaN(rawPass) ? 60 : rawPass));
        const cutoffs = {};
        document.querySelectorAll('#scaleTiersTableBody input[data-tier-cutoff]').forEach(inp => {
          const rawCutoff = parseFloat(inp.value);
          cutoffs[inp.dataset.tierCutoff] = Math.min(100, Math.max(0, Number.isNaN(rawCutoff) ? 0 : rawCutoff));
        });
        return { passingGrade, cutoffs };
      }

      function renderTemplatesManagerModal() {
        const body = document.getElementById('templatesManagerBody');
        if (state.templates.length === 0) {
          body.innerHTML = `<p class="text-xs text-slate-500 text-center py-6">No saved templates yet. Save one from any class's Configure Scale menu.</p>`;
          return;
        }
        body.innerHTML = state.templates.map(tpl => `
          <div class="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1">
                <input type="text" value="${escapeHtml(tpl.name)}" data-rename-template="${escapeHtml(tpl.id)}" class="text-xs font-bold text-slate-900 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 flex-1" />
                <span class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 shrink-0">Pass: ${tpl.passingGrade}%</span>
              </div>
              <button type="button" data-delete-template="${escapeHtml(tpl.id)}" class="text-xs font-bold text-rose-600 hover:bg-rose-100 px-2.5 py-1 rounded-lg cursor-pointer">Delete</button>
            </div>
            <div class="flex flex-wrap gap-1.5 text-[11px] text-slate-600">
              ${GPA_TIERS.map(t => `<span class="px-2 py-0.5 rounded bg-white border border-slate-200"><strong>${t.toFixed(1)}</strong>: &ge;${tpl.cutoffs[t.toFixed(1)]}%</span>`).join('')}
            </div>
          </div>
        `).join('');
      }

      /* Honors Rules Manager Modal */
      function renderHonorRulesModal() {
        const list = document.getElementById('honorRulesList');
        list.innerHTML = state.honorRules.map((rule, index) => {
          const condParts = [];
          if (rule.minOp !== 'none') condParts.push(`Term GPA ${rule.minOp} ${Number(rule.minVal).toFixed(2)}`);
          if (rule.maxOp !== 'none') condParts.push(`Term GPA ${rule.maxOp} ${Number(rule.maxVal).toFixed(2)}`);
          condParts.push(`No Course GPA < ${Number(rule.minCourseGpa).toFixed(1)}`);

          return `
            <div class="border border-slate-200 rounded-xl p-3.5 bg-white flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-600">#${index + 1}</span>
                  <span class="font-bold text-sm text-slate-900">${escapeHtml(rule.name)}</span>
                </div>
                <p class="text-xs text-slate-500 mt-1">${escapeHtml(condParts.join(' AND '))}</p>
              </div>
              <div class="flex items-center gap-1">
                ${index > 0 ? `<button type="button" data-move-honor="${index}|up" class="p-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer" title="Move Priority Up">↑</button>` : ''}
                ${index < state.honorRules.length - 1 ? `<button type="button" data-move-honor="${index}|down" class="p-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer" title="Move Priority Down">↓</button>` : ''}
                <button type="button" data-delete-honor="${escapeHtml(rule.id)}" class="text-xs font-bold text-rose-600 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg cursor-pointer">Delete</button>
              </div>
            </div>
          `;
        }).join('');
      }