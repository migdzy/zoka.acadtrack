/* --------------------------------------------------------------------- */
/* DEFAULT DATA & GRADING ENGINE                                         */
/* --------------------------------------------------------------------- */
'use strict';
function getDefaultAssessmentTemplates() {
return [
    { id: 'atpl_quiz', name: 'QUIZ #', weight: 15 },
    { id: 'atpl_midterm', name: 'Midterm Exam', weight: 30 },
    { id: 'atpl_final', name: 'Final Exam', weight: 35 },
    { id: 'atpl_project', name: 'Project #', weight: 25 }
];
}

function getDefaultTemplates() {
return [
    {
    id: 'tpl_std_60',
    name: 'Standard University Curve (60% Passing)',
    passingGrade: 60,
    cutoffs: { '4.0': 95, '3.5': 89, '3.0': 83, '2.5': 77, '2.0': 71, '1.5': 65, '1.0': 60 }
    },
    {
    id: 'tpl_eng_60',
    name: 'Engineering & STEM Lenient Curve (60% Passing)',
    passingGrade: 60,
    cutoffs: { '4.0': 92, '3.5': 85, '3.0': 78, '2.5': 72, '2.0': 67, '1.5': 63, '1.0': 60 }
    },
    {
    id: 'tpl_strict_70',
    name: 'Honors / Major Strict Curve (70% Passing)',
    passingGrade: 70,
    cutoffs: { '4.0': 96, '3.5': 91, '3.0': 86, '2.5': 81, '2.0': 76, '1.5': 73, '1.0': 70 }
    }
];
}

function getDefaultHonorRules() {
return [
    {
    id: 'hr_first_deans',
    name: "First Honors Dean's Lister",
    color: 'amber',
    minOp: '>',
    minVal: 3.4,
    maxOp: 'none',
    maxVal: 4.0,
    minCourseGpa: 2.0
    },
    {
    id: 'hr_second_deans',
    name: "Second Honors Dean's Lister",
    color: 'indigo',
    minOp: '>',
    minVal: 3.0,
    maxOp: '<=',
    maxVal: 3.4,
    minCourseGpa: 2.0
    }
];
}

function getDefaultCalendarSettings() {
return {
    view: 'weekly',
    selectedDay: 'Mon',
    monthCursor: new Date().toISOString().slice(0, 7), // YYYY-MM
    showWeekends: false,
    visibleFields: {
    icon: true,
    code: true,
    section: true,
    name: true,
    time: true,
    room: true,
    professor: false
    },
    bgMode: 'solid',
    bgSolid: '#ffffff',
    bgGradStart: '#eef2ff',
    bgGradEnd: '#e0e7ff',
    bgImage: '',
    bgOverlay: 25,
    fontFamily: "'Inter', sans-serif",
    widthPercent: 100,
    rowHeight: 50
};
}

