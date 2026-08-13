import React from 'react';
import { GradeSummaryStats, GradeValue, MaxScores } from '../types';
import { GRADE_COLORS, GRADE_ORDER } from '../utils/gradeUtils';
import {
  Users,
  Award,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  BarChart,
  PieChart as PieChartIcon,
  HelpCircle,
} from 'lucide-react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from 'recharts';

interface DashboardViewProps {
  stats: GradeSummaryStats;
  maxScores: MaxScores;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ stats }) => {
  // Data for Recharts Bar Chart
  const barData = GRADE_ORDER.map((grade) => ({
    grade: `เกรด ${grade}`,
    gradeKey: grade,
    count: stats.gradeCounts[grade],
    percentage: stats.gradePercentages[grade],
    fill: GRADE_COLORS[grade],
  }));

  // Data for Recharts Pie Chart (only non-zero or all for visual clarity)
  const pieData = GRADE_ORDER.filter((g) => stats.gradeCounts[g] > 0).map((grade) => ({
    name: `เกรด ${grade}`,
    value: stats.gradeCounts[grade],
    percentage: stats.gradePercentages[grade],
    color: GRADE_COLORS[grade],
  }));

  return (
    <div className="space-y-6">
      {/* 1. TOP SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Total Students */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">นักเรียนทั้งหมด</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900">{stats.totalStudents}</div>
            <div className="text-xs text-slate-500 mt-1">คน</div>
          </div>
        </div>

        {/* Average Total Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">ค่าเฉลี่ยคะแนนรวม</span>
            <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-blue-600">
              {stats.averageScore.toFixed(2)}
            </div>
            <div className="text-xs text-slate-500 mt-1">เต็ม 100 คะแนน</div>
          </div>
        </div>

        {/* Max Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">คะแนนสูงสุด</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-emerald-600">
              {stats.maxScore}
            </div>
            <div className="text-xs text-slate-500 mt-1">คะแนน</div>
          </div>
        </div>

        {/* Min Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">คะแนนต่ำสุด</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-amber-600">
              {stats.minScore}
            </div>
            <div className="text-xs text-slate-500 mt-1">คะแนน</div>
          </div>
        </div>

        {/* Passed Count */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">ผ่านเกณฑ์</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900">
              {stats.passedCount}
            </div>
            <div className="text-xs text-emerald-600 font-medium mt-1">
              คิดเป็น {stats.passPercentage}%
            </div>
          </div>
        </div>

        {/* Failed Count */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">ไม่ผ่านเกณฑ์</span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-extrabold text-rose-600">
              {stats.failedCount}
            </div>
            <div className="text-xs text-rose-500 font-medium mt-1">
              {(100 - stats.passPercentage).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* 2. GRADE BREAKDOWN CARDS (8 GRADE TIERS) */}
      <div>
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span>จำแนกตามระดับเกรด (8 ระดับ)</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {GRADE_ORDER.map((grade) => {
            const count = stats.gradeCounts[grade];
            const pct = stats.gradePercentages[grade];
            const color = GRADE_COLORS[grade];

            return (
              <div
                key={grade}
                className="bg-white border border-slate-200 rounded-xl p-3 text-center shadow-sm relative overflow-hidden hover:border-slate-300 transition"
              >
                <div
                  className="h-1.5 w-full absolute top-0 left-0"
                  style={{ backgroundColor: color }}
                ></div>
                <div className="text-xs font-bold text-slate-500 mt-1">เกรด {grade}</div>
                <div className="text-2xl font-black text-slate-900 my-1">{count}</div>
                <div className="text-[11px] text-slate-500 font-medium">{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. RECHARTS: BAR CHART & PIE CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: Distribution */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-slate-800 text-base">
                การกระจายตัวของระดับเกรด
              </h3>
            </div>
            <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
              X: เกรด | Y: จำนวนคน
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="gradeKey" stroke="#64748b" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis allowDecimals={false} stroke="#64748b" tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-lg text-xs space-y-1 text-slate-800">
                          <div className="font-bold text-slate-900 text-sm">
                            เกรด {data.gradeKey}
                          </div>
                          <div className="text-slate-600">
                            จำนวน: <span className="font-bold text-blue-600">{data.count} คน</span>
                          </div>
                          <div className="text-slate-500">
                            คิดเป็น: <span className="font-semibold text-emerald-600">{data.percentage}%</span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Proportion */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-slate-800 text-base">สัดส่วนเกรด (%)</h3>
            </div>
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`pie-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white border border-slate-200 p-2.5 rounded-xl shadow-lg text-xs space-y-1 text-slate-800">
                            <div className="font-bold text-slate-900">{data.name}</div>
                            <div className="text-slate-600">
                              {data.value} คน ({data.percentage}%)
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="text-slate-600 text-xs font-medium">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-400 text-sm">ยังไม่มีข้อมูลนักเรียน</div>
            )}
          </div>
        </div>
      </div>

      {/* 4. GRADING SCALE REFERENCE TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm text-slate-800">
        <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-blue-600" />
          เกณฑ์การตัดเกรดอ้างอิงของโรงเรียน (100 คะแนน)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">0 – 44 คะแนน</span>
            <span className="text-rose-600 font-bold text-base block mt-0.5">เกรด 0</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">45 – 49 คะแนน</span>
            <span className="text-pink-600 font-bold text-base block mt-0.5">เกรด 1</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">50 – 59 คะแนน</span>
            <span className="text-orange-600 font-bold text-base block mt-0.5">เกรด 1.5</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">60 – 64 คะแนน</span>
            <span className="text-amber-600 font-bold text-base block mt-0.5">เกรด 2</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">65 – 69 คะแนน</span>
            <span className="text-purple-600 font-bold text-base block mt-0.5">เกรด 2.5</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">70 – 74 คะแนน</span>
            <span className="text-blue-600 font-bold text-base block mt-0.5">เกรด 3</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">75 – 79 คะแนน</span>
            <span className="text-indigo-600 font-bold text-base block mt-0.5">เกรด 3.5</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
            <span className="text-slate-500 block">80 – 100 คะแนน</span>
            <span className="text-emerald-600 font-bold text-base block mt-0.5">เกรด 4</span>
          </div>
        </div>
      </div>
    </div>
  );
};
