import React, { useState } from 'react';
import { CourseInfo } from '../types';
import { BookOpen, Edit3, School, User, Calendar, Check, X } from 'lucide-react';

interface HeaderInfoProps {
  courseInfo: CourseInfo;
  onUpdateCourseInfo: (updated: CourseInfo) => void;
}

export const HeaderInfo: React.FC<HeaderInfoProps> = ({ courseInfo, onUpdateCourseInfo }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CourseInfo>(courseInfo);

  const handleSave = () => {
    onUpdateCourseInfo(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(courseInfo);
    setIsEditing(false);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-6 shadow-sm text-slate-800 relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <School className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-blue-600 tracking-wide uppercase px-2 py-0.5 rounded bg-blue-50 border border-blue-100 inline-block mb-1">
              {courseInfo.schoolName || 'ระบบจัดการผลการเรียน'}
            </span>
            <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
              ระบบบันทึกคะแนนและตัดเกรดนักเรียน
            </h1>
          </div>
        </div>

        <div>
          {!isEditing ? (
            <button
              onClick={() => {
                setFormData(courseInfo);
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg border border-slate-200 transition cursor-pointer"
            >
              <Edit3 className="w-4 h-4 text-blue-600" />
              แก้ไขข้อมูลรายวิชา
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition cursor-pointer shadow-sm"
              >
                <Check className="w-4 h-4" /> บันทึก
              </button>
              <button
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition cursor-pointer"
              >
                <X className="w-4 h-4" /> ยกเลิก
              </button>
            </div>
          )}
        </div>
      </div>

      {!isEditing ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
          <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80">
            <div className="text-xs text-slate-500 flex items-center gap-1 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" /> ชื่อรายวิชา
            </div>
            <div className="font-semibold text-slate-900 truncate" title={courseInfo.courseName}>
              {courseInfo.courseName}
            </div>
          </div>

          <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80">
            <div className="text-xs text-slate-500 flex items-center gap-1 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> รหัสวิชา
            </div>
            <div className="font-semibold text-slate-900">{courseInfo.courseCode}</div>
          </div>

          <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80">
            <div className="text-xs text-slate-500 flex items-center gap-1 mb-1">
              <School className="w-3.5 h-3.5 text-sky-600" /> ระดับชั้น / ห้อง
            </div>
            <div className="font-semibold text-slate-900">
              {courseInfo.gradeLevel} ({courseInfo.classroom})
            </div>
          </div>

          <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80">
            <div className="text-xs text-slate-500 flex items-center gap-1 mb-1">
              <Calendar className="w-3.5 h-3.5 text-teal-600" /> ภาคเรียน / ปีการศึกษา
            </div>
            <div className="font-semibold text-slate-900">
              ภาคเรียนที่ {courseInfo.semester} / {courseInfo.academicYear}
            </div>
          </div>

          <div className="bg-slate-50/80 rounded-lg p-3 border border-slate-200/80 sm:col-span-2 lg:col-span-2">
            <div className="text-xs text-slate-500 flex items-center gap-1 mb-1">
              <User className="w-3.5 h-3.5 text-purple-600" /> ครูผู้สอน
            </div>
            <div className="font-semibold text-slate-900 truncate">{courseInfo.teacherName}</div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อรายวิชา</label>
            <input
              type="text"
              value={formData.courseName}
              onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">รหัสวิชา</label>
            <input
              type="text"
              value={formData.courseCode}
              onChange={(e) => setFormData({ ...formData, courseCode: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ระดับชั้น</label>
            <input
              type="text"
              value={formData.gradeLevel}
              onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ห้องเรียน</label>
            <input
              type="text"
              value={formData.classroom}
              onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ภาคเรียน</label>
            <input
              type="text"
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ปีการศึกษา</label>
            <input
              type="text"
              value={formData.academicYear}
              onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ครูผู้สอน</label>
            <input
              type="text"
              value={formData.teacherName}
              onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">ชื่อโรงเรียน</label>
            <input
              type="text"
              value={formData.schoolName}
              onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
              className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};