function createSeedState() {
const templates = getDefaultTemplates();
const stdScale = {
    passingGrade: 60,
    cutoffs: { ...templates[0].cutoffs }
};
const stemScale = {
    passingGrade: 60,
    cutoffs: { ...templates[1].cutoffs }
};

return {
    selectedYearId: 'ay_2026_2027',
    selectedTermId: 'term_26_1',
    years: [
    {
        id: 'ay_2025_2026',
        name: '2025-2026',
        terms: [
        {
            id: 'term_25_1',
            name: 'Term 1',
            classes: [
            {
                id: 'cls_25_1',
                code: 'CS 101',
                name: 'Introduction to Computing',
                days: ['Mon', 'Wed'],
                startTime: '09:00',
                endTime: '10:30',
                room: 'Tech Hub 201',
                professor: 'Prof. A. Santos',
                color: '#4f46e5',
                icon: 'code',
                units: 3,
                scale: JSON.parse(JSON.stringify(stdScale)),
                assessments: [
                { id: 'a1', name: 'Midterm Exam', weight: 40, score: 93 },
                { id: 'a2', name: 'Programming Labs', weight: 30, score: 97 },
                { id: 'a3', name: 'Final Project', weight: 30, score: 95 }
                ]
            },
            {
                id: 'cls_25_2',
                code: 'MATH 111',
                name: 'Calculus I',
                days: ['Tue', 'Thu'],
                startTime: '10:00',
                endTime: '11:30',
                room: 'Euler Hall 105',
                professor: 'Dr. R. Mendoza',
                color: '#0284c7',
                icon: 'calc',
                units: 4,
                scale: JSON.parse(JSON.stringify(stemScale)),
                assessments: [
                { id: 'a4', name: 'Quizzes', weight: 30, score: 86 },
                { id: 'a5', name: 'Midterm', weight: 35, score: 88 },
                { id: 'a6', name: 'Final Exam', weight: 35, score: 85 }
                ]
            },
            {
                id: 'cls_25_3',
                code: 'ENGL 102',
                name: 'Academic Writing & Rhetoric',
                days: ['Fri'],
                startTime: '13:00',
                endTime: '15:00',
                room: 'Humanities 304',
                professor: 'Prof. C. Cruz',
                color: '#059669',
                icon: 'pen',
                units: 3,
                scale: JSON.parse(JSON.stringify(stdScale)),
                assessments: [
                { id: 'a7', name: 'Research Paper', weight: 60, score: 91 },
                { id: 'a8', name: 'Oral Defense', weight: 40, score: 92 }
                ]
            }
            ]
        },
        {
            id: 'term_25_2',
            name: 'Term 2',
            classes: [
            {
                id: 'cls_25_4',
                code: 'CS 102',
                name: 'Object-Oriented Programming',
                days: ['Mon', 'Wed'],
                startTime: '10:30',
                endTime: '12:00',
                room: 'Lab 4B',
                professor: 'Prof. A. Santos',
                color: '#7c3aed',
                icon: 'cpu',
                units: 3,
                scale: JSON.parse(JSON.stringify(stdScale)),
                assessments: [
                { id: 'a9', name: 'Lab Exercises', weight: 50, score: 90 },
                { id: 'a10', name: 'Capstone App', weight: 50, score: 88 }
                ]
            },
            {
                id: 'cls_25_5',
                code: 'PHYS 121',
                name: 'University Physics I',
                days: ['Tue', 'Thu'],
                startTime: '13:30',
                endTime: '15:00',
                room: 'Newton Lab 12',
                professor: 'Dr. L. Reyes',
                color: '#d97706',
                icon: 'atom',
                units: 4,
                scale: JSON.parse(JSON.stringify(stemScale)),
                assessments: [
                { id: 'a11', name: 'Lab Reports', weight: 30, score: 84 },
                { id: 'a12', name: 'Exams', weight: 70, score: 79 }
                ]
            }
            ]
        }
        ]
    },
    {
        id: 'ay_2026_2027',
        name: '2026-2027',
        terms: [
        {
            id: 'term_26_1',
            name: 'Term 1',
            classes: [
            {
                id: 'cls_26_1',
                code: 'CS 201',
                name: 'Data Structures & Algorithms',
                days: ['Mon', 'Wed', 'Fri'],
                startTime: '08:30',
                endTime: '09:45',
                room: 'Turing Bldg 401',
                professor: 'Dr. M. Velasco',
                color: '#4f46e5',
                icon: 'code',
                units: 3,
                scale: JSON.parse(JSON.stringify(stdScale)),
                assessments: [
                { id: 'b1', name: 'Algorithm Problem Sets', weight: 30, score: 96 },
                { id: 'b2', name: 'Midterm Exam', weight: 35, score: 94 },
                { id: 'b3', name: 'Final Coding Exam', weight: 35, score: 95.5 }
                ]
            },
            {
                id: 'cls_26_2',
                code: 'STAT 210',
                name: 'Probability & Statistics',
                days: ['Tue', 'Thu'],
                startTime: '09:30',
                endTime: '11:00',
                room: 'Math Center 202',
                professor: 'Prof. K. Lim',
                color: '#0284c7',
                icon: 'chart',
                units: 3,
                scale: JSON.parse(JSON.stringify(stemScale)),
                assessments: [
                { id: 'b4', name: 'Quizzes & Homework', weight: 25, score: 88 },
                { id: 'b5', name: 'Midterm Exam', weight: 35, score: 84 },
                { id: 'b6', name: 'Data Analysis Project', weight: 40, score: 90 }
                ]
            },
            {
                id: 'cls_26_3',
                code: 'BIO 105',
                name: 'Molecular & Cell Biology',
                days: ['Mon', 'Wed'],
                startTime: '13:00',
                endTime: '14:30',
                room: 'BioScience 110',
                professor: 'Dr. S. Tan',
                color: '#059669',
                icon: 'microscope',
                units: 4,
                scale: JSON.parse(JSON.stringify(stdScale)),
                assessments: [
                { id: 'b7', name: 'Lab Practicum', weight: 40, score: 91 },
                { id: 'b8', name: 'Lecture Exams', weight: 60, score: 87 }
                ]
            },
            {
                id: 'cls_26_4',
                code: 'ECON 101',
                name: 'Principles of Macroeconomics',
                days: ['Tue', 'Thu'],
                startTime: '15:00',
                endTime: '16:30',
                room: 'Business Hall 308',
                professor: 'Prof. J. Navarro',
                color: '#e11d48',
                icon: 'briefcase',
                units: 3,
                scale: JSON.parse(JSON.stringify(stdScale)),
                assessments: [
                { id: 'b9', name: 'Policy Briefs', weight: 40, score: 89 },
                { id: 'b10', name: 'Final Exam', weight: 60, score: 85 }
                ]
            }
            ]
        },
        {
            id: 'term_26_2',
            name: 'Term 2',
            classes: []
        }
        ]
    }
    ],
    templates,
    assessmentTemplates: getDefaultAssessmentTemplates(),
    honorRules: getDefaultHonorRules(),
    calendarSettings: getDefaultCalendarSettings()
};
}