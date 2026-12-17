/* --------------------------------------------------------------------- */
      /* EVENT LISTENERS & DELEGATION                                          */
      /* --------------------------------------------------------------------- */
      'use strict';
      function bindEvents() {
        // Global Year & Term dropdowns
        document.getElementById('globalYearSelect').addEventListener('change', e => {
          state.selectedYearId = e.target.value;
          const yr = getActiveYear();
          if (yr && yr.terms.length > 0) {
            state.selectedTermId = yr.terms[0].id;
          }
          saveState();
          renderGlobalSelectors();
          renderActiveTab();
        });

        document.getElementById('globalTermSelect').addEventListener('change', e => {
          state.selectedTermId = e.target.value;
          saveState();
          renderActiveTab();
        });

        // Navigation Tabs
        document.querySelectorAll('.nav-tab').forEach(btn => {
          btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });

        // Close Modal Buttons & Backdrop Click
        document.querySelectorAll('[data-close-modal]').forEach(btn => {
          btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
        });
        ['classModal', 'yearsTermsModal', 'scaleModal', 'templatesManagerModal', 'honorsModal', 'planNameModal', 'implementPlanModal', 'assessmentTemplatesModal'].forEach(mid => {
          document.getElementById(mid).addEventListener('click', e => {
            if (e.target.id === mid) closeModal(mid);
          });
        });

        // Manage Years & Terms
        document.getElementById('manageTermsBtn').addEventListener('click', () => {
          renderYearsTermsModal();
          openModal('yearsTermsModal');
        });

        document.getElementById('addYearForm').addEventListener('submit', e => {
          e.preventDefault();
          const input = document.getElementById('newYearNameInput');
          const name = input.value.trim();
          if (!name) return;
          const newYear = {
            id: uid('ay'),
            name,
            terms: [{ id: uid('term'), name: 'Term 1', classes: [] }]
          };
          state.years.push(newYear);
          state.selectedYearId = newYear.id;
          state.selectedTermId = newYear.terms[0].id;
          input.value = '';
          saveState();
          renderGlobalSelectors();
          renderYearsTermsModal();
          renderActiveTab();
          showToast(`Added Academic Year ${name}`, 'success');
        });

        const yearsListEl = document.getElementById('yearsTermsList');

          // 1) Up/Down button reordering + existing Add/Delete handlers
          yearsListEl.addEventListener('click', e => {
            const moveYearSpec = e.target.closest('[data-move-year]')?.dataset.moveYear;
            if (moveYearSpec) {
              const [idxStr, dir] = moveYearSpec.split('|');
              const idx = Number(idxStr);
              const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
              if (swapIdx >= 0 && swapIdx < state.years.length) {
                const temp = state.years[idx];
                state.years[idx] = state.years[swapIdx];
                state.years[swapIdx] = temp;
                saveState();
                renderGlobalSelectors();
                renderYearsTermsModal();
                renderActiveTab();
              }
              return;
            }
          
            const addTermYr = e.target.closest('[data-add-term-to]')?.dataset.addTermTo;
            if (addTermYr) {
              const yr = state.years.find(y => y.id === addTermYr);
              if (yr) {
                const newTerm = { id: uid('term'), name: `Term ${yr.terms.length + 1}`, classes: [] };
                yr.terms.push(newTerm);
                state.selectedYearId = yr.id;
                state.selectedTermId = newTerm.id;
                saveState();
                renderGlobalSelectors();
                renderYearsTermsModal();
                renderActiveTab();
                showToast(`Added ${newTerm.name} to ${yr.name}`, 'success');
              }
              return;
            }
          
            const delYr = e.target.closest('[data-delete-year]')?.dataset.deleteYear;
            if (delYr && state.years.length > 1) {
              state.years = state.years.filter(y => y.id !== delYr);
              getActiveYear();
              getActiveTerm();
              saveState();
              renderGlobalSelectors();
              renderYearsTermsModal();
              renderActiveTab();
              showToast('Academic Year removed.', 'info');
              return;
            }
          
            const delTermPair = e.target.closest('[data-delete-term]')?.dataset.deleteTerm;
            if (delTermPair) {
              const [yId, tId] = delTermPair.split('|');
              const yr = state.years.find(y => y.id === yId);
              if (yr && yr.terms.length > 1) {
                yr.terms = yr.terms.filter(t => t.id !== tId);
                getActiveTerm();
                saveState();
                renderGlobalSelectors();
                renderYearsTermsModal();
                renderActiveTab();
                showToast('Term removed.', 'info');
              }
            }
          });
          
          // 2) Touch & Desktop Drag-and-Drop via the ⋮⋮ handle
          let draggingYearIdx = null;
          
          yearsListEl.addEventListener('pointerdown', e => {
            const handle = e.target.closest('[data-year-drag-handle]');
            if (!handle) return;
            draggingYearIdx = Number(handle.dataset.yearDragHandle);
            yearsListEl.setPointerCapture(e.pointerId);
            const card = handle.closest('.year-item-card');
            if (card) card.classList.add('ring-2', 'ring-indigo-500', 'bg-indigo-50/40');
          });
          
          yearsListEl.addEventListener('pointermove', e => {
            if (draggingYearIdx === null) return;
            const cards = Array.from(yearsListEl.querySelectorAll('.year-item-card'));
            for (let i = 0; i < cards.length; i++) {
              if (i === draggingYearIdx) continue;
              const rect = cards[i].getBoundingClientRect();
              const midY = rect.top + rect.height / 2;
              const crossed = (i < draggingYearIdx && e.clientY < midY) || (i > draggingYearIdx && e.clientY > midY);
              if (crossed) {
                const [moved] = state.years.splice(draggingYearIdx, 1);
                state.years.splice(i, 0, moved);
                draggingYearIdx = i;
                renderYearsTermsModal();
                const activeCard = yearsListEl.querySelectorAll('.year-item-card')[draggingYearIdx];
                if (activeCard) activeCard.classList.add('ring-2', 'ring-indigo-500', 'bg-indigo-50/40');
                break;
              }
            }
          });
          const endYearDrag = () => {
            if (draggingYearIdx === null) return;
            draggingYearIdx = null;
            saveState();
            renderGlobalSelectors();
            renderYearsTermsModal();
            renderActiveTab();
          };
          
          yearsListEl.addEventListener('pointerup', endYearDrag);
          yearsListEl.addEventListener('pointercancel', endYearDrag);

        document.getElementById('yearsTermsList').addEventListener('change', e => {
          if (e.target.dataset.renameYear) {
            const yr = state.years.find(y => y.id === e.target.dataset.renameYear);
            if (yr && e.target.value.trim()) {
              yr.name = e.target.value.trim();
              saveState();
              renderGlobalSelectors();
              renderActiveTab();
            }
          } else if (e.target.dataset.renameTerm) {
            const [yId, tId] = e.target.dataset.renameTerm.split('|');
            const yr = state.years.find(y => y.id === yId);
            const tm = yr?.terms.find(t => t.id === tId);
            if (tm && e.target.value.trim()) {
              tm.name = e.target.value.trim();
              saveState();
              renderGlobalSelectors();
              renderActiveTab();
            }
          }
        });

        // JSON Export / Import / Reset Demo
        document.getElementById('exportJsonBtn').addEventListener('click', () => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `AcadTrack_Backup_${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          showToast('Full academic backup exported as JSON.', 'success');
        });

        document.getElementById('importJsonInput').addEventListener('change', e => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            try {
              const imported = JSON.parse(ev.target.result);
              if (!imported || !Array.isArray(imported.years) || imported.years.length === 0) {
                throw new Error('Invalid backup structure');
              }
              state = {
                ...createSeedState(),
                ...imported,
                templates: Array.isArray(imported.templates) ? imported.templates : getDefaultTemplates(),
                assessmentTemplates: Array.isArray(imported.assessmentTemplates) ? imported.assessmentTemplates : getDefaultAssessmentTemplates(),
                honorRules: Array.isArray(imported.honorRules) ? imported.honorRules : getDefaultHonorRules(),
                calendarSettings: {
                  ...getDefaultCalendarSettings(),
                  ...(imported.calendarSettings || {}),
                  visibleFields: {
                    ...getDefaultCalendarSettings().visibleFields,
                    ...(imported.calendarSettings?.visibleFields || {})
                  }
                }
              };
              state.years.forEach(yr => {
                if (!Array.isArray(yr.terms) || yr.terms.length === 0) {
                  yr.terms = [{ id: uid('term'), name: 'Term 1', classes: [] }];
                }
                yr.terms.forEach(tm => {
                  if (!Array.isArray(tm.classes)) tm.classes = [];
                  if (!Array.isArray(tm.plannedSchedules)) tm.plannedSchedules = [];
                });
              });
              getActiveYear();
              getActiveTerm();
              saveState();
              renderGlobalSelectors();
              renderActiveTab();
              showToast('Backup restored successfully!', 'success');
            } catch {
              showToast('Invalid JSON backup file. Please check the file format.', 'error');
            } finally {
              e.target.value = '';
            }
          };
          reader.readAsText(file);
        });

        document.getElementById('resetDemoBtn').addEventListener('click', () => {
          if (!window.confirm('Reset all academic years, classes, and grades to sample demo data? This cannot be undone.')) {
            return;
          }
          state = createSeedState();
          saveState();
          renderGlobalSelectors();
          renderActiveTab();
          showToast('Sample demo data loaded.', 'info');
        });

        // Tab 1: Schedule & Calendar Controls
        document.getElementById('openAddClassBtn').addEventListener('click', () => openClassModal(null));

        document.querySelectorAll('.cal-view-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            state.calendarSettings.view = btn.dataset.calview;
            saveState();
            renderScheduleTab();
          });
        });

        document.getElementById('toggleCustomizeBtn').addEventListener('click', () => {
          document.getElementById('customizationPanel').classList.toggle('hidden');
        });

        document.getElementById('resetCalStyleBtn').addEventListener('click', () => {
          const currentView = state.calendarSettings.view;
          state.calendarSettings = { ...getDefaultCalendarSettings(), view: currentView };
          saveState();
          renderScheduleTab();
          showToast('Calendar styling reset to default.', 'info');
        });

        // Customization Panel Events
        document.querySelectorAll('#visibleFieldsCheckboxes input[type="checkbox"]').forEach(cb => {
          cb.addEventListener('change', () => {
            state.calendarSettings.visibleFields[cb.dataset.field] = cb.checked;
            saveState();
            renderScheduleTab();
          });
        });

        document.getElementById('showWeekendsToggle').addEventListener('change', e => {
          state.calendarSettings.showWeekends = e.target.checked;
          saveState();
          renderScheduleTab();
        });

        document.querySelectorAll('.bg-mode-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            state.calendarSettings.bgMode = btn.dataset.bgmode;
            saveState();
            renderScheduleTab();
          });
        });

        document.getElementById('bgSolidColorInput').addEventListener('input', e => {
          state.calendarSettings.bgSolid = e.target.value;
          saveState();
          renderScheduleTab();
        });

        document.querySelectorAll('.solid-swatch').forEach(btn => {
          btn.addEventListener('click', () => {
            state.calendarSettings.bgSolid = btn.dataset.solid;
            saveState();
            renderScheduleTab();
          });
        });

        document.getElementById('bgGradStart').addEventListener('input', e => {
          state.calendarSettings.bgGradStart = e.target.value;
          saveState();
          renderScheduleTab();
        });

        document.getElementById('bgGradEnd').addEventListener('input', e => {
          state.calendarSettings.bgGradEnd = e.target.value;
          saveState();
          renderScheduleTab();
        });

        document.getElementById('bgGradPreset').addEventListener('change', e => {
          if (e.target.value !== 'custom') {
            const [s, end] = e.target.value.split(',');
            state.calendarSettings.bgGradStart = s;
            state.calendarSettings.bgGradEnd = end;
            saveState();
            renderScheduleTab();
          }
        });

        document.getElementById('bgImageUrlInput').addEventListener('change', e => {
          state.calendarSettings.bgImage = e.target.value.trim();
          saveState();
          renderScheduleTab();
        });

        document.getElementById('bgImageUploadInput').addEventListener('change', e => {
          const file = e.target.files?.[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            state.calendarSettings.bgImage = ev.target.result;
            state.calendarSettings.bgMode = 'image';
            saveState();
            renderScheduleTab();
            showToast('Background image applied!', 'success');
          };
          reader.readAsDataURL(file);
        });

        document.getElementById('bgOverlaySlider').addEventListener('input', e => {
          state.calendarSettings.bgOverlay = Number(e.target.value);
          saveState();
          renderScheduleTab();
        });

        document.getElementById('calFontSelect').addEventListener('change', e => {
          state.calendarSettings.fontFamily = e.target.value;
          saveState();
          renderScheduleTab();
        });

        document.getElementById('calWidthSlider').addEventListener('input', e => {
          state.calendarSettings.widthPercent = Number(e.target.value);
          saveState();
          renderScheduleTab();
        });

        document.getElementById('calRowHeightSlider').addEventListener('input', e => {
          state.calendarSettings.rowHeight = Number(e.target.value);
          saveState();
          renderScheduleTab();
        });

        // PNG Exports
        document.getElementById('exportCurrentPngBtn').addEventListener('click', () => exportCalendarPng('current'));
        document.getElementById('exportPortraitPngBtn').addEventListener('click', () => exportCalendarPng('portrait916'));

        // Calendar Delegated Clicks (Day tabs, Prev/Next month, Edit class blocks)
        document.getElementById('tab-schedule').addEventListener('click', e => {
          const dayBtn = e.target.closest('[data-select-day]');
          if (dayBtn) {
            state.calendarSettings.selectedDay = dayBtn.dataset.selectDay;
            saveState();
            renderScheduleTab();
            return;
          }
          if (e.target.closest('#prevMonthBtn')) {
            const [y, m] = (state.calendarSettings.monthCursor || '2026-09').split('-').map(Number);
            const d = new Date(y, m - 2, 1);
            state.calendarSettings.monthCursor = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            saveState();
            renderScheduleTab();
            return;
          }
          if (e.target.closest('#nextMonthBtn')) {
            const [y, m] = (state.calendarSettings.monthCursor || '2026-09').split('-').map(Number);
            const d = new Date(y, m, 1);
            state.calendarSettings.monthCursor = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            saveState();
            renderScheduleTab();
            return;
          }
          const editTarget = e.target.closest('[data-edit-class]');
          if (editTarget) {
            openClassModal(editTarget.dataset.editClass);
          }
        });

        // Class Modal Form Interactions
        document.querySelectorAll('#classDaysSelector .day-toggle-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const current = Array.from(document.querySelectorAll('#classDaysSelector .day-toggle-btn.bg-indigo-600')).map(b => b.dataset.day);
            const d = btn.dataset.day;
            const next = current.includes(d) ? current.filter(x => x !== d) : [...current, d];
            setClassModalSelectedDays(next);
          });
        });

        document.getElementById('classColorSwatches').addEventListener('click', e => {
          const hex = e.target.closest('[data-pick-color]')?.dataset.pickColor;
          if (hex) document.getElementById('classColorInput').value = hex;
        });

        document.getElementById('classIconGrid').addEventListener('click', e => {
          const iconId = e.target.closest('[data-pick-icon]')?.dataset.pickIcon;
          if (iconId) setClassModalSelectedIcon(iconId);
        });

        document.getElementById('classForm').addEventListener('submit', e => {
          e.preventDefault();
          const term = getActiveTerm();
          if (!term) return;

          const selectedDays = DAYS_ORDER.filter(d =>
            document.querySelector(`#classDaysSelector .day-toggle-btn[data-day="${d}"]`)?.classList.contains('bg-indigo-600')
          );
          if (selectedDays.length === 0) {
            showToast('Please select at least one day of the week.', 'error');
            return;
          }

          const startTime = document.getElementById('classStartTimeInput').value;
          const endTime = document.getElementById('classEndTimeInput').value;
          if (parseTimeToMinutes(endTime, true) <= parseTimeToMinutes(startTime)) {
            showToast('End Time must be later than Start Time.', 'error');
            return;
          }

          const existingId = document.getElementById('classIdInput').value;
          const payload = {
            code: document.getElementById('classCodeInput').value.trim(),
            section: document.getElementById('classSectionInput').value.trim(),
            name: document.getElementById('classNameInput').value.trim(),
            days: selectedDays,
            startTime,
            endTime,
            units: Math.max(0, Number(document.getElementById('classUnitsInput').value) || 0),
            room: document.getElementById('classRoomInput').value.trim(),
            professor: document.getElementById('classProfInput').value.trim(),
            color: document.getElementById('classColorInput').value,
            icon: document.getElementById('classIconGrid').dataset.selectedIcon || 'book'
          };

          if (classModalTarget === 'planner') {
            const plan = getActivePlan();
            if (!plan) return;
            if (existingId) {
              const cls = plan.classes.find(c => c.id === existingId);
              if (cls) Object.assign(cls, payload);
              showToast(`Updated planned class ${payload.code}`, 'success');
            } else {
              plan.classes.push({
                id: uid('pcls'),
                ...payload
              });
              showToast(`Added ${payload.code} to ${plan.name}`, 'success');
            }
          } else {
            if (existingId) {
              const cls = term.classes.find(c => c.id === existingId);
              if (cls) Object.assign(cls, payload);
              showToast(`Updated ${payload.code}`, 'success');
            } else {
              const defaultTpl = state.templates[0] || getDefaultTemplates()[0];
              term.classes.push({
                id: uid('cls'),
                ...payload,
                scale: {
                  passingGrade: defaultTpl.passingGrade,
                  cutoffs: { ...defaultTpl.cutoffs }
                },
                assessments: []
              });
              showToast(`Added ${payload.code} to schedule`, 'success');
            }
          }

          saveState();
          closeModal('classModal');
          renderActiveTab();
        });

        document.getElementById('deleteClassModalBtn').addEventListener('click', () => {
          const term = getActiveTerm();
          const existingId = document.getElementById('classIdInput').value;
          if (!term || !existingId) return;

          if (classModalTarget === 'planner') {
            const plan = getActivePlan();
            if (plan) {
              plan.classes = plan.classes.filter(c => c.id !== existingId);
              showToast('Removed class from draft plan.', 'info');
            }
          } else {
            term.classes = term.classes.filter(c => c.id !== existingId);
            showToast('Class deleted from term.', 'info');
          }

          saveState();
          closeModal('classModal');
          renderActiveTab();
        });

        // Tab 2: Grades & Assessments Delegated Events
        document.getElementById('gradesCardsContainer').addEventListener('submit', e => {
          const form = e.target.closest('[data-add-assess-form]');
          if (!form) return;
          e.preventDefault();
          const term = getActiveTerm();
          const cls = term?.classes.find(c => c.id === form.dataset.addAssessForm);
          if (!cls) return;

          const rawName = form.elements.name.value.trim();
          const weight = Number(form.elements.weight.value);
          const score = Number(form.elements.score.value);
          if (!rawName || Number.isNaN(weight) || Number.isNaN(score)) return;

          cls.assessments = cls.assessments || [];
          const name = resolveAssessmentName(rawName, cls.assessments);
          cls.assessments.push({ id: uid('assess'), name, weight, score });
          saveState();
          renderGradesTab();
          showToast(`Added "${name}" to ${cls.code}`, 'success');
        });

        document.getElementById('gradesCardsContainer').addEventListener('change', e => {
          const field = e.target.dataset.assessEdit;
          if (!field) return;
          const term = getActiveTerm();
          const cls = term?.classes.find(c => c.id === e.target.dataset.classId);
          const assess = cls?.assessments?.find(a => a.id === e.target.dataset.assessId);
          if (assess) {
            if (field === 'name') {
              const trimmed = e.target.value.trim();
              if (!trimmed) {
                renderGradesTab();
                showToast('Assessment name cannot be empty.', 'error');
                return;
              }
              assess.name = trimmed;
            } else {
              const maxVal = field === 'weight' ? 100 : 150;
              assess[field] = Math.min(maxVal, Math.max(0, Number(e.target.value) || 0));
            }
            saveState();
            renderGradesTab();
          }
        });

        document.getElementById('gradesCardsContainer').addEventListener('click', e => {
          const applyTplBtn = e.target.closest('[data-apply-assess-template]');
          if (applyTplBtn) {
            const classId = applyTplBtn.dataset.applyAssessTemplate;
            const term = getActiveTerm();
            const cls = term?.classes.find(c => c.id === classId);
            if (!cls) return;

            const selectEl = document.querySelector(`[data-template-select="${classId}"]`);
            const scoreEl = document.querySelector(`[data-template-score="${classId}"]`);
            const tpl = (state.assessmentTemplates || []).find(t => t.id === selectEl?.value);
            if (!tpl) return;

            cls.assessments = cls.assessments || [];
            const finalName = resolveAssessmentName(tpl.name, cls.assessments);
            const rawScore = scoreEl && scoreEl.value !== '' ? Number(scoreEl.value) : 0;
            const score = Math.min(150, Math.max(0, Number.isNaN(rawScore) ? 0 : rawScore));

            cls.assessments.push({
              id: uid('assess'),
              name: finalName,
              weight: Number(tpl.weight) || 0,
              score
            });
            saveState();
            renderGradesTab();
            showToast(`Added "${finalName}" (${tpl.weight}%) to ${cls.code}`, 'success');
            return;
          }

          const delBtn = e.target.closest('[data-delete-assess]');
          if (delBtn) {
            const term = getActiveTerm();
            const cls = term?.classes.find(c => c.id === delBtn.dataset.classId);
            if (cls) {
              cls.assessments = cls.assessments.filter(a => a.id !== delBtn.dataset.deleteAssess);
              saveState();
              renderGradesTab();
              showToast('Assessment removed.', 'info');
            }
            return;
          }

          const scaleBtn = e.target.closest('[data-configure-scale]');
          if (scaleBtn) {
            openScaleModal(scaleBtn.dataset.configureScale);
          }
        });

        // Assessment Templates Modal Logic
        function renderAssessmentTemplatesModal() {
          const listEl = document.getElementById('assessmentTemplatesList');
          const templates = state.assessmentTemplates || [];
          if (templates.length === 0) {
            listEl.innerHTML = `<p class="text-xs text-slate-500 text-center py-6">No assessment templates yet. Create one above!</p>`;
            return;
          }
          listEl.innerHTML = templates.map(tpl => `
            <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
              <input type="text" value="${escapeHtml(tpl.name)}" data-edit-assess-tpl-name="${escapeHtml(tpl.id)}" class="flex-1 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900" />
              <div class="flex items-center gap-1 shrink-0">
                <input type="number" min="0.1" max="100" step="0.01" value="${Number(tpl.weight)}" data-edit-assess-tpl-weight="${escapeHtml(tpl.id)}" class="w-20 text-right bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900" />
                <span class="text-xs font-bold text-slate-500">%</span>
              </div>
              <button type="button" data-delete-assess-tpl="${escapeHtml(tpl.id)}" class="text-xs font-bold text-rose-600 hover:bg-rose-100 px-2.5 py-1.5 rounded-lg cursor-pointer shrink-0">Delete</button>
            </div>
          `).join('');
        }

        document.getElementById('openAssessTemplatesBtn').addEventListener('click', () => {
          renderAssessmentTemplatesModal();
          openModal('assessmentTemplatesModal');
        });

        document.getElementById('addAssessTemplateForm').addEventListener('submit', e => {
          e.preventDefault();
          const nameInput = document.getElementById('newAssessTplName');
          const weightInput = document.getElementById('newAssessTplWeight');
          const name = nameInput.value.trim();
          const weight = Math.min(100, Math.max(0.1, Number(weightInput.value) || 0));
          if (!name) return;

          state.assessmentTemplates = state.assessmentTemplates || [];
          state.assessmentTemplates.push({ id: uid('atpl'), name, weight });
          nameInput.value = '';
          weightInput.value = '';
          saveState();
          renderAssessmentTemplatesModal();
          renderGradesTab();
          showToast(`Saved assessment template "${name}"`, 'success');
        });

        document.getElementById('assessmentTemplatesList').addEventListener('change', e => {
          const nameId = e.target.dataset.editAssessTplName;
          if (nameId) {
            const tpl = (state.assessmentTemplates || []).find(t => t.id === nameId);
            if (tpl && e.target.value.trim()) {
              tpl.name = e.target.value.trim();
              saveState();
              renderGradesTab();
              showToast('Template updated.', 'success');
            }
            return;
          }
          const weightId = e.target.dataset.editAssessTplWeight;
          if (weightId) {
            const tpl = (state.assessmentTemplates || []).find(t => t.id === weightId);
            if (tpl) {
              tpl.weight = Math.min(100, Math.max(0.1, Number(e.target.value) || 0));
              saveState();
              renderGradesTab();
              showToast('Template weight updated.', 'success');
            }
          }
        });

        document.getElementById('assessmentTemplatesList').addEventListener('click', e => {
          const delId = e.target.closest('[data-delete-assess-tpl]')?.dataset.deleteAssessTpl;
          if (delId) {
            state.assessmentTemplates = (state.assessmentTemplates || []).filter(t => t.id !== delId);
            saveState();
            renderAssessmentTemplatesModal();
            renderGradesTab();
            showToast('Assessment template deleted.', 'info');
          }
        });

        // Scale Modal & Templates Manager
        document.getElementById('applyTemplateToClassBtn').addEventListener('click', () => {
          const tplId = document.getElementById('scaleTemplatePicker').value;
          const tpl = state.templates.find(t => t.id === tplId);
          if (!tpl) return;
          document.getElementById('scalePassingGradeInput').value = tpl.passingGrade;
          renderScaleTierInputs(tpl);
          showToast(`Loaded "${tpl.name}" into editor.`, 'info');
        });

        document.getElementById('applyTemplateToAllTermBtn').addEventListener('click', () => {
          const tplId = document.getElementById('scaleTemplatePicker').value;
          const tpl = state.templates.find(t => t.id === tplId);
          const term = getActiveTerm();
          if (!tpl || !term) return;
          term.classes.forEach(c => {
            c.scale = { passingGrade: tpl.passingGrade, cutoffs: { ...tpl.cutoffs } };
          });
          document.getElementById('scalePassingGradeInput').value = tpl.passingGrade;
          renderScaleTierInputs(tpl);
          saveState();
          renderGradesTab();
          showToast(`Applied "${tpl.name}" to all classes in ${term.name}!`, 'success');
        });

        function validateAndNormalizeScale(scaleData) {
          for (let i = 1; i < GPA_TIERS.length; i++) {
            const higher = scaleData.cutoffs[GPA_TIERS[i - 1].toFixed(1)];
            const lower = scaleData.cutoffs[GPA_TIERS[i].toFixed(1)];
            if (lower > higher) {
              showToast(`${GPA_TIERS[i].toFixed(1)} cutoff (${lower}%) cannot exceed ${GPA_TIERS[i - 1].toFixed(1)} (${higher}%).`, 'error');
              return null;
            }
          }
          scaleData.passingGrade = scaleData.cutoffs['1.0'];
          return scaleData;
        }
        
        document.getElementById('saveAsTemplateBtn').addEventListener('click', () => {
          const nameInput = document.getElementById('newTemplateNameInput');
          const name = nameInput.value.trim();
          if (!name) {
            showToast('Please enter a name for the grading template.', 'error');
            return;
          }
          const scaleData = validateAndNormalizeScale(readScaleFromModalInputs());
          if (!scaleData) return;
        
          const newTpl = {
            id: uid('tpl'),
            name,
            passingGrade: scaleData.passingGrade,
            cutoffs: scaleData.cutoffs
          };
          state.templates.push(newTpl);
          nameInput.value = '';
          saveState();
          populateScaleTemplatePicker();
          document.getElementById('scaleTemplatePicker').value = newTpl.id;
          document.getElementById('templateCountBadge').textContent = state.templates.length;
          showToast(`Saved template "${name}"`, 'success');
        });
        
        document.getElementById('saveClassScaleBtn').addEventListener('click', () => {
          const term = getActiveTerm();
          const cls = term?.classes.find(c => c.id === editingScaleClassId);
          if (!cls) return;
          const scaleData = validateAndNormalizeScale(readScaleFromModalInputs());
          if (!scaleData) return;
        
          cls.scale = scaleData;
          saveState();
          closeModal('scaleModal');
          renderGradesTab();
          showToast(`Updated grading scale for ${cls.code}`, 'success');
        });

        document.getElementById('scalePassingGradeInput').addEventListener('input', e => {
          const raw = parseFloat(e.target.value);
          if (Number.isNaN(raw)) return;
          const clamped = Math.min(100, Math.max(0, raw));
          const onePointZeroInput = document.querySelector('#scaleTiersTableBody input[data-tier-cutoff="1.0"]');
          if (onePointZeroInput) {
            onePointZeroInput.value = clamped;
            renderScaleTierInputs(readScaleFromModalInputs());
          }
        });

        document.getElementById('scaleTiersTableBody').addEventListener('change', e => {
          if (!e.target.dataset.tierCutoff) return;
          const currentScale = readScaleFromModalInputs();
          if (e.target.dataset.tierCutoff === '1.0') {
            currentScale.passingGrade = currentScale.cutoffs['1.0'];
            document.getElementById('scalePassingGradeInput').value = currentScale.passingGrade;
          }
          renderScaleTierInputs(currentScale);
        });

        document.getElementById('openTemplatesManagerBtn').addEventListener('click', () => {
          renderTemplatesManagerModal();
          openModal('templatesManagerModal');
        });

        document.getElementById('templatesManagerBody').addEventListener('change', e => {
          if (e.target.dataset.renameTemplate) {
            const tpl = state.templates.find(t => t.id === e.target.dataset.renameTemplate);
            if (tpl && e.target.value.trim()) {
              tpl.name = e.target.value.trim();
              saveState();
              showToast('Template renamed.', 'success');
            }
          }
        });

        document.getElementById('templatesManagerBody').addEventListener('click', e => {
          const delId = e.target.closest('[data-delete-template]')?.dataset.deleteTemplate;
          if (delId) {
            state.templates = state.templates.filter(t => t.id !== delId);
            saveState();
            renderTemplatesManagerModal();
            document.getElementById('templateCountBadge').textContent = state.templates.length;
            showToast('Template deleted.', 'info');
          }
        });

        // Tab 3: Term GPA Units Input & Honors Rules Engine
        document.getElementById('termGpaTableBody').addEventListener('change', e => {
          const classId = e.target.dataset.termUnitsInput;
          if (!classId) return;
          const term = getActiveTerm();
          const cls = term?.classes.find(c => c.id === classId);
          if (cls) {
            cls.units = Math.max(0, Number(e.target.value) || 0);
            saveState();
            renderTermGpaTab();
          }
        });

        document.getElementById('openHonorsModalBtn').addEventListener('click', () => {
          renderHonorRulesModal();
          openModal('honorsModal');
        });

        document.getElementById('addHonorRuleForm').addEventListener('submit', e => {
          e.preventDefault();
          const name = document.getElementById('newHonorName').value.trim();
          if (!name) return;
        
          const rawMin = parseFloat(document.getElementById('newHonorMinVal').value);
          const rawMax = parseFloat(document.getElementById('newHonorMaxVal').value);
          const rawCourseMin = parseFloat(document.getElementById('newHonorMinCourse').value);
        
          state.honorRules.push({
            id: uid('hr'),
            name,
            color: document.getElementById('newHonorColor').value,
            minOp: document.getElementById('newHonorMinOp').value,
            minVal: Number.isNaN(rawMin) ? 0 : rawMin,
            maxOp: document.getElementById('newHonorMaxOp').value,
            maxVal: Number.isNaN(rawMax) ? 4.0 : rawMax,
            minCourseGpa: Number.isNaN(rawCourseMin) ? 0 : rawCourseMin
          });
          document.getElementById('newHonorName').value = '';
          saveState();
          renderHonorRulesModal();
          renderTermGpaTab();
          showToast(`Added honor rule "${name}"`, 'success');
        });

        document.getElementById('honorRulesList').addEventListener('click', e => {
          const delId = e.target.closest('[data-delete-honor]')?.dataset.deleteHonor;
          if (delId) {
            state.honorRules = state.honorRules.filter(r => r.id !== delId);
            saveState();
            renderHonorRulesModal();
            renderTermGpaTab();
            showToast('Honor rule removed.', 'info');
            return;
          }
          const moveSpec = e.target.closest('[data-move-honor]')?.dataset.moveHonor;
          if (moveSpec) {
            const [idxStr, dir] = moveSpec.split('|');
            const idx = Number(idxStr);
            const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
            if (swapIdx >= 0 && swapIdx < state.honorRules.length) {
              const temp = state.honorRules[idx];
              state.honorRules[idx] = state.honorRules[swapIdx];
              state.honorRules[swapIdx] = temp;
              saveState();
              renderHonorRulesModal();
              renderTermGpaTab();
            }
          }
        });

        document.getElementById('restoreDefaultHonorsBtn').addEventListener('click', () => {
          state.honorRules = getDefaultHonorRules();
          saveState();
          renderHonorRulesModal();
          renderTermGpaTab();
          showToast('Restored default Dean’s Lister rules.', 'info');
        });

        // Tab 4: Jump to Term link
        document.getElementById('cgpaYearsContainer').addEventListener('click', e => {
          const jump = e.target.closest('[data-jump-term]')?.dataset.jumpTerm;
          if (jump) {
            const [yId, tId] = jump.split('|');
            state.selectedYearId = yId;
            state.selectedTermId = tId;
            saveState();
            renderGlobalSelectors();
            switchTab('termGpa');
          }
        });

        // Tab 5: Goal CGPA Calculator Listeners
        document.getElementById('goalCustomBaselineToggle').addEventListener('change', () => renderGoalTab(true));
        document.getElementById('goalCurrentUnitsInput').addEventListener('input', () => renderGoalTab(false));
        document.getElementById('goalCurrentCgpaInput').addEventListener('input', () => renderGoalTab(false));
        document.getElementById('goalRemainingUnitsInput').addEventListener('input', () => renderGoalTab(false));
        document.getElementById('goalTargetCgpaInput').addEventListener('input', e => {
          document.getElementById('goalTargetCgpaRange').value = e.target.value;
          renderGoalTab(false);
        });
        document.getElementById('goalTargetCgpaRange').addEventListener('input', e => {
          document.getElementById('goalTargetCgpaInput').value = Number(e.target.value).toFixed(2);
          renderGoalTab(false);
        });
        // Tab 6: Schedule Planner Listeners
        document.getElementById('plannerPlanSelect').addEventListener('change', e => {
          const term = ensureTermPlannerData(getActiveTerm());
          if (term) {
            term.selectedPlanId = e.target.value;
            saveState();
            renderPlannerTab();
          }
        });

        document.getElementById('plannerTargetTermSelect').addEventListener('change', e => {
          const [targetYearId, targetTermId] = e.target.value.split('|');
          const sourceYear = getActiveYear();
          const sourceTerm = ensureTermPlannerData(getActiveTerm());
          const plan = getActivePlan();

          const targetYear = state.years.find(y => y.id === targetYearId);
          const targetTerm = targetYear?.terms.find(t => t.id === targetTermId);

          if (!sourceTerm || !plan || !targetYear || !targetTerm) return;
          if (sourceYear?.id === targetYear.id && sourceTerm.id === targetTerm.id) return;

          // 1. Remove the active plan from its current term
          sourceTerm.plannedSchedules = sourceTerm.plannedSchedules.filter(p => p.id !== plan.id);
          if (sourceTerm.plannedSchedules.length > 0) {
            sourceTerm.selectedPlanId = sourceTerm.plannedSchedules[0].id;
          } else {
            delete sourceTerm.selectedPlanId;
          }

          // 2. Move the plan into the chosen target term and select it
          if (!Array.isArray(targetTerm.plannedSchedules)) {
            targetTerm.plannedSchedules = [];
          }
          if (
            targetTerm.plannedSchedules.length === 1 &&
            targetTerm.plannedSchedules[0].classes.length === 0 &&
            targetTerm.plannedSchedules[0].name === 'Plan A (Draft)'
          ) {
            targetTerm.plannedSchedules = [plan];
          } else {
            targetTerm.plannedSchedules.push(plan);
          }
          targetTerm.selectedPlanId = plan.id;

          // 3. Switch the active Year & Term view to the target term
          state.selectedYearId = targetYear.id;
          state.selectedTermId = targetTerm.id;

          saveState();
          renderGlobalSelectors();
          renderPlannerTab();
          showToast(`Moved "${plan.name}" to ${targetYear.name} — ${targetTerm.name}`, 'success');
        });
        
        document.getElementById('plannerNewPlanBtn').addEventListener('click', () => {
          const term = ensureTermPlannerData(getActiveTerm());
          document.getElementById('planNameModalMode').value = 'create';
          document.getElementById('planNameModalTitle').textContent = 'Create New Schedule Plan';
          document.getElementById('planNameInput').value = `Plan ${String.fromCharCode(65 + (term.plannedSchedules.length % 26))}`;
          openModal('planNameModal');
        });
        
        document.getElementById('plannerRenamePlanBtn').addEventListener('click', () => {
          const plan = getActivePlan();
          if (!plan) return;
          document.getElementById('planNameModalMode').value = 'rename';
          document.getElementById('planNameModalTitle').textContent = 'Rename Schedule Plan';
          document.getElementById('planNameInput').value = plan.name;
          openModal('planNameModal');
        });
        
        document.getElementById('planNameForm').addEventListener('submit', e => {
          e.preventDefault();
          const term = ensureTermPlannerData(getActiveTerm());
          const name = document.getElementById('planNameInput').value.trim();
          if (!term || !name) return;
        
          const mode = document.getElementById('planNameModalMode').value;
          if (mode === 'rename') {
            const plan = getActivePlan();
            if (plan) plan.name = name;
            showToast(`Renamed plan to "${name}"`, 'success');
          } else {
            const newPlan = { id: uid('plan'), name, classes: [] };
            term.plannedSchedules.push(newPlan);
            term.selectedPlanId = newPlan.id;
            showToast(`Created "${name}"`, 'success');
          }
        
          saveState();
          closeModal('planNameModal');
          renderPlannerTab();
        });
        
        document.getElementById('plannerDuplicatePlanBtn').addEventListener('click', () => {
          const term = ensureTermPlannerData(getActiveTerm());
          const plan = getActivePlan();
          if (!term || !plan) return;
        
          const copy = {
            id: uid('plan'),
            name: `${plan.name} (Copy)`,
            classes: plan.classes.map(c => ({
              ...c,
              id: uid('pcls'),
              days: [...c.days]
            }))
          };
          term.plannedSchedules.push(copy);
          term.selectedPlanId = copy.id;
          saveState();
          renderPlannerTab();
          showToast(`Duplicated "${plan.name}"`, 'success');
        });
        
        document.getElementById('plannerImportTermBtn').addEventListener('click', () => {
          const term = ensureTermPlannerData(getActiveTerm());
          if (!term) return;
        
          const importedPlan = {
            id: uid('plan'),
            name: `Imported Term Copy (${term.plannedSchedules.length + 1})`,
            classes: term.classes.map(c => ({
              id: uid('pcls'),
              code: c.code,
              section: c.section || '',
              name: c.name,
              days: [...c.days],
              startTime: c.startTime,
              endTime: c.endTime,
              room: c.room || '',
              professor: c.professor || '',
              color: c.color,
              icon: c.icon,
              units: c.units ?? 3,
              scale: c.scale ? { passingGrade: c.scale.passingGrade, cutoffs: { ...c.scale.cutoffs } } : null,
              assessments: Array.isArray(c.assessments) ? c.assessments.map(a => ({ ...a })) : []
            }))
          };
          term.plannedSchedules.push(importedPlan);
          term.selectedPlanId = importedPlan.id;
          saveState();
          renderPlannerTab();
          showToast(`Imported ${term.classes.length} class(es) into "${importedPlan.name}"`, 'success');
        });
        
        document.getElementById('plannerDeletePlanBtn').addEventListener('click', () => {
          const term = ensureTermPlannerData(getActiveTerm());
          const plan = getActivePlan();
          if (!term || !plan || term.plannedSchedules.length <= 1) return;
        
          term.plannedSchedules = term.plannedSchedules.filter(p => p.id !== plan.id);
          term.selectedPlanId = term.plannedSchedules[0].id;
          saveState();
          renderPlannerTab();
          showToast(`Deleted "${plan.name}"`, 'info');
        });
        
        document.getElementById('plannerAddClassBtn').addEventListener('click', () => {
          openClassModal(null, 'planner');
        });
        
        // Edit planned class from either quick pills or timetable block
        document.getElementById('tab-planner').addEventListener('click', e => {
          const pillTarget = e.target.closest('[data-edit-planned-class]');
          if (pillTarget) {
            openClassModal(pillTarget.dataset.editPlannedClass, 'planner');
            return;
          }
          const blockTarget = e.target.closest('#plannerViewport [data-edit-class]');
          if (blockTarget) {
            openClassModal(blockTarget.dataset.editClass, 'planner');
          }
        });
        
        // Open Implement Confirmation Modal
        document.getElementById('plannerImplementBtn').addEventListener('click', () => {
          const term = getActiveTerm();
          const plan = getActivePlan();
          if (!term || !plan) return;
        
          if (plan.classes.length === 0) {
            showToast('Add at least one class to this draft plan before implementing.', 'error');
            return;
          }
        
          const totalUnits = plan.classes.reduce((sum, c) => sum + (Math.max(0, Number(c.units) || 0)), 0);
          const conflicts = detectScheduleConflicts(plan.classes);
        
          document.getElementById('implementPlanSummaryBox').innerHTML = `
            <div><strong>Selected Draft Plan:</strong> ${escapeHtml(plan.name)}</div>
            <div><strong>Planned Classes:</strong> ${plan.classes.length} classes (${totalUnits.toFixed(1).replace(/\.0$/, '')} total units)</div>
            <div><strong>Target Official Term Schedule:</strong> ${escapeHtml(getActiveYear()?.name || '')} — ${escapeHtml(term.name)} (${term.classes.length} existing class(es))</div>
            ${conflicts.length > 0 ? `<div class="text-rose-600 font-bold pt-1">⚠️ Note: This draft contains ${conflicts.length} time overlap(s).</div>` : ''}
          `;
        
          openModal('implementPlanModal');
        });
        
        function executeImplementPlan(mode) {
        const term = getActiveTerm();
        const plan = getActivePlan();
        if (!term || !plan) return;
      
        const defaultTpl = state.templates[0] || getDefaultTemplates()[0];
        const clonedOfficialClasses = plan.classes.map(c => ({
          id: uid('cls'),
          code: c.code,
          section: c.section || '',
          name: c.name,
          days: [...c.days],
          startTime: c.startTime,
          endTime: c.endTime,
          room: c.room || '',
          professor: c.professor || '',
          color: c.color,
          icon: c.icon,
          units: Math.max(0, Number(c.units) || 0),
          scale: c.scale
            ? { passingGrade: c.scale.passingGrade, cutoffs: { ...c.scale.cutoffs } }
            : { passingGrade: defaultTpl.passingGrade, cutoffs: { ...defaultTpl.cutoffs } },
          assessments: Array.isArray(c.assessments) ? c.assessments.map(a => ({ ...a, id: uid('assess') })) : []
        }));
      
        if (mode === 'replace') {
          term.classes = clonedOfficialClasses;
        } else {
          term.classes = [...term.classes, ...clonedOfficialClasses];
        }
      
        saveState();
        closeModal('implementPlanModal');
        renderPlannerTab();
        showToast(
          `${mode === 'replace' ? 'Replaced' : 'Merged into'} ${term.name} schedule with "${plan.name}".`,
          'success',
          {
            label: 'View Schedule →',
            onClick: () => switchTab('schedule')
          }
        );
      }

        document.getElementById('confirmImplementReplaceBtn').addEventListener('click', () => {
          executeImplementPlan('replace');
        });

        document.getElementById('confirmImplementMergeBtn').addEventListener('click', () => {
          executeImplementPlan('merge');
        });
      }