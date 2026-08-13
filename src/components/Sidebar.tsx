import React from 'react';
import {
  BarChart3,
  Table,
  FileSpreadsheet,
  Settings,
  Printer,
  GraduationCap,
  Users,
} from 'lucide-react';

export type ViewTab = 'dashboard' | 'scoreTable' | 'summary' | 'weights' | 'print';

interface SidebarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  studentCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, studentCount }) => {
  const menuItems = [
    {
      id: 'dashboard' as ViewTab,
      label: 'Dashboard & กราฟสรุป',
      icon: BarChart3,
      badge: null,
    },
    {
      id: 'scoreTable' as ViewTab,
      label: 'ตารางบันทึกคะแนน',
      icon: Table,
      badge: studentCount > 0 ? `${studentCount} คน` : null,
    },
    {
      id: 'summary' as ViewTab,
      label: 'สรุปผลการเรียนรายวิชา',
      icon: FileSpreadsheet,
      badge: null,
    },
    {
      id: 'weights' as ViewTab,
      label: 'กำหนดคะแนนเต็ม',
      icon: Settings,
      badge: null,
    },
    {
      id: 'print' as ViewTab,
      label: 'พิมพ์รายงานผลการเรียน',
      icon: Printer,
      badge: null,
    },
  ];

  return (
    <aside className="w-full lg:w-64 bg-[#0f172a] text-white border-b lg:border-b-0 lg:border-r border-slate-800 p-6 shrink-0 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-800">
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white shadow-sm shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-white">ระบบจัดการเกรด</h1>
            <span className="text-blue-400 text-xs font-semibold">GradeMaster Pro</span>
          </div>
        </div>

        <nav className="space-y-2 flex lg:flex-col overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                      isActive
                        ? 'bg-blue-700 text-blue-100 font-bold'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:block pt-6 border-t border-slate-800 mt-8">
        <div className="flex items-center gap-3 bg-slate-900/80 p-3 rounded-xl border border-slate-800">
          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700 text-blue-400 font-bold text-xs shrink-0">
            ครู
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">ครูสมศักดิ์ รักการสอน</p>
            <p className="text-[11px] text-slate-400 truncate">นักเรียนรวม {studentCount} คน</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
