import React from 'react';
import { CourseInfo, GradeSummaryStats, Student } from '../types';
import { calculateTotalScore, getGradeFromScore, isPassed } from '../utils/gradeUtils';
import { Printer, ArrowLeft } from 'lucide-react';

interface PrintReportViewProps {
  students: Student[];
  courseInfo: CourseInfo;
  stats: GradeSummaryStats;
  onBack: () => void;
}

export const PrintReportView: React.FC<PrintReportViewProps> = ({
  students,
  courseInfo,
  stats,
  onBack,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Non-printable action header */}
      <div className="print:hidden bg-white border border-slate-200 p-4 rounded-xl flex items-center justify-between shadow-sm text-slate-800">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-medium rounded-lg transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> ย้อนกลับ
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 hidden sm:inline">
            คลิกปุ่มพิมพ์เพื่อบันทึกเป็น PDF หรือพิมพ์รายงานทางเครื่องพิมพ์
          </span>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> พิมพ์รายงาน / บันทึก PDF
          </button>
        </div>
      </div>

      {/* PRINTABLE DOCUMENT AREA */}
      <div className="bg-white text-slate-900 p-8 rounded-2xl shadow-2xl font-serif leading-relaxed max-w-5xl mx-auto print:p-0 print:shadow-none print:w-full print:rounded-none">
        {/* Document Header */}
        <div className="text-center space-y-1 border-b-2 border-slate-900 pb-4 mb-6">
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            {courseInfo.schoolName || 'โรงเรียนสาธิตวิทยา'}
          </h1>
          <h2 className="text-xl font-bold text-slate-800">
            รายงานสรุปผลการเรียนและคะแนนประเมินรายวิชา
          </h2>
          <p className="text-sm font-medium text-slate-700">
            วิชา {courseInfo.courseName} ({courseInfo.courseCode}) ชั้น {courseInfo.gradeLevel} ({courseInfo.classroom})
          </p>
          <p className="text-xs text-slate-600">
            ภาคเรียนที่ {courseInfo.semester} ปีการศึกษา {courseInfo.academicYear} | ครูผู้สอน: {courseInfo.teacherName}
          </p>
        </div>

        {/* Executive Summary Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6 text-center text-xs">
          <div className="border border-slate-300 p-2.5 rounded">
            <div className="text-slate-500 text-[10px]">จำนวนนักเรียนทั้งหมด</div>
            <div className="text-lg font-bold text-slate-900">{stats.totalStudents} คน</div>
          </div>
          <div className="border border-slate-300 p-2.5 rounded">
            <div className="text-slate-500 text-[10px]">ค่าเฉลี่ยคะแนนรวม</div>
            <div className="text-lg font-bold text-slate-900">{stats.averageScore.toFixed(2)} / 100</div>
          </div>
          <div className="border border-slate-300 p-2.5 rounded">
            <div className="text-slate-500 text-[10px]">ร้อยละผู้ผ่านเกณฑ์</div>
            <div className="text-lg font-bold text-slate-900">{stats.passPercentage}%</div>
          </div>
          <div className="border border-slate-300 p-2.5 rounded">
            <div className="text-slate-500 text-[10px]">เกรดเฉลี่ยรายวิชา (GPA)</div>
            <div className="text-lg font-bold text-slate-900">{stats.averageGpa.toFixed(2)}</div>
          </div>
        </div>

        {/* Student Scores Table */}
        <div className="mb-6">
          <table className="w-full text-left text-xs border-collapse border border-slate-900">
            <thead>
              <tr className="bg-slate-100 text-slate-900 font-bold border-b border-slate-900 text-center">
                <th className="p-1.5 border border-slate-900 w-8">ลำดับ</th>
                <th className="p-1.5 border border-slate-900 w-10">เลขที่</th>
                <th className="p-1.5 border border-slate-900 w-16">รหัส</th>
                <th className="p-1.5 border border-slate-900 text-left">ชื่อ – นามสกุล</th>
                {Array.from({ length: 10 }).map((_, i) => (
                  <th key={i} className="p-1 border border-slate-900 text-[10px] w-7">
                    ก{i + 1}
                  </th>
                ))}
                <th className="p-1 border border-slate-900 text-[10px] w-10">กลางภาค</th>
                <th className="p-1 border border-slate-900 text-[10px] w-10">ปลายภาค</th>
                <th className="p-1.5 border border-slate-900 w-14 font-extrabold">รวม</th>
                <th className="p-1.5 border border-slate-900 w-12 font-extrabold">เกรด</th>
                <th className="p-1.5 border border-slate-900 w-12">ผลการเรียน</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => {
                const total = calculateTotalScore(student);
                const grade = getGradeFromScore(total);
                const passed = isPassed(grade);

                return (
                  <tr key={student.id} className="border-b border-slate-300 text-slate-900 text-center">
                    <td className="p-1.5 border border-slate-300 font-mono">{idx + 1}</td>
                    <td className="p-1.5 border border-slate-300 font-mono font-bold">{student.classNo}</td>
                    <td className="p-1.5 border border-slate-300 font-mono text-[11px]">{student.studentId}</td>
                    <td className="p-1.5 border border-slate-300 text-left font-medium">{student.name}</td>
                    {student.assignments.map((val, aIdx) => (
                      <td key={aIdx} className="p-1 border border-slate-300 font-mono text-[11px]">
                        {val !== null ? val : '-'}
                      </td>
                    ))}
                    <td className="p-1 border border-slate-300 font-mono text-[11px]">{student.midterm !== null ? student.midterm : '-'}</td>
                    <td className="p-1 border border-slate-300 font-mono text-[11px]">{student.final !== null ? student.final : '-'}</td>
                    <td className="p-1.5 border border-slate-300 font-mono font-bold text-slate-900">
                      {total.toFixed(2)}
                    </td>
                    <td className="p-1.5 border border-slate-300 font-bold text-center">
                      {grade}
                    </td>
                    <td className="p-1.5 border border-slate-300 text-[11px]">
                      {passed ? 'ผ่าน' : 'ไม่ผ่าน'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Grade Breakdown Distribution Summary */}
        <div className="mb-8 p-3 border border-slate-300 rounded text-xs space-y-2">
          <div className="font-bold text-slate-900">สรุปจำนวนนักเรียนจำแนกตามระดับผลการเรียน (เกรด):</div>
          <div className="grid grid-cols-8 gap-2 text-center">
            <div className="border border-slate-200 p-1">เกรด 4: <strong>{stats.gradeCounts['4']} คน</strong> ({stats.gradePercentages['4']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 3.5: <strong>{stats.gradeCounts['3.5']} คน</strong> ({stats.gradePercentages['3.5']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 3: <strong>{stats.gradeCounts['3']} คน</strong> ({stats.gradePercentages['3']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 2.5: <strong>{stats.gradeCounts['2.5']} คน</strong> ({stats.gradePercentages['2.5']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 2: <strong>{stats.gradeCounts['2']} คน</strong> ({stats.gradePercentages['2']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 1.5: <strong>{stats.gradeCounts['1.5']} คน</strong> ({stats.gradePercentages['1.5']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 1: <strong>{stats.gradeCounts['1']} คน</strong> ({stats.gradePercentages['1']}%)</div>
            <div className="border border-slate-200 p-1">เกรด 0: <strong>{stats.gradeCounts['0']} คน</strong> ({stats.gradePercentages['0']}%)</div>
          </div>
        </div>

        {/* Formal Signature Area for School Official Approval */}
        <div className="grid grid-cols-3 gap-6 text-center text-xs pt-6 border-t border-slate-400">
          <div className="space-y-12">
            <div>ลงชื่อ...................................................</div>
            <div>({courseInfo.teacherName})<br />ตำแหน่ง ครูผู้สอน</div>
          </div>

          <div className="space-y-12">
            <div>ลงชื่อ...................................................</div>
            <div>(...................................................)<br />หัวหน้าฝ่ายวิชาการ</div>
          </div>

          <div className="space-y-12">
            <div>ลงชื่อ...................................................</div>
            <div>(...................................................)<br />ผู้อำนวยการโรงเรียน</div>
          </div>
        </div>
      </div>
    </div>
  );
};
