import { CourseInfo, GradeSummaryStats, GradeValue, MaxScores, Student } from '../types';

export const DEFAULT_COURSE_INFO: CourseInfo = {
  courseName: 'วิทยาการคำนวณและเทคโนโลยีสารสนเทศ',
  courseCode: 'ว30281',
  gradeLevel: 'มัธยมศึกษาปีที่ 5',
  classroom: 'ม.5/1',
  semester: '1',
  academicYear: '2569',
  teacherName: 'ครูสมศักดิ์ รักการสอน',
  schoolName: 'โรงเรียนสาธิตวิทยา',
};

export const DEFAULT_MAX_SCORES: MaxScores = {
  assignments: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5], // 10 ครั้ง x 5 คะแนน = 50 คะแนน
  midterm: 20,                                  // กลางภาค 20 คะแนน
  final: 30,                                    // ปลายภาค 30 คะแนน
};

// 10 Sample students as requested in requirement 13
export const DEFAULT_STUDENTS: Student[] = [
  {
    id: 'std-01',
    orderNo: 1,
    classNo: 1,
    studentId: '6601001',
    name: 'นักเรียน 01 (นายกิตติศักดิ์ เจริญสุข)',
    assignments: [5, 5, 4.5, 5, 5, 4, 5, 5, 4.5, 5], // 48
    midterm: 18.5,
    final: 28, // Total: 94.5 -> Grade 4
  },
  {
    id: 'std-02',
    orderNo: 2,
    classNo: 2,
    studentId: '6601002',
    name: 'นักเรียน 02 (นางสาวชลธิชา สุขสันต์)',
    assignments: [4.5, 4, 4, 4.5, 4, 5, 4, 4.5, 4, 4.5], // 43
    midterm: 15.5,
    final: 20, // Total: 78.5 -> Grade 3.5
  },
  {
    id: 'std-03',
    orderNo: 3,
    classNo: 3,
    studentId: '6601003',
    name: 'นักเรียน 03 (นายณัฐพงศ์ มีทรัพย์)',
    assignments: [4, 4, 3.5, 4, 4, 4, 3.5, 4, 4, 4], // 39
    midterm: 14,
    final: 19, // Total: 72 -> Grade 3
  },
  {
    id: 'std-04',
    orderNo: 4,
    classNo: 4,
    studentId: '6601004',
    name: 'นักเรียน 04 (นางสาวธนพร พรหมมณี)',
    assignments: [3.5, 4, 3.5, 3.5, 4, 3.5, 4, 3.5, 3.5, 4], // 37
    midterm: 13,
    final: 17, // Total: 67 -> Grade 2.5
  },
  {
    id: 'std-05',
    orderNo: 5,
    classNo: 5,
    studentId: '6601005',
    name: 'นักเรียน 05 (นายปัญญาวุธ มั่นคง)',
    assignments: [3.5, 3, 3.5, 3, 3.5, 3.5, 3, 3.5, 3, 3.5], // 33
    midterm: 12,
    final: 17, // Total: 62 -> Grade 2
  },
  {
    id: 'std-06',
    orderNo: 6,
    classNo: 6,
    studentId: '6601006',
    name: 'นักเรียน 06 (นางสาวพิมลพรรณ มณีรัตน์)',
    assignments: [3, 3, 2.5, 3, 3, 2.5, 3, 3, 2.5, 3.5], // 28.5
    midterm: 11,
    final: 15.5, // Total: 55 -> Grade 1.5
  },
  {
    id: 'std-07',
    orderNo: 7,
    classNo: 7,
    studentId: '6601007',
    name: 'นักเรียน 07 (นายภานุพงศ์ วงศ์สว่าง)',
    assignments: [2.5, 2.5, 2.5, 3, 2.5, 2.5, 2, 2.5, 2.5, 2.5], // 25
    midterm: 9,
    final: 13, // Total: 47 -> Grade 1
  },
  {
    id: 'std-08',
    orderNo: 8,
    classNo: 8,
    studentId: '6601008',
    name: 'นักเรียน 08 (นางสาวศิริพร บุญเหลือ)',
    assignments: [2, 2, 1.5, 2, 2, 1.5, 2, 2, 1.5, 2], // 17.5
    midterm: 8,
    final: 11.5, // Total: 37 -> Grade 0
  },
  {
    id: 'std-09',
    orderNo: 9,
    classNo: 9,
    studentId: '6601009',
    name: 'นักเรียน 09 (นายอานนท์ เพชรแท้)',
    assignments: [5, 4.5, 5, 5, 4.5, 5, 5, 5, 4.5, 5], // 48.5
    midterm: 17,
    final: 24.5, // Total: 90 -> Grade 4
  },
  {
    id: 'std-10',
    orderNo: 10,
    classNo: 10,
    studentId: '6601010',
    name: 'นักเรียน 10 (นางสาวอนัญญา แก้วมณี)',
    assignments: [4, 4, 4, 3.5, 4, 4, 4, 4.5, 4, 4], // 40
    midterm: 14,
    final: 21, // Total: 75 -> Grade 3.5
  },
];

