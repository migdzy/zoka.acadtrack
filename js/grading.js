/* --------------------------------------------------------------------- */
/* GRADE & GPA COMPUTATION FUNCTIONS                                     */
/* --------------------------------------------------------------------- */
'use strict';
function resolveAssessmentName(rawName, existingAssessments = []) {
const trimmed = String(rawName || '').trim();
if (!trimmed.includes('#')) return trimmed;

const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patternStr = '^' + escaped.replace(/#+/, '(\\d+)') + '$';
const regex = new RegExp(patternStr, 'i');

let maxNum = 0;
existingAssessments.forEach(a => {
    const match = String(a.name || '').trim().match(regex);
    if (match) {
    const num = parseInt(match[1], 10);
    if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
    }
    }
});

return trimmed.replace(/#+/, String(maxNum + 1));
}

function computeClassGradeInfo(cls) {
const assessments = Array.isArray(cls.assessments) ? cls.assessments : [];
let totalWeight = 0;
let currentPercentage = 0;

assessments.forEach(a => {
    const w = Number(a.weight) || 0;
    const s = Number(a.score) || 0;
    totalWeight += w;
    currentPercentage += (s * w) / 100;
});

const scale = cls.scale || {
    passingGrade: 60,
    cutoffs: { '4.0': 95, '3.5': 89, '3.0': 83, '2.5': 77, '2.0': 71, '1.5': 65, '1.0': 60 }
};

let gpa = 0.0;
if (assessments.length > 0 && currentPercentage >= Number(scale.passingGrade)) {
    for (const tier of GPA_TIERS) {
    const minPct = Number(scale.cutoffs[String(tier.toFixed(1))]);
    if (!Number.isNaN(minPct) && currentPercentage >= minPct) {
        gpa = tier;
        break;
    }
    }
    // If grade >= passingGrade but cutoffs were misconfigured higher, guarantee at least 1.0
    if (gpa === 0.0) gpa = 1.0;
}

return {
    totalWeight,
    currentPercentage,
    gpa,
    hasAssessments: assessments.length > 0
};
}

function computeTermGpaInfo(term) {
const classes = term && Array.isArray(term.classes) ? term.classes : [];
let totalUnits = 0;
let totalQualityPoints = 0;
let lowestCourseGpa = null;

const rows = classes.map(cls => {
    const units = Math.max(0, Number(cls.units) || 0);
    const gradeInfo = computeClassGradeInfo(cls);
    const isGraded = gradeInfo.hasAssessments && units > 0;
    const qp = isGraded ? gradeInfo.gpa * units : 0;

    if (isGraded) {
    totalUnits += units;
    totalQualityPoints += qp;
    if (lowestCourseGpa === null || gradeInfo.gpa < lowestCourseGpa) {
        lowestCourseGpa = gradeInfo.gpa;
    }
    }
    return {
    cls,
    units,
    isGraded,
    ...gradeInfo,
    qualityPoints: qp
    };
});

const termGpa = totalUnits > 0 ? totalQualityPoints / totalUnits : 0;
return {
    rows,
    totalUnits,
    totalQualityPoints,
    termGpa,
    lowestCourseGpa
};
}

function evaluateHonorRule(rule, termInfo) {
if (termInfo.totalUnits <= 0 || termInfo.rows.length === 0) {
    return { passed: false, reason: 'No credited courses in this term.' };
}
const gpa = Number(termInfo.termGpa.toFixed(6));
const minVal = Number(rule.minVal);
const maxVal = Number(rule.maxVal);
const minCourseReq = Number(rule.minCourseGpa);

if (rule.minOp === '>' && !(gpa > minVal)) {
    return { passed: false, reason: `Requires Term GPA > ${minVal.toFixed(2)} (current: ${gpa.toFixed(3)})` };
}
if (rule.minOp === '>=' && !(gpa >= minVal)) {
    return { passed: false, reason: `Requires Term GPA ≥ ${minVal.toFixed(2)} (current: ${gpa.toFixed(3)})` };
}
if (rule.maxOp === '<=' && !(gpa <= maxVal)) {
    return { passed: false, reason: `Requires Term GPA ≤ ${maxVal.toFixed(2)} (current: ${gpa.toFixed(3)})` };
}
if (rule.maxOp === '<' && !(gpa < maxVal)) {
    return { passed: false, reason: `Requires Term GPA < ${maxVal.toFixed(2)} (current: ${gpa.toFixed(3)})` };
}
if (termInfo.lowestCourseGpa !== null && termInfo.lowestCourseGpa < minCourseReq) {
    return {
    passed: false,
    reason: `Requires no individual course GPA < ${minCourseReq.toFixed(1)} (lowest: ${termInfo.lowestCourseGpa.toFixed(1)})`
    };
}
return { passed: true, reason: 'All criteria satisfied!' };
}

function computeCumulativeStats() {
let grandUnits = 0;
let grandQualityPoints = 0;
let recordedTermsCount = 0;

const yearSummaries = state.years.map(yr => {
    let yearUnits = 0;
    let yearQp = 0;

    const termSummaries = yr.terms.map(tm => {
    const info = computeTermGpaInfo(tm);
    if (info.totalUnits > 0) {
        yearUnits += info.totalUnits;
        yearQp += info.totalQualityPoints;
        grandUnits += info.totalUnits;
        grandQualityPoints += info.totalQualityPoints;
        recordedTermsCount += 1;
    }
    return {
        term: tm,
        ...info
    };
    });

    return {
    year: yr,
    termSummaries,
    yearUnits,
    yearQualityPoints: yearQp,
    yearGpa: yearUnits > 0 ? yearQp / yearUnits : 0
    };
});

return {
    yearSummaries,
    grandUnits,
    grandQualityPoints,
    cgpa: grandUnits > 0 ? grandQualityPoints / grandUnits : 0,
    recordedTermsCount
};
}