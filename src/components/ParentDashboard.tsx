import React, { useState } from 'react';
import { Student, ClassGroup, Invoice, QuizSubmission, AttendanceRecord, Notification } from '../types';
import { Calendar, UserCheck, ShieldAlert, Award, FileText, Bell } from 'lucide-react';

interface ParentDashboardProps {
  student: Student;
  classGroups: ClassGroup[];
  invoices: Invoice[];
  submissions: QuizSubmission[];
  attendance: AttendanceRecord[];
  notifications: Notification[];
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  student,
  classGroups,
  invoices,
  submissions,
  attendance,
  notifications,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'status' | 'attendance' | 'marks' | 'invoices'>('status');

  // filter student's specific records
  const studentGroups = classGroups.filter(g => student.groupIds.includes(g.id));
  const studentInvoices = invoices.filter(inv => inv.studentId === student.id);
  const studentQuizScores = submissions.filter(sub => sub.studentId === student.id);
  
  // Filter attendance where this student is mentioned
  const studentAttendance: { date: string; groupName: string; status: 'present' | 'absent' | 'excused'; notes?: string }[] = [];
  attendance.forEach(record => {
    const match = record.records.find(r => r.studentId === student.id);
    if (match) {
      studentAttendance.push({
        date: record.date,
        groupName: record.classGroupName,
        status: match.status,
        notes: match.notes
      });
    }
  });

  // Filter notifications relevant to this student's consecutive absences
  const studentAbsenceNotifications = notifications.filter(n => 
    n.recipientRole === 'parent' && 
    n.title.includes(student.name) &&
    n.title.includes('غياب متتالي')
  );

