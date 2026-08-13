import React, { useState, useEffect, useMemo } from 'react';
import { CourseInfo, MaxScores, Student } from './types';
import {
  DEFAULT_COURSE_INFO,
  DEFAULT_MAX_SCORES,
  DEFAULT_STUDENTS,
  calculateSummaryStats,
} from './utils/gradeUtils';
import { HeaderInfo } from './components/HeaderInfo';
import { Sidebar, ViewTab } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ScoreTable } from './components/ScoreTable';
import { MaxScoreConfigModal } from './components/MaxScoreConfigModal';
import { SummaryAnalysisView } from './components/SummaryAnalysisView';
import { PrintReportView } from './components/PrintReportView';
import { ToastContainer, ToastMessage } from './components/Toast';

const LOCAL_STORAGE_KEY = 'THAI_SCHOOL_GRADE_APP_DATA_V1';

export default function App() {
  // Load initial state from LocalStorage or Fallback
  const [courseInfo, setCourseInfo] = useState<CourseInfo>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_course`);
      return saved ? JSON.parse(saved) : DEFAULT_COURSE_INFO;
    } catch {
      return DEFAULT_COURSE_INFO;
    }
  });

  const [maxScores, setMaxScores] = useState<MaxScores>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_maxScores`);
      return saved ? JSON.parse(saved) : DEFAULT_MAX_SCORES;
    } catch {
      return DEFAULT_MAX_SCORES;
    }
  });

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_students`);
      return saved ? JSON.parse(saved) : DEFAULT_STUDENTS;
    } catch {
      return DEFAULT_STUDENTS;
    }
  });

  const [activeTab, setActiveTab] = useState<ViewTab>('dashboard');
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Toast Helper
  const showToast = (
    type: 'error' | 'warning' | 'success' | 'info',
    title: string,
    message: string
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);

    // Auto dismiss after 4.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Auto-save to LocalStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_course`, JSON.stringify(courseInfo));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_maxScores`, JSON.stringify(maxScores));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_students`, JSON.stringify(students));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [courseInfo, maxScores, students]);

  // Recalculate summary stats in real-time
  const stats = useMemo(() => {
    return calculateSummaryStats(students, maxScores);
  }, [students, maxScores]);

  // Actions
  const handleSaveData = () => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_course`, JSON.stringify(courseInfo));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_maxScores`, JSON.stringify(maxScores));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_students`, JSON.stringify(students));
      showToast(
        'success',
        'บันทึกข้อมูลเรียบร้อยแล้ว',
        'ระบบทำการบันทึกข้อมูลคะแนนและเกรดลงในเครื่องของคุณแล้ว'
      );
    } catch (err) {
      showToast('error', 'บันทึกล้มเหลว', 'เกิดข้อผิดพลาดในการบันทึกข้อมูลลงในเบราว์เซอร์');
    }
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
  };

  const handleAddOrEditStudentSave = (savedStudent: Student) => {
    setStudents((prev) => {
      const exists = prev.some((s) => s.id === savedStudent.id);
      if (exists) {
        return prev.map((s) => (s.id === savedStudent.id ? savedStudent : s));
      } else {
        return [...prev, savedStudent];
      }
    });

    showToast(
      'success',
      editingStudent ? 'แก้ไขข้อมูลนักเรียนแล้ว' : 'เพิ่มนักเรียนสำเร็จ',
      `บันทึกข้อมูลของ ${savedStudent.name} เรียบร้อยแล้ว`
    );
  };

  const handleDeleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearAllStudents = () => {
    setStudents([]);
  };

  const handleResetAllScores = () => {
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        assignments: Array(10).fill(null),
        midterm: null,
        final: null,
      }))
    );
  };

  const handleBatchImportStudents = (newStudents: Student[]) => {
    setStudents(newStudents);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Toast Alert Notifications */}
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row flex-1 min-h-screen">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          studentCount={students.length}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header Info Block */}
          {activeTab !== 'print' && (
            <HeaderInfo
              courseInfo={courseInfo}
              onUpdateCourseInfo={setCourseInfo}
            />
          )}

          {/* TAB 1: Dashboard */}
          {activeTab === 'dashboard' && (
            <DashboardView stats={stats} maxScores={maxScores} />
          )}

          {/* TAB 2: Score Recording Table Matrix */}
          {activeTab === 'scoreTable' && (
            <ScoreTable
              students={students}
              maxScores={maxScores}
              onUpdateStudent={handleUpdateStudent}
              onAddStudentClick={() => {
                setEditingStudent(null);
                setIsStudentModalOpen(true);
              }}
              onEditStudentClick={(student) => {
                setEditingStudent(student);
                setIsStudentModalOpen(true);
              }}
              onDeleteStudent={handleDeleteStudent}
              onClearAllStudents={handleClearAllStudents}
              onResetAllScores={handleResetAllScores}
              onBatchImportStudents={handleBatchImportStudents}
              onSaveData={handleSaveData}
              showToast={showToast}
            />
          )}

          {/* TAB 3: Subject Analysis Summary */}
          {activeTab === 'summary' && (
            <SummaryAnalysisView stats={stats} courseInfo={courseInfo} />
          )}

          {/* TAB 4: Max Scores Configuration */}
          {activeTab === 'weights' && (
            <MaxScoreConfigModal
              maxScores={maxScores}
              onSaveMaxScores={setMaxScores}
              showToast={showToast}
            />
          )}

          {/* TAB 5: Printable Report */}
          {activeTab === 'print' && (
            <PrintReportView
              students={students}
              courseInfo={courseInfo}
              stats={stats}
              onBack={() => setActiveTab('scoreTable')}
            />
          )}
        </main>
      </div>

      {/* Student Modal (Add / Edit) */}
      {isStudentModalOpen && (
        import('./components/StudentModal').then(({ StudentModal }) => null),
        <StudentModalWrapper
          isOpen={isStudentModalOpen}
          onClose={() => setIsStudentModalOpen(false)}
          onSave={handleAddOrEditStudentSave}
          editingStudent={editingStudent}
          maxScores={maxScores}
          existingCount={students.length}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// Wrapper to pass component dynamically or directly import
import { StudentModal as StudentModalComponent } from './components/StudentModal';

function StudentModalWrapper(props: any) {
  return <StudentModalComponent {...props} />;
}
