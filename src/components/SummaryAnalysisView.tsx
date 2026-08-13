import React from 'react';
import { CourseInfo, GradeSummaryStats, GradeValue } from '../types';
import { GRADE_COLORS, GRADE_ORDER, getGpaValue } from '../utils/gradeUtils';
import { FileSpreadsheet, CheckCircle, XCircle, Award, Percent, Users, Trophy } from 'lucide-react';

interface SummaryAnalysisViewProps {
  stats: GradeSummaryStats;
  courseInfo: CourseInfo;
}

export const SummaryAnalysisView: React.FC<SummaryAnalysisViewProps> = ({ stats, courseInfo }) => {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">สรุปผลการเรียนรายวิชา</h2>
            <p className="text-xs text-slate-500">
              วิชา {courseInfo.courseName} ({courseInfo.courseCode}) ชั้น {courseInfo.gradeLevel} ({courseInfo.classroom}) ภาคเรียนที่ {courseInfo.semester}/{courseInfo.academicYear}
            </p>
          </div>
        </div>
      </div>

      {/* 1. Core Summary Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">จำนวนนักเรียนทั้งหมด</span>
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{stats.totalStudents} <span className="text-sm font-normal text-slate-500">คน</span></div>
        </div>

        {/* Pass Rate */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">ร้อยละของผู้ผ่านเกณฑ์</span>
            <Percent className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600">{stats.passPercentage}%</div>
          <div className="text-xs text-slate-500 mt-1">
            ผ่าน {stats.passedCount} คน | ไม่ผ่าน {stats.failedCount} คน
          </div>
        </div>

        {/* Average Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">ค่าเฉลี่ยคะแนนรวม</span>
            <Award className="w-5 h-5 text-teal-600" />
          </div>
          <div className="text-3xl font-extrabold text-teal-600">{stats.averageScore.toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-1">จากคะแนนเต็ม 100 คะแนน</div>
        </div>

        {/* Average GPA */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">ค่าเฉลี่ยระดับผลการเรียน (GPA)</span>
            <Trophy className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600">{stats.averageGpa.toFixed(2)}</div>
          <div className="text-xs text-slate-500 mt-1">จากระดับเกรดเต็ม 4.00</div>
        </div>
      </div>

      {/* 2. Detailed Breakdown Table per Grade */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <span>ตารางสรุปจำนวนและร้อยละของแต่ละระดับเกรด</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <th className="p-3">ระดับเกรด</th>
                <th className="p-3">เกณฑ์คะแนน</th>
                <th className="p-3 text-center">จำนวนนักเรียน (คน)</th>
                <th className="p-3 text-center">ร้อยละ (%)</th>
                <th className="p-3 text-center">สถานะ</th>
                <th className="p-3 min-w-[150px]">สัดส่วน</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {GRADE_ORDER.slice().reverse().map((grade) => {
                const count = stats.gradeCounts[grade];
                const pct = stats.gradePercentages[grade];
                const color = GRADE_COLORS[grade];
                const passed = grade !== '0';

                let scoreRange = '';
                if (grade === '4') scoreRange = '80 – 100';
                else if (grade === '3.5') scoreRange = '75 – 79';
                else if (grade === '3') scoreRange = '70 – 74';
                else if (grade === '2.5') scoreRange = '65 – 69';
                else if (grade === '2') scoreRange = '60 – 64';
                else if (grade === '1.5') scoreRange = '50 – 59';
                else if (grade === '1') scoreRange = '45 – 49';
                else scoreRange = '0 – 44';

                return (
                  <tr key={grade} className="hover:bg-slate-50 transition">
                    <td className="p-3 font-bold">
                      <span
                        className="inline-block px-3 py-1 rounded-md text-white text-xs font-extrabold shadow-xs"
                        style={{ backgroundColor: color }}
                      >
                        เกรด {grade}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 font-mono text-xs">{scoreRange} คะแนน</td>
                    <td className="p-3 text-center font-bold text-slate-900 text-base">{count}</td>
                    <td className="p-3 text-center font-semibold text-slate-600">{pct}%</td>
                    <td className="p-3 text-center">
                      {passed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-semibold">
                          <CheckCircle className="w-3.5 h-3.5" /> ผ่าน
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-600 text-xs font-semibold">
                          <XCircle className="w-3.5 h-3.5" /> ไม่ผ่าน
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: color,
                          }}
                        ></div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-bold text-slate-900 border-t-2 border-slate-200">
                <td className="p-3" colSpan={2}>รวมทั้งสิ้น</td>
                <td className="p-3 text-center text-base text-blue-600">{stats.totalStudents}</td>
                <td className="p-3 text-center">100.0%</td>
                <td className="p-3 text-center text-emerald-600 text-xs">
                  ผ่าน {stats.passPercentage}%
                </td>
                <td className="p-3"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