/**
 * คำนวณคะแนนรวมของนักเรียน
 */
export function calculateTotalScore(student: Student): number {
  const assignmentSum = student.assignments.reduce<number>(
    (acc, val) => acc + (val !== null ? val : 0),
    0
  );
  const midtermScore = student.midterm !== null ? student.midterm : 0;
  const finalScore = student.final !== null ? student.final : 0;
  return Number((assignmentSum + midtermScore + finalScore).toFixed(2));
}

/**
 * คำนวณเกรดจากคะแนนรวมตามเกณฑ์:
 * 0–44   -> 0
 * 45–49  -> 1
 * 50–59  -> 1.5
 * 60–64  -> 2
 * 65–69  -> 2.5
 * 70–74  -> 3
 * 75–79  -> 3.5
 * 80–100 -> 4
 */
export function getGradeFromScore(score: number): GradeValue {
  if (score >= 80) return '4';
  if (score >= 75) return '3.5';
  if (score >= 70) return '3';
  if (score >= 65) return '2.5';
  if (score >= 60) return '2';
  if (score >= 50) return '1.5';
  if (score >= 45) return '1';
  return '0';
}

export function getGpaValue(grade: GradeValue): number {
  switch (grade) {
    case '4': return 4.0;
    case '3.5': return 3.5;
    case '3': return 3.0;
    case '2.5': return 2.5;
    case '2': return 2.0;
    case '1.5': return 1.5;
    case '1': return 1.0;
    case '0': return 0.0;
  }
}

export function isPassed(grade: GradeValue): boolean {
  return grade !== '0';
}

export function isScoreIncomplete(student: Student): boolean {
  return (
    student.assignments.some((score) => score === null) ||
    student.midterm === null ||
    student.final === null
  );
}

export function calculateMaxPossibleScore(maxScores: MaxScores): number {
  const assignmentSum = maxScores.assignments.reduce((a, b) => a + b, 0);
  return assignmentSum + maxScores.midterm + maxScores.final;
}

export const GRADE_COLORS: Record<GradeValue, string> = {
  '4': '#10b981',    // Green
  '3.5': '#3b82f6',  // Blue
  '3': '#06b6d4',    // Cyan
  '2.5': '#8b5cf6',  // Purple
  '2': '#f59e0b',    // Amber
  '1.5': '#f97316',  // Orange
  '1': '#ec4899',    // Pink
  '0': '#ef4444',    // Red
};

export const GRADE_ORDER: GradeValue[] = ['0', '1', '1.5', '2', '2.5', '3', '3.5', '4'];

export function calculateSummaryStats(
  students: Student[],
  maxScores: MaxScores
): GradeSummaryStats {
  const totalStudents = students.length;

  if (totalStudents === 0) {
    return {
      totalStudents: 0,
      averageScore: 0,
      maxScore: 0,
      minScore: 0,
      passedCount: 0,
      failedCount: 0,
      passPercentage: 0,
      averageGpa: 0,
      gradeCounts: { '0': 0, '1': 0, '1.5': 0, '2': 0, '2.5': 0, '3': 0, '3.5': 0, '4': 0 },
      gradePercentages: { '0': 0, '1': 0, '1.5': 0, '2': 0, '2.5': 0, '3': 0, '3.5': 0, '4': 0 },
    };
  }

  const scores = students.map((s) => calculateTotalScore(s));
  const grades = scores.map((sc) => getGradeFromScore(sc));

  const totalScoreSum = scores.reduce((a, b) => a + b, 0);
  const averageScore = Number((totalScoreSum / totalStudents).toFixed(2));
  const maxScore = Math.max(...scores);
  const minScore = Math.min(...scores);

  const gradeCounts: Record<GradeValue, number> = {
    '0': 0,
    '1': 0,
    '1.5': 0,
    '2': 0,
    '2.5': 0,
    '3': 0,
    '3.5': 0,
    '4': 0,
  };

  grades.forEach((g) => {
    gradeCounts[g] = (gradeCounts[g] || 0) + 1;
  });

  const passedCount = totalStudents - gradeCounts['0'];
  const failedCount = gradeCounts['0'];
  const passPercentage = Number(((passedCount / totalStudents) * 100).toFixed(1));

  const totalGpaPoints = grades.reduce((sum, g) => sum + getGpaValue(g), 0);
  const averageGpa = Number((totalGpaPoints / totalStudents).toFixed(2));

  const gradePercentages: Record<GradeValue, number> = {
    '0': 0,
    '1': 0,
    '1.5': 0,
    '2': 0,
    '2.5': 0,
    '3': 0,
    '3.5': 0,
    '4': 0,
  };

  GRADE_ORDER.forEach((g) => {
    gradePercentages[g] = Number(((gradeCounts[g] / totalStudents) * 100).toFixed(1));
  });

  return {
    totalStudents,
    averageScore,
    maxScore,
    minScore,
    passedCount,
    failedCount,
    passPercentage,
    averageGpa,
    gradeCounts,
    gradePercentages,
  };
}

