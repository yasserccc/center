import React, { useState } from 'react';
import { Teacher, ClassGroup, Session, AttendanceRecord, Quiz, Question, Homework, HomeworkSubmission, Grade } from '../types';
import { Calendar, Users, Star, ClipboardCheck, Database, BookOpen, Coins } from 'lucide-react';
import { ClassScheduler } from './ClassScheduler';
import { ContentManager } from './ContentManager';

interface TeacherDashboardProps {
  teacher: Teacher;
  classGroups: ClassGroup[];
  sessions: Session[];
  attendance: AttendanceRecord[];
  quizzes: Quiz[];
  questions: Question[];
  homework: Homework[];
  submissions: HomeworkSubmission[];
  students: any[];
  allGrades: Grade[];
  onSaveAttendance: (rec: AttendanceRecord) => void;
  onSaveSession: (sess: Session) => void;
  onSaveQuestion: (q: Question) => void;
  onSaveQuiz: (qz: Quiz) => void;
  onSaveHomework: (hw: Homework) => void;
  onSaveHomeworkSubmission: (sub: HomeworkSubmission) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  teacher,
  classGroups,
  sessions,
  attendance,
  quizzes,
  questions,
  homework,
  submissions,
  students,
  allGrades = [],
  onSaveAttendance,
  onSaveSession,
  onSaveQuestion,
  onSaveQuiz,
  onSaveHomework,
  onSaveHomeworkSubmission,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'schedule' | 'exams' | 'salary'>('schedule');

  // Filter groups and sessions belonging to this teacher
  const teacherGroups = classGroups.filter(g => g.teacherId === teacher.id || g.teacherName.includes(teacher.name));
  const teacherSessions = sessions.filter(s => s.teacherId === teacher.id || s.teacherName.includes(teacher.name));
  const teacherQuizzes = quizzes.filter(q => q.teacherId === teacher.id || q.teacherName.includes(teacher.name));
  const teacherHw = homework.filter(h => h.teacherId === teacher.id || h.teacherName.includes(teacher.name));
  
  // Salary and Financial estimates
  const completedSessionsCount = teacherSessions.filter(s => s.status === 'completed').length;
  let estimatedEarnings = 0;
  
  if (teacher.salaryType === 'fixed') {
    estimatedEarnings = teacher.salaryValue;
  } else if (teacher.salaryType === 'per_session') {
    estimatedEarnings = completedSessionsCount * teacher.salaryValue;
  } else if (teacher.salaryType === 'percentage') {
    // Estimating standard calculation
    estimatedEarnings = completedSessionsCount * 4 * 150 * (teacher.salaryValue / 100); 
  }

  return (
    <div className="space-y-6">
      {/* Teacher Profile Card */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">بوابة المعلم: {teacher.name} 👋</h2>
          <p className="text-xs opacity-90 mt-1">التخصص الدراسي: {teacher.subject} | البريد: {teacher.email}</p>
        </div>

        <div className="flex bg-white/10 px-4 py-2 rounded-xl text-center items-center gap-3">
          <div>
            <span className="text-[10px] block opacity-80 font-bold">مستوى تقييم الطلاب</span>
            <span className="text-md font-bold flex items-center gap-1 justify-center">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {teacher.rating.toFixed(1)} / 5
            </span>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveSubTab('schedule')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'schedule' ? 'bg-white text-indigo-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          📅 جدول مجموعاتي وحصصي
        </button>
        <button
          onClick={() => setActiveSubTab('exams')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'exams' ? 'bg-white text-indigo-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          ✍️ بنك الأسئلة والامتحانات والواجبات
        </button>
        <button
          onClick={() => setActiveSubTab('salary')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'salary' ? 'bg-white text-indigo-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          💰 كشف مستحقاتي ورواتبي
        </button>
      </div>

      {activeSubTab === 'schedule' && (
        <ClassScheduler
          classGroups={teacherGroups}
          sessions={teacherSessions}
          students={students}
          attendance={attendance}
          allGrades={allGrades}
          onSaveClassGroup={() => {}}
          onDeleteClassGroup={() => {}}
          onSaveSession={onSaveSession}
          onDeleteSession={() => {}}
          onSaveAttendance={onSaveAttendance}
          isReadOnly={true}
        />
      )}

      {activeSubTab === 'exams' && (
        <ContentManager
          questions={questions.filter(q => q.subject === teacher.subject)}
          quizzes={teacherQuizzes}
          homework={teacherHw}
          submissions={submissions.filter(sub => sub.homeworkTitle.includes(teacher.subject) || teacherGroups.some(g=>g.name.includes(sub.homeworkTitle)))}
          students={students}
          allGrades={allGrades}
          onSaveQuestion={onSaveQuestion}
          onSaveQuiz={onSaveQuiz}
          onSaveHomework={onSaveHomework}
          onSaveHomeworkSubmission={onSaveHomeworkSubmission}
        />
      )}

      {activeSubTab === 'salary' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-3xs space-y-6">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">هيكل احتساب الأرباح ومستحقات المدرس</h3>
            <p className="text-xs text-slate-500">متابعة دقيقة لرواتب المعلمين على الحصة، أو النسبة المئوية المتفق عليها، أو الراتب الثابت</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl">
              <span className="text-[10px] text-slate-400 block font-bold">نوع هيكل الأرباح</span>
              <span className="text-sm font-bold text-slate-800 mt-1 block">
                {teacher.salaryType === 'fixed' && '💼 راتب شهري ثابت'}
                {teacher.salaryType === 'per_session' && '🎫 قيمة ثابتة لكل حصة'}
                {teacher.salaryType === 'percentage' && '📊 عمولة مئوية (%)'}
              </span>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl">
              <span className="text-[10px] text-slate-400 block font-bold">العدد التراكمي للحصص المكتملة</span>
              <span className="text-sm font-bold text-slate-800 mt-1 block">{completedSessionsCount} حصص مكتملة</span>
            </div>

            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
              <span className="text-[10px] text-indigo-700 block font-bold">المستحقات المقدرة لشهر يوليو</span>
              <span className="text-md font-bold text-indigo-900 mt-1 block">{estimatedEarnings} ج.م</span>
            </div>
          </div>

          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 flex items-start gap-2 text-amber-900 text-xs">
            <span>💡</span>
            <div>
              <span className="font-bold block">ملاحظة إدارية:</span>
              يتم إغلاق وتصفية كشوف الرواتب والعمولات الخاصة بالمعلمين في اليوم الثلاثين من كل شهر ميلادي وإيداعها نقداً أو عبر الحوالات البنكية.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