  return (
    <div className="space-y-6">
      {/* Parent Greeting Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl p-6 text-white shadow-md">
        <h2 className="text-lg font-bold">لوحة المتابعة لولي الأمر: والد {student.name} 👨‍👩‍👦</h2>
        <p className="text-xs opacity-90 mt-1">تتبع مستمر للحضور، الغياب، مستوى التحصيل، والمدفوعات لضمان أفضل مسار دراسي لابنكم.</p>
      </div>

      {/* Consecutive Absence Alert Banner */}
      {studentAbsenceNotifications.map((note) => (
        <div key={note.id} className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-800 shadow-xs animate-pulse">
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-xs text-red-950">{note.title} ⚠️</h3>
            <p className="text-[11px] text-red-700 mt-1 leading-relaxed font-medium">{note.message}</p>
            <span className="block text-[9px] text-slate-400 mt-1.5 font-bold">تاريخ التنبيه: {note.date}</span>
          </div>
        </div>
      ))}

      {/* Sub Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveSubTab('status')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'status' ? 'bg-white text-cyan-800 shadow-3xs' : 'text-slate-600'
          }`}
        >
          ℹ️ حالة الابن ومجموعاته
        </button>
        <button
          onClick={() => setActiveSubTab('attendance')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'attendance' ? 'bg-white text-cyan-800 shadow-3xs' : 'text-slate-600'
          }`}
        >
          📅 كشوف الحضور والغياب
        </button>
        <button
          onClick={() => setActiveSubTab('marks')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'marks' ? 'bg-white text-cyan-800 shadow-3xs' : 'text-slate-600'
          }`}
        >
          🏆 كشف الدرجات والاختبارات
        </button>
        <button
          onClick={() => setActiveSubTab('invoices')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'invoices' ? 'bg-white text-cyan-800 shadow-3xs' : 'text-slate-600'
          }`}
        >
          💵 فواتير واشتراكات الابن
        </button>
      </div>

      {/* Main Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-3xs">
        {activeSubTab === 'status' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-slate-800 text-sm mb-1">المجموعات الدراسية المقيد بها الابن</h3>
              <p className="text-[10px] text-slate-500 mb-4">كشف المجموعات والمواد المفعّلة المسجل بها ابنكم مع مواعيد الحصص الأسبوعية الثابتة</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentGroups.map((g) => (
                <div key={g.id} className="border border-slate-200 p-4 rounded-xl bg-slate-50/50">
                  <h4 className="font-bold text-slate-800 text-xs">{g.name}</h4>
                  <span className="text-[10px] text-cyan-600 font-bold block mb-3">{g.subject} - {g.grade}</span>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                    <div>اليوم: {g.dayOfWeek}</div>
                    <div>الموعد: {g.time}</div>
                    <div>القاعة: {g.room}</div>
                    <span className="font-bold text-slate-700">الاشتراك: {g.price} ج.م</span>
                  </div>
                </div>
              ))}
              {studentGroups.length === 0 && (
                <div className="col-span-2 text-center py-6 text-slate-400 text-xs">ابنكم غير مشترك بأية مجموعات بالسنتر حالياً.</div>
              )}
            </div>

            {/* Notifications Feed */}
            <div className="border-t border-slate-200 pt-5 space-y-3">
              <span className="text-xs font-bold text-slate-500 block flex items-center gap-1">
                <Bell className="w-4 h-4 text-cyan-600" />
                آخر الإشعارات والتوجيهات لأولياء الأمور
              </span>

              <div className="space-y-2">
                {notifications
                  .filter(n => n.recipientRole === 'parent' || n.recipientRole === 'all')
                  .slice(0, 3)
                  .map((note) => (
                    <div key={note.id} className="p-3 bg-cyan-50/40 border border-cyan-100 rounded-xl text-[11px] text-slate-600">
                      <div className="flex justify-between items-center font-bold text-cyan-900 mb-1">
                        <span>{note.title}</span>
                        <span className="text-[9px] text-slate-400">{note.date}</span>
                      </div>
                      <p>"{note.message}"</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'attendance' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-1">كشوفات وسجلات الحضور والغياب</h3>
            <p className="text-[10px] text-slate-500 mb-4">متابعة يومية دقيقة لتأكيد حضور ابنكم للحصص المقررة والتعرف على كفاءة الانضباط</p>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">التاريخ</th>
                    <th className="px-6 py-3 font-semibold">الحصة / المجموعة الدراسية</th>
                    <th className="px-6 py-3 font-semibold">الحالة</th>
                    <th className="px-6 py-3 font-semibold">ملاحظات المشرف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentAttendance.map((rec, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 font-mono font-bold text-slate-600">{rec.date}</td>
                      <td className="px-6 py-4 font-semibold text-slate-800">{rec.groupName}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                          rec.status === 'present' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : rec.status === 'absent'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {rec.status === 'present' && '✓ حاضر بالمركز'}
                          {rec.status === 'absent' && '✕ غائب'}
                          {rec.status === 'excused' && '● مستأذن'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 italic">"{rec.notes || 'لا توجد ملاحظات'}"</td>
                    </tr>
                  ))}
                  {studentAttendance.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-400">لا توجد سجلات حضور مدونة لابنكم بعد بالسنتر.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'marks' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-1">نتائج وشهادات الاختبارات الدورية</h3>
            <p className="text-[10px] text-slate-500 mb-4">كشف تفصيلي بنتائج الامتحانات الإلكترونية ونسب التقدم لمراقبة مسار التحصيل العلمي</p>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">اسم الاختبار الدراسي</th>
                    <th className="px-6 py-3 font-semibold">التاريخ</th>
                    <th className="px-6 py-3 font-semibold text-center">الدرجة المحققة</th>
                    <th className="px-6 py-3 font-semibold text-center">النسبة المئوية والتقدير</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentQuizScores.map((sub) => {
                    const pct = ((sub.score / sub.totalPoints) * 100).toFixed(0);
                    const isExcellent = Number(pct) >= 85;
                    const isPassed = Number(pct) >= 50;

                    return (
                      <tr key={sub.id}>
                        <td className="px-6 py-4 font-bold text-slate-800">{sub.quizTitle}</td>
                        <td className="px-6 py-4 text-slate-500 font-medium">{sub.date}</td>
                        <td className="px-6 py-4 text-center font-mono font-bold text-slate-700">{sub.score} / {sub.totalPoints}</td>
                        <td className="px-6 py-4 text-center font-mono">
                          <span className={`font-bold block ${
                            isExcellent ? 'text-emerald-600' : isPassed ? 'text-blue-600' : 'text-red-500'
                          }`}>
                            {pct}% ({isExcellent ? 'ممتاز' : isPassed ? 'جيد جداً' : 'بحاجة للمراجعة'})
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {studentQuizScores.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-400">لم ينجز ابنكم أي امتحانات إلكترونية حتى الآن.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'invoices' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-1">المطالبات والفواتير والاشتراكات</h3>
            <p className="text-[10px] text-slate-500 mb-4">عرض ومتابعة مطالبات السنتر التعليمية للابن وكشوفات سدادها المعتمدة بالخزينة</p>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">رقم المطالبة</th>
                    <th className="px-6 py-3 font-semibold">المجموعة والاشتراك</th>
                    <th className="px-6 py-3 font-semibold">تاريخ الاستحقاق</th>
                    <th className="px-6 py-3 font-semibold">المبلغ المطلوب</th>
                    <th className="px-6 py-3 font-semibold">حالة الدفع بالخزينة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentInvoices.map((inv) => (
                    <tr key={inv.id}>
                      <td className="px-6 py-4 font-mono font-medium text-slate-500">#{inv.id}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{inv.classGroupName}</td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{inv.dueDate}</td>
                      <td className="px-6 py-4 font-bold text-slate-700 font-mono">{inv.amount} ج.م</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {inv.status === 'paid' ? '✓ مدفوعة بالكامل بالسنتر' : '● معلقة (يرجى دفعها بالسنتر)'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {studentInvoices.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-400">لا توجد مطالبات أو فواتير مسجلة لابنكم.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
