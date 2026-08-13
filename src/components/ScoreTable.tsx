import React, { useState, useMemo } from 'react';
import {
  FilterOptions,
  GradeValue,
  MaxScores,
  SortField,
  SortOrder,
  Student,
} from '../types';
import {
  calculateTotalScore,
  exportToCSV,
  getGradeFromScore,
  GRADE_COLORS,
  isPassed,
  isScoreIncomplete,
  parseCSVInput,
} from '../utils/gradeUtils';
import {
  Search,
  Plus,
  Trash2,
  RotateCcw,
  Download,
  Upload,
  ArrowUpDown,
  AlertCircle,
  FileSpreadsheet,
  Edit2,
  RefreshCw,
  Save,
  CheckCircle2,
  X,
  Sparkles,
} from 'lucide-react';

interface ScoreTableProps {
  students: Student[];
  maxScores: MaxScores;
  onUpdateStudent: (updatedStudent: Student) => void;
  onAddStudentClick: () => void;
  onEditStudentClick: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onClearAllStudents: () => void;
  onResetAllScores: () => void;
  onBatchImportStudents: (newStudents: Student[]) => void;
  onSaveData: () => void;
  showToast: (type: 'error' | 'warning' | 'success' | 'info', title: string, message: string) => void;
}

export const ScoreTable: React.FC<ScoreTableProps> = ({
  students,
  maxScores,
  onUpdateStudent,
  onAddStudentClick,
  onEditStudentClick,
  onDeleteStudent,
  onClearAllStudents,
  onResetAllScores,
  onBatchImportStudents,
  onSaveData,
  showToast,
}) => {
  // Filtering & Search state
  const [filters, setFilters] = useState<FilterOptions>({
    searchQuery: '',
    gradeFilter: 'all',
    passFilter: 'all',
    minScore: '',
    maxScore: '',
  });

  // Sorting state
  const [sortField, setSortField] = useState<SortField>('classNo');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Modal confirmation states
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Cell score change handler with real-time validation
  const handleCellScoreChange = (
    student: Student,
    type: 'assignment' | 'midterm' | 'final',
    assignmentIndex: number | null,
    valStr: string
  ) => {
    let numVal: number | null = null;

    if (valStr.trim() !== '') {
      numVal = parseFloat(valStr);
      if (isNaN(numVal)) return;

      // Rule 12: Check negative
      if (numVal < 0) {
        showToast('error', 'ไม่สามารถกรอกคะแนนติดลบได้', 'กรุณาระบุคะแนนที่เป็นศูนย์หรือมากกว่า');
        return;
      }

      // Rule 12: Check max score overflow
      let maxAllowed = 0;
      if (type === 'assignment' && assignmentIndex !== null) {
        maxAllowed = maxScores.assignments[assignmentIndex] || 5;
      } else if (type === 'midterm') {
        maxAllowed = maxScores.midterm;
      } else if (type === 'final') {
        maxAllowed = maxScores.final;
      }

      if (numVal > maxAllowed) {
        showToast('warning', 'คะแนนเกินคะแนนเต็ม กรุณาตรวจสอบข้อมูลอีกครั้ง', `คะแนนเต็มช่องนี้คือ ${maxAllowed} คะแนน`);
        return;
      }
    }

    // Build updated student object
    const updatedStudent: Student = { ...student };

    if (type === 'assignment' && assignmentIndex !== null) {
      const newAssignments = [...student.assignments];
      newAssignments[assignmentIndex] = numVal;
      updatedStudent.assignments = newAssignments;
    } else if (type === 'midterm') {
      updatedStudent.midterm = numVal;
    } else if (type === 'final') {
      updatedStudent.final = numVal;
    }

    onUpdateStudent(updatedStudent);
  };

  // CSV Import handler
  const handleCSVFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = parseCSVInput(text);
        if (parsed.length === 0) {
          showToast('error', 'รูปแบบ CSV ไม่ถูกต้อง', 'ไม่พบข้อมูลนักเรียนที่สามารถอ่านได้ในไฟล์ CSV');
          return;
        }

        const newStudentObjs: Student[] = parsed.map((p, idx) => ({
          id: `std-imp-${Date.now()}-${idx}`,
          orderNo: p.classNo || idx + 1,
          classNo: p.classNo || idx + 1,
          studentId: p.studentId || `6601${(idx + 1).toString().padStart(3, '0')}`,
          name: p.name || `นักเรียน ${idx + 1}`,
          assignments: p.assignments && p.assignments.length === 10 ? p.assignments : Array(10).fill(null),
          midterm: p.midterm !== undefined ? p.midterm : null,
          final: p.final !== undefined ? p.final : null,
        }));

        onBatchImportStudents(newStudentObjs);
        showToast('success', 'นำเข้าข้อมูลสำเร็จ', `นำเข้านักเรียนเรียบร้อยแล้วจำนวน ${newStudentObjs.length} คน`);
      } catch (err) {
        showToast('error', 'การนำเข้าล้มเหลว', 'เกิดข้อผิดพลาดระหว่างอ่านไฟล์ CSV');
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = ''; // Reset file input
  };

  // Sorting logic
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filtered and Sorted Students
  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        // Search Filter
        const query = filters.searchQuery.toLowerCase().trim();
        if (query) {
          const matchName = s.name.toLowerCase().includes(query);
          const matchId = s.studentId.toLowerCase().includes(query);
          const matchClassNo = s.classNo.toString() === query;
          if (!matchName && !matchId && !matchClassNo) return false;
        }

        const totalScore = calculateTotalScore(s);
        const grade = getGradeFromScore(totalScore);

        // Grade Filter
        if (filters.gradeFilter !== 'all' && grade !== filters.gradeFilter) {
          return false;
        }

        // Pass/Fail Filter
        if (filters.passFilter === 'passed' && !isPassed(grade)) return false;
        if (filters.passFilter === 'failed' && isPassed(grade)) return false;

        // Min & Max Score Filter
        if (filters.minScore !== '' && totalScore < Number(filters.minScore)) return false;
        if (filters.maxScore !== '' && totalScore > Number(filters.maxScore)) return false;

        return true;
      })
      .sort((a, b) => {
        const totalA = calculateTotalScore(a);
        const totalB = calculateTotalScore(b);
        const gradeA = getGradeFromScore(totalA);
        const gradeB = getGradeFromScore(totalB);

        let comparison = 0;
        if (sortField === 'classNo') {
          comparison = a.classNo - b.classNo;
        } else if (sortField === 'studentId') {
          comparison = a.studentId.localeCompare(b.studentId);
        } else if (sortField === 'name') {
          comparison = a.name.localeCompare(b.name, 'th');
        } else if (sortField === 'totalScore') {
          comparison = totalA - totalB;
        } else if (sortField === 'grade') {
          comparison = parseFloat(gradeA) - parseFloat(gradeB);
        }

        return sortOrder === 'asc' ? comparison : -comparison;
      });
  }, [students, filters, sortField, sortOrder]);

  const clearAllFilters = () => {
    setFilters({
      searchQuery: '',
      gradeFilter: 'all',
      passFilter: 'all',
      minScore: '',
      maxScore: '',
    });
    showToast('info', 'แสดงนักเรียนทั้งหมด', 'ล้างตัวกรองและแสดงรายชื่อนักเรียนทั้งหมดแล้ว');
  };

  return (
    <div className="space-y-4">
      {/* 1. TOP TOOLBAR & CONTROLS */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4 text-slate-800">
        {/* Row 1: Main Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onAddStudentClick}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> + เพิ่มนักเรียน
            </button>

            <button
              onClick={onSaveData}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg shadow-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" /> บันทึกข้อมูล
            </button>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-lg border border-slate-300 transition cursor-pointer">
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>นำเข้า CSV</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVFileUpload}
                className="hidden"
              />
            </label>

            <button
              onClick={() => {
                exportToCSV(filteredStudents, {
                  courseName: 'รายวิชา',
                  courseCode: '',
                  gradeLevel: '',
                  classroom: '',
                  semester: '',
                  academicYear: '',
                  teacherName: '',
                  schoolName: '',
                }, 'student_scores.csv');
                showToast('success', 'ส่งออกไฟล์สำเร็จ', 'ดาวน์โหลดไฟล์ CSV เรียบร้อยแล้ว');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-lg border border-slate-300 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-teal-600" /> ส่งออก CSV
            </button>

            <button
              onClick={() => {
                exportToCSV(filteredStudents, {
                  courseName: 'รายวิชา',
                  courseCode: '',
                  gradeLevel: '',
                  classroom: '',
                  semester: '',
                  academicYear: '',
                  teacherName: '',
                  schoolName: '',
                }, 'student_scores_excel.csv');
                showToast('success', 'ส่งออก Excel สำเร็จ', 'ดาวน์โหลดตารางคะแนนสำหรับ Excel เรียบร้อยแล้ว');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-lg border border-slate-300 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> ส่งออก Excel
            </button>
          </div>

          {/* Danger Reset/Clear Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-amber-50 text-amber-700 border border-slate-300 hover:border-amber-300 font-medium text-xs rounded-lg transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> รีเซ็ตคะแนน
            </button>

            <button
              onClick={() => setShowClearConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-slate-300 hover:border-rose-300 font-medium text-xs rounded-lg transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> ล้างข้อมูล
            </button>
          </div>
        </div>

        {/* Row 2: Search and Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-100 text-xs">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              placeholder="ค้นหาชื่อ, เลขที่, รหัส..."
              className="w-full bg-white border border-slate-300 rounded-md pl-9 pr-3 py-1.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 text-xs"
            />
          </div>

          {/* Grade Filter */}
          <div>
            <select
              value={filters.gradeFilter}
              onChange={(e) => setFilters({ ...filters, gradeFilter: e.target.value as any })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 text-xs"
            >
              <option value="all">กรองตามเกรด: ทั้งหมด</option>
              <option value="4">เกรด 4</option>
              <option value="3.5">เกรด 3.5</option>
              <option value="3">เกรด 3</option>
              <option value="2.5">เกรด 2.5</option>
              <option value="2">เกรด 2</option>
              <option value="1.5">เกรด 1.5</option>
              <option value="1">เกรด 1</option>
              <option value="0">เกรด 0</option>
            </select>
          </div>

          {/* Pass / Fail Filter */}
          <div>
            <select
              value={filters.passFilter}
              onChange={(e) => setFilters({ ...filters, passFilter: e.target.value as any })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 text-xs"
            >
              <option value="all">สถานะ: ทั้งหมด</option>
              <option value="passed">ผ่านเกณฑ์</option>
              <option value="failed">ไม่ผ่านเกณฑ์</option>
            </select>
          </div>

          {/* Score Range Filter */}
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              placeholder="คะแนนต่ำสุด"
              value={filters.minScore}
              onChange={(e) => setFilters({ ...filters, minScore: e.target.value !== '' ? Number(e.target.value) : '' })}
              className="w-1/2 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 text-xs"
            />
            <span className="text-slate-400">-</span>
            <input
              type="number"
              placeholder="สูงสุด"
              value={filters.maxScore}
              onChange={(e) => setFilters({ ...filters, maxScore: e.target.value !== '' ? Number(e.target.value) : '' })}
              className="w-1/2 bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-blue-500 text-xs"
            />
          </div>

          {/* Reset All Filters Button (แสดงนักเรียนทั้งหมด) */}
          <button
            onClick={clearAllFilters}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium rounded-md transition cursor-pointer text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" /> แสดงนักเรียนทั้งหมด
          </button>
        </div>
      </div>

      {/* 2. SCORE TABLE MATRIX */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 uppercase tracking-wider">
                <th className="p-3 text-center w-12 sticky left-0 bg-slate-50 z-20">ลำดับ</th>
                <th
                  onClick={() => handleSort('classNo')}
                  className="p-3 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>เลขที่</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('studentId')}
                  className="p-3 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>รหัส</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('name')}
                  className="p-3 cursor-pointer hover:bg-slate-100 transition min-w-[180px] sticky left-12 bg-slate-50 z-20 border-r border-slate-200/80"
                >
                  <div className="flex items-center gap-1">
                    <span>ชื่อ – นามสกุล</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                {/* 10 Assignment columns with column max score badges */}
                {maxScores.assignments.map((max, idx) => (
                  <th key={idx} className="p-2 text-center min-w-[58px] bg-slate-50 border-l border-slate-200/60">
                    <div className="text-[10px] text-slate-500 font-medium">เก็บ {idx + 1}</div>
                    <div className="text-[9px] text-blue-600 font-bold">เต็ม {max}</div>
                  </th>
                ))}

                {/* Midterm & Final */}
                <th className="p-2.5 text-center min-w-[70px] bg-blue-50/50 border-l border-slate-200">
                  <div className="text-[11px] text-blue-900 font-bold">กลางภาค</div>
                  <div className="text-[9px] text-blue-600">เต็ม {maxScores.midterm}</div>
                </th>
                <th className="p-2.5 text-center min-w-[70px] bg-blue-50/50 border-l border-slate-200">
                  <div className="text-[11px] text-blue-900 font-bold">ปลายภาค</div>
                  <div className="text-[9px] text-blue-600">เต็ม {maxScores.final}</div>
                </th>

                {/* Total & Grade */}
                <th
                  onClick={() => handleSort('totalScore')}
                  className="p-3 text-center min-w-[95px] bg-slate-50 cursor-pointer hover:bg-slate-100 transition border-l border-slate-200"
                >
                  <div className="flex items-center justify-center gap-1 text-slate-900 font-bold">
                    <span>คะแนนรวม</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                  <div className="text-[9px] text-slate-500">เต็ม 100</div>
                </th>

                <th
                  onClick={() => handleSort('grade')}
                  className="p-3 text-center min-w-[75px] bg-slate-50 cursor-pointer hover:bg-slate-100 transition border-l border-slate-200"
                >
                  <div className="flex items-center justify-center gap-1 text-slate-900 font-bold">
                    <span>เกรด</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>

                <th className="p-3 text-center min-w-[80px] bg-slate-50 border-l border-slate-200">
                  จัดการ
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, idx) => {
                  const total = calculateTotalScore(student);
                  const grade = getGradeFromScore(total);
                  const isIncomplete = isScoreIncomplete(student);
                  const gradeColor = GRADE_COLORS[grade];

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50 transition group font-medium"
                    >
                      <td className="p-2.5 text-center text-slate-500 sticky left-0 bg-white group-hover:bg-slate-50 z-10 font-mono text-xs">
                        {idx + 1}
                      </td>
                      <td className="p-2.5 text-slate-900 text-center font-bold font-mono">
                        {student.classNo}
                      </td>
                      <td className="p-2.5 text-slate-500 font-mono text-xs">
                        {student.studentId}
                      </td>
                      <td className="p-2.5 text-slate-900 font-semibold sticky left-12 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-200/80 truncate max-w-[200px]">
                        <div className="flex items-center justify-between gap-1">
                          <span>{student.name}</span>
                          {isIncomplete && (
                            <span
                              title="ยังกรอกคะแนนไม่ครบ"
                              className="w-2 h-2 rounded-full bg-amber-500 shrink-0 inline-block animate-pulse"
                            ></span>
                          )}
                        </div>
                      </td>

                      {/* 10 Assignment direct inputs */}
                      {student.assignments.map((score, aIdx) => {
                        const maxVal = maxScores.assignments[aIdx] || 5;
                        return (
                          <td key={aIdx} className="p-1 text-center border-l border-slate-100">
                            <input
                              type="number"
                              step="0.5"
                              min="0"
                              max={maxVal}
                              value={score !== null ? score : ''}
                              onChange={(e) =>
                                handleCellScoreChange(student, 'assignment', aIdx, e.target.value)
                              }
                              placeholder="-"
                              className="w-11 text-center bg-white hover:bg-slate-50 focus:bg-blue-50/50 border border-slate-200 focus:border-blue-500 rounded py-1 text-slate-900 font-mono text-xs focus:outline-none transition"
                            />
                          </td>
                        );
                      })}

                      {/* Midterm input */}
                      <td className="p-1 text-center border-l border-slate-200 bg-blue-50/20">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max={maxScores.midterm}
                          value={student.midterm !== null ? student.midterm : ''}
                          onChange={(e) =>
                            handleCellScoreChange(student, 'midterm', null, e.target.value)
                          }
                          placeholder="-"
                          className="w-12 text-center bg-white hover:bg-blue-50 focus:bg-blue-50 border border-blue-200 focus:border-blue-500 rounded py-1 text-blue-950 font-mono text-xs font-semibold focus:outline-none transition"
                        />
                      </td>

                      {/* Final input */}
                      <td className="p-1 text-center border-l border-slate-200 bg-blue-50/20">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          max={maxScores.final}
                          value={student.final !== null ? student.final : ''}
                          onChange={(e) =>
                            handleCellScoreChange(student, 'final', null, e.target.value)
                          }
                          placeholder="-"
                          className="w-12 text-center bg-white hover:bg-blue-50 focus:bg-blue-50 border border-blue-200 focus:border-blue-500 rounded py-1 text-blue-950 font-mono text-xs font-semibold focus:outline-none transition"
                        />
                      </td>

                      {/* Total Score display (e.g., 78.50 / 100) */}
                      <td className="p-2 text-center font-bold text-blue-700 font-mono border-l border-slate-200 bg-slate-50/50">
                        <span className="text-sm">{total.toFixed(2)}</span>
                        <span className="text-[10px] text-slate-400 block">/ 100</span>
                      </td>

                      {/* Grade Badge */}
                      <td className="p-2 text-center border-l border-slate-200">
                        <span
                          className="inline-block px-2.5 py-1 rounded-md text-white font-extrabold text-xs shadow-xs"
                          style={{ backgroundColor: gradeColor }}
                        >
                          {grade}
                        </span>
                      </td>

                      {/* Row actions */}
                      <td className="p-2 text-center border-l border-slate-200 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onEditStudentClick(student)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition"
                            title="แก้ไขข้อมูลนักเรียน"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(student.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition"
                            title="ลบนักเรียนคนนี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={19} className="p-12 text-center text-slate-500 text-sm">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="w-8 h-8 text-slate-400" />
                      <p>ไม่พบข้อมูลนักเรียนที่ตรงกับเงื่อนไขค้นหา</p>
                      <button
                        onClick={clearAllFilters}
                        className="mt-2 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-md text-xs font-medium transition"
                      >
                        แสดงนักเรียนทั้งหมด
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary bar */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-600 gap-2">
          <div>
            แสดงผล <span className="font-bold text-slate-900">{filteredStudents.length}</span> จากทั้งหมด{' '}
            <span className="font-bold text-slate-900">{students.length}</span> คน
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>จุดสีเหลือง = ยังกรอกคะแนนไม่ครบ</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>พิมพ์คะแนนในช่องเพื่อคำนวณแบบ Real-time ทันที</span>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Delete Single Student Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 text-slate-800">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2 bg-rose-50 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">ยืนยันการลบข้อมูลนักเรียน</h3>
            </div>
            <p className="text-sm text-slate-600">
              คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนักเรียนคนนี้ออกจากระบบ? การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onDeleteStudent(deleteConfirmId);
                  setDeleteConfirmId(null);
                  showToast('success', 'ลบข้อมูลสำเร็จ', 'ลบข้อมูลนักเรียนเรียบร้อยแล้ว');
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-sm transition cursor-pointer"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Clear All Students Confirmation */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 text-slate-800">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2 bg-rose-50 rounded-xl">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">ยืนยันการล้างข้อมูลนักเรียนทั้งหมด</h3>
            </div>
            <p className="text-sm text-slate-600">
              คุณแน่ใจหรือไม่ว่าต้องการลบรายชื่อและคะแนนของนักเรียนทั้งหมด ({students.length} คน)?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onClearAllStudents();
                  setShowClearConfirm(false);
                  showToast('warning', 'ล้างข้อมูลเรียบร้อย', 'ลบข้อมูลนักเรียนทั้งหมดในระบบแล้ว');
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-sm transition cursor-pointer"
              >
                ยืนยันล้างทั้งหมด
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Reset All Scores Confirmation */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 text-slate-800">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="p-2 bg-amber-50 rounded-xl">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">ยืนยันการรีเซ็ตคะแนนทั้งหมด</h3>
            </div>
            <p className="text-sm text-slate-600">
              ระบบจะทำการรีเซ็ตคะแนนเก็บ กลางภาค และปลายภาคของนักเรียนทุกคนให้ว่างเปล่า (0) โดยคงรายชื่อนักเรียนไว้ คุณต้องการดำเนินการต่อหรือไม่?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  onResetAllScores();
                  setShowResetConfirm(false);
                  showToast('info', 'รีเซ็ตคะแนนสำเร็จ', 'รีเซ็ตคะแนนของนักเรียนทุกคนเป็นว่างเปล่าแล้ว');
                }}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-sm transition cursor-pointer"
              >
                ยืนยันรีเซ็ตคะแนน
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
