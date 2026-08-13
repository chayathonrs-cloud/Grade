import React, { useState } from 'react';
import { MaxScores } from '../types';
import { calculateMaxPossibleScore } from '../utils/gradeUtils';
import { Settings, Save, RotateCcw, AlertCircle } from 'lucide-react';

interface MaxScoreConfigModalProps {
  maxScores: MaxScores;
  onSaveMaxScores: (updated: MaxScores) => void;
  showToast: (type: 'error' | 'warning' | 'success', title: string, message: string) => void;
}

export const MaxScoreConfigModal: React.FC<MaxScoreConfigModalProps> = ({
  maxScores,
  onSaveMaxScores,
  showToast,
}) => {
  const [assignments, setAssignments] = useState<number[]>([...maxScores.assignments]);
  const [midterm, setMidterm] = useState<number>(maxScores.midterm);
  const [final, setFinal] = useState<number>(maxScores.final);

  const handleAssignmentChange = (idx: number, valStr: string) => {
    const val = parseFloat(valStr) || 0;
    const updated = [...assignments];
    updated[idx] = val;
    setAssignments(updated);
  };

  const handleResetDefault = () => {
    setAssignments([5, 5, 5, 5, 5, 5, 5, 5, 5, 5]);
    setMidterm(20);
    setFinal(30);
    showToast('info', 'รีเซ็ตคะแนนเต็ม', 'ตั้งค่าคะแนนเต็มกลับเป็นค่าเริ่มต้นแล้ว (10x5 = 50, กลางภาค 20, ปลายภาค 30)');
  };

  const currentTotalMax = assignments.reduce((a, b) => a + b, 0) + midterm + final;

  const handleSave = () => {
    if (currentTotalMax <= 0) {
      showToast('error', 'คะแนนรวมไม่ถูกต้อง', 'คะแนนเต็มรวมต้องมากกว่า 0');
      return;
    }

    onSaveMaxScores({
      assignments,
      midterm,
      final,
    });
    showToast('success', 'บันทึกสำเร็จ', 'อัปเดตเกณฑ์คะแนนเต็มเรียบร้อยแล้ว');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 text-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">กำหนดคะแนนเต็มของสัดส่วนคะแนน</h2>
            <p className="text-xs text-slate-500">
              กำหนดคะแนนเต็มแต่ละสัดส่วน เช่น คะแนนเก็บ 10 ครั้ง, คะแนนสอบกลางภาค และคะแนนสอบปลายภาค
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetDefault}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg border border-slate-300 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> ค่าเริ่มต้น
          </button>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg shadow-sm transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> บันทึกการเปลี่ยนแปลง
          </button>
        </div>
      </div>

      {/* Total Score Summary Banner */}
      <div className={`p-4 rounded-xl border flex items-center justify-between ${
        currentTotalMax === 100
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-amber-50 border-amber-200 text-amber-800'
      }`}>
        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <div className="font-semibold text-sm">
              คะแนนเต็มรวมทุกรายการ: <span className="font-bold text-base">{currentTotalMax}</span> คะแนน
            </div>
            <div className="text-xs opacity-90">
              {currentTotalMax === 100
                ? 'คะแนนเต็มรวมเท่ากับ 100 คะแนน สมบูรณ์แบบ'
                : 'คำเตือน: คะแนนเต็มรวมไม่ใช่ 100 คะแนน (ระบบจะตัดเกรดจากคะแนนรวมดิบ 100 คะแนน)'}
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Scores 1-10 Settings */}
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">
          คะแนนเก็บครั้งที่ 1 – 10 (รวม {assignments.reduce((a, b) => a + b, 0)} คะแนน)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
          {assignments.map((val, idx) => (
            <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-center">
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                ครั้งที่ {idx + 1}
              </label>
              <input
                type="number"
                min="1"
                step="0.5"
                value={val}
                onChange={(e) => handleAssignmentChange(idx, e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-center text-slate-900 font-bold text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Midterm and Final Full Score Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
            คะแนนเต็มสอบกลางภาค
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              step="1"
              value={midterm}
              onChange={(e) => setMidterm(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 font-extrabold text-lg focus:outline-none focus:border-blue-500"
            />
            <span className="text-slate-500 text-sm font-medium shrink-0">คะแนน</span>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
            คะแนนเต็มสอบปลายภาค
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              step="1"
              value={final}
              onChange={(e) => setFinal(parseFloat(e.target.value) || 0)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 font-extrabold text-lg focus:outline-none focus:border-blue-500"
            />
            <span className="text-slate-500 text-sm font-medium shrink-0">คะแนน</span>
          </div>
        </div>
      </div>
    </div>
  );
};