/**
 * ส่งออกข้อมูลเป็นไฟล์ CSV (UTF-8 BOM เพื่อเปิดใน Excel ภาษาไทยไม่เป็นต่างดาว)
 */
export function exportToCSV(students: Student[], courseInfo: CourseInfo, filename: string = 'grade_report.csv') {
  const headers = [
    'ลำดับ',
    'เลขที่',
    'รหัสนักเรียน',
    'ชื่อ-นามสกุล',
    'เก็บ 1', 'เก็บ 2', 'เก็บ 3', 'เก็บ 4', 'เก็บ 5',
    'เก็บ 6', 'เก็บ 7', 'เก็บ 8', 'เก็บ 9', 'เก็บ 10',
    'สอบกลางภาค',
    'สอบปลายภาค',
    'คะแนนรวม',
    'เกรด',
    'สถานะ'
  ];

  const rows = students.map((s, index) => {
    const total = calculateTotalScore(s);
    const grade = getGradeFromScore(total);
    const status = isPassed(grade) ? 'ผ่าน' : 'ไม่ผ่าน';

    return [
      index + 1,
      s.classNo,
      `"${s.studentId}"`,
      `"${s.name}"`,
      ...s.assignments.map(a => a !== null ? a : ''),
      s.midterm !== null ? s.midterm : '',
      s.final !== null ? s.final : '',
      total,
      grade,
      status
    ];
  });

  const metadataRows = [
    [`รายวิชา: ${courseInfo.courseName}`, `รหัสวิชา: ${courseInfo.courseCode}`, `ระดับชั้น: ${courseInfo.gradeLevel}`, `ห้อง: ${courseInfo.classroom}`],
    [`ภาคเรียน: ${courseInfo.semester}`, `ปีการศึกษา: ${courseInfo.academicYear}`, `ครูผู้สอน: ${courseInfo.teacherName}`],
    []
  ];

  const csvContent = '\uFEFF' + [
    ...metadataRows.map(r => r.join(',')),
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * อ่านและ นำเข้าข้อมูล CSV
 */
export function parseCSVInput(text: string): Partial<Student>[] {
  const lines = text.split(/\r\n|\n/).map(line => line.trim()).filter(line => line.length > 0);
  const students: Partial<Student>[] = [];

  let startRow = 0;
  // หาบรรทัด header
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('เลขที่') || lines[i].includes('ชื่อ') || lines[i].includes('รหัส')) {
      startRow = i + 1;
      break;
    }
  }

  for (let i = startRow; i < lines.length; i++) {
    const parts = lines[i].split(',').map(p => p.replace(/^"|"$/g, '').trim());
    if (parts.length < 3) continue;

    const classNo = parseInt(parts[1] || parts[0], 10) || (i - startRow + 1);
    const studentId = parts[2] || parts[1] || `STD${classNo.toString().padStart(3, '0')}`;
    const name = parts[3] || parts[2] || `นักเรียน ${classNo}`;

    const assignments: (number | null)[] = [];
    for (let a = 0; a < 10; a++) {
      const idx = 4 + a;
      const val = parts[idx] ? parseFloat(parts[idx]) : null;
      assignments.push(isNaN(val!) ? null : val);
    }

    const midtermVal = parts[14] ? parseFloat(parts[14]) : null;
    const finalVal = parts[15] ? parseFloat(parts[15]) : null;

    students.push({
      classNo,
      studentId,
      name,
      assignments,
      midterm: isNaN(midtermVal!) ? null : midtermVal,
      final: isNaN(finalVal!) ? null : finalVal,
    });
  }

  return students;
}
