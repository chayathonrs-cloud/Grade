import React, { useState, useEffect } from 'react';
import { MaxScores, Student } from '../types';
import { calculateTotalScore, getGradeFromScore } from '../utils/gradeUtils';
import { X, Save, AlertCircle, UserPlus, Edit2 } from 'lucide-react';

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: Student) => void;
  editingStudent: Student | null;
  maxScores: MaxScores;
  existingCount: number;
  showToast: (type: 'error' | 'warning' | 'success', title: string, message: string) => void;
}

export const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingStudent,
  maxScores,
  existingCount,
  showToast,
}) => {
  const [classNo, setClassNo] = useState<number>(existingCount + 1);
  const [studentId, setStudentId] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [assignments, setAssignments] = useState<(number | null)[]>(Array(10).fill(null));
  const [midterm, setMidterm] = useState<number | null>(null);
  const [final, setFinal] = useState<number | null>(null);
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (editingStudent) {
      setClassNo(editingStudent.classNo);
      setStudentId(editingStudent.studentId);
      setName(editingStudent.name);
      setAssignments([...editingStudent.assignments]);
      setMidterm(editingStudent.midterm);
      setFinal(editingStudent.final);
      setNote(editingStudent.note || '');
    } else {
      const nextNo = existingCount + 1;
      setClassNo(nextNo);
      setStudentId(`6601${nextNo.toString().padStart(3, '0')}`);
      setName(`นักเรียน ${nextNo.toString().padStart(2, '0')}`);
      setAssignments(Array(10).fill(null));
      setMidterm(null);
      setFinal(null);
      setNote('');
    }
  }, [editingStudent, existingCount, isOpen]);

  if (!isOpen) return null;

  const tempStudentObj: Student = {
    id: editingStudent ? editingStudent.id : 'temp',
    orderNo: classNo,
    classNo: classNo,
    studentId,
    name,
    assignments,
    midterm,
    final,
    note,
  };

  const currentTotal = calculateTotalScore(tempStudentObj);
  const currentGrade = getGradeFromScore(currentTotal);

  const handleAssignmentChange = (index: number, valueStr: string) => {
    if (valueStr === '') {
      const updated = [...assignments];
      updated[index] = null;
      setAssignments(updated);
      return;
    }

    const val = parseFloat(valueStr);
    if (isNaN(val)) return;

    if (val < 0) {
      showToast('error', 'ข้อผิดพลาดคะแนน', 'ไม่สามารถกรอกคะแนนติดลบได้');
      return;
    }

    const maxAllowed = maxScores.assignments[index] || 5;
    if (val > maxAllowed) {
      showToast('warning', 'เตือนคะแนนเกิน', 'คะแนนเกินคะแนนเต็ม กรุณาตรวจสอบข้อมูลอีกครั้ง');
      return;
    }

    const updated = [...assignments];
    updated[index] = val;
    setAssignments(updated);
  };

  const handleMidtermChange = (valueStr: string) => {
    if (valueStr === '') {
      setMidterm(null);
      return;
    }
    const val = parseFloat(valueStr);
    if (isNaN(val)) return;

    if (val < 0) {
      showToast('error', 'ข้อผิดพลาดคะแนน', 'ไม่สามารถกรอกคะแนนติดลบได้');
      return;
    }

    if (val > maxScores.midterm) {
      showToast('warning', 'เตือนคะแนนเกิน', 'คะแนนเกินคะแนนเต็ม กรุณาตรวจสอบข้อมูลอีกครั้ง');
      return;
    }

    setMidterm(val);
  };

  const handleFinalChange = (valueStr: string) => {
    if (valueStr === '') {
      setFinal(null);
      return;
    }
    const val = parseFloat(valueStr);
    if (isNaN(val)) return;

    if (val < 0) {
      showToast('error', 'ข้อผิดพลาดคะแนน', 'ไม่สามารถกรอกคะแนนติดลบได้');
      return;
    }

    if (val > maxScores.final) {
      showToast('warning', 'เตือนคะแนนเกิน', 'คะแนนเกินคะแนนเต็ม กรุณาตรวจสอบข้อมูลอีกครั้ง');
      return;
    }

    setFinal(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast('error', 'ข้อมูลไม่ครบถ้วน', 'กรุณากรอกชื่อ–นามสกุลของนักเรียน');
      return;
    }

    if (!studentId.trim()) {
      showToast('error', 'ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสนักเรียน');
      return;
    }

    const savedStudent: Student = {
      id: editingStudent ? editingStudent.id : `std-${Date.now()}`,
      orderNo: classNo,
      classNo,
      studentId: studentId.trim(),
      name: name.trim(),
      assignments,
      midterm,
      final,
      note,
    };

    onSave(savedStudent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl shadow-xl overflow-hidden my-8 text-slate-800">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              {editingStudent ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {editingStudent ? 'แก้ไขข้อมูลนักเรียน' : 'เพิ่มนักเรียนใหม่'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* General Information */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เลขที่ <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={classNo}
                onChange={(e) => setClassNo(parseInt(e.target.value) || 1)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                รหัสนักเรียน <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:border-blue-500"
                placeholder="เช่น 6601001"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ชื่อ–นามสกุล <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-sm focus:outline-none focus:border-blue-500"
                placeholder="เช่น นายสมชาย ใจดี"
              />
            </div>
          </div>

          {/* Assignments 1-10 Scores */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                คะแนนเก็บครั้งที่ 1 – 10
              </label>
              <span className="text-xs text-slate-500">
                คะแนนรวมเก็บสูงสุด: {maxScores.assignments.reduce((a, b) => a + b, 0)} คะแนน
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
              {assignments.map((val, idx) => {
                const max = maxScores.assignments[idx] || 5;
                return (
                  <div key={idx} className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                    <div className="text-[10px] text-slate-500 text-center font-medium mb-1">
                      ครั้งที่ {idx + 1} ({max})
                    </div>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max={max}
                      value={val !== null ? val : ''}
                      onChange={(e) => handleAssignmentChange(idx, e.target.value)}
                      placeholder="0"
                      className="w-full bg-white border border-slate-300 rounded-md py-1 px-1 text-center text-slate-900 text-sm focus:outline-none focus:border-blue-500 font-semibold"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Midterm and Final Scores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  คะแนนสอบกลางภาค (เต็ม {maxScores.midterm})
                </label>
              </div>
              <input
                type="number"
                step="0.5"
                min="0"
                max={maxScores.midterm}
                value={midterm !== null ? midterm : ''}
                onChange={(e) => handleMidtermChange(e.target.value)}
                placeholder="0"
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-sm font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  คะแนนสอบปลายภาค (เต็ม {maxScores.final})
                </label>
              </div>
              <input
                type="number"
                step="0.5"
                min="0"
                max={maxScores.final}
                value={final !== null ? final : ''}
                onChange={(e) => handleFinalChange(e.target.value)}
                placeholder="0"
                className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 text-sm font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Calculation Preview Badge */}
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <div>
                <div className="text-xs text-slate-600">ผลการคำนวณเบื้องต้น</div>
                <div className="text-sm font-semibold text-slate-900">
                  คะแนนรวม: <span className="text-blue-700 font-bold">{currentTotal}</span> / 100
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500 mb-0.5">เกรดที่ได้</div>
              <div className="inline-block px-3 py-1 bg-blue-600 text-white font-extrabold text-base rounded-md shadow-xs">
                เกรด {currentGrade}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {editingStudent ? 'บันทึกการแก้ไข' : 'บันทึกนักเรียนใหม่'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
