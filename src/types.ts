/**
 * Types for School Student Grade Management System
 * ระบบบันทึกคะแนนและตัดเกรดนักเรียน
 */

export interface CourseInfo {
  courseName: string;      // ชื่อรายวิชา
  courseCode: string;      // รหัสวิชา
  gradeLevel: string;      // ระดับชั้น
  classroom: string;       // ห้องเรียน
  semester: string;        // ภาคเรียน
  academicYear: string;    // ปีการศึกษา
  teacherName: string;     // ชื่อครูผู้สอน
  schoolName: string;      // ชื่อโรงเรียน
}

export interface MaxScores {
  assignments: number[];   // คะแนนเต็ม คะแนนเก็บครั้งที่ 1 - 10
  midterm: number;         // คะแนนเต็ม สอบกลางภาค
  final: number;           // คะแนนเต็ม สอบปลายภาค
}

export interface Student {
  id: string;
  orderNo: number;         // ลำดับ
  classNo: number;         // เลขที่
  studentId: string;       // รหัสนักเรียน
  name: string;            // ชื่อ–นามสกุล
  assignments: (number | null)[]; // คะแนนเก็บครั้งที่ 1 - 10
  midterm: number | null;  // คะแนนสอบกลางภาค
  final: number | null;    // คะแนนสอบปลายภาค
  note?: string;           // หมายเหตุ
}

export type GradeValue = '4' | '3.5' | '3' | '2.5' | '2' | '1.5' | '1' | '0';

export interface GradeDistribution {
  grade: GradeValue;
  count: number;
  percentage: number;
  color: string;
}

export interface GradeSummaryStats {
  totalStudents: number;
  averageScore: number;
  maxScore: number;
  minScore: number;
  passedCount: number;
  failedCount: number;
  passPercentage: number;
  averageGpa: number;
  gradeCounts: Record<GradeValue, number>;
  gradePercentages: Record<GradeValue, number>;
}

export type SortField = 'classNo' | 'studentId' | 'name' | 'totalScore' | 'grade';
export type SortOrder = 'asc' | 'desc';

export interface FilterOptions {
  searchQuery: string;
  gradeFilter: 'all' | GradeValue;
  passFilter: 'all' | 'passed' | 'failed';
  minScore: number | '';
  maxScore: number | '';
}
