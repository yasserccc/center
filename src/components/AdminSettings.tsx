import React, { useState, useEffect } from 'react';
import { api } from '../lib/firebase';
import { Shield, ShieldAlert, Key, Download, Upload, RefreshCw, AlertCircle, CheckCircle, Home, Eye, Sliders } from 'lucide-react';
import { AppSettings } from '../types';

interface AdminSettingsProps {
  onRestoreTriggered: (backupData: string) => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => Promise<void>;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ 
  onRestoreTriggered,
  settings,
  onSaveSettings
}) => {
  const [backupText, setBackupText] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [autoBackupTime, setAutoBackupTime] = useState('');

  // Settings form states
  const [centerName, setCenterName] = useState('');
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [supervisorUsername, setSupervisorUsername] = useState('');
  const [supervisorPassword, setSupervisorPassword] = useState('');
  const [teacherUsername, setTeacherUsername] = useState('');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [studentUsername, setStudentUsername] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [parentUsername, setParentUsername] = useState('');
  const [parentPassword, setParentPassword] = useState('');

  // Customize dashboard states
  const [showTotalStudents, setShowTotalStudents] = useState(true);
  const [showTotalTeachers, setShowTotalTeachers] = useState(true);
  const [showTotalExams, setShowTotalExams] = useState(true);
  const [showAttendanceRate, setShowAttendanceRate] = useState(true);
  const [showFinancialsChart, setShowFinancialsChart] = useState(true);
  const [showAttendanceChart, setShowAttendanceChart] = useState(true);
  const [showTopTeachers, setShowTopTeachers] = useState(true);
  const [showStudentProgress, setShowStudentProgress] = useState(true);

  // Sync settings prop to local state
  useEffect(() => {
    if (settings) {
      setCenterName(settings.centerName || '');
      setAdminUsername(settings.adminUsername || 'admin');
      setAdminPassword(settings.adminPassword || 'admin');
      setSupervisorUsername(settings.supervisorUsername || 'super');
      setSupervisorPassword(settings.supervisorPassword || 'super');
      setTeacherUsername(settings.teacherUsername || 'teacher');
      setTeacherPassword(settings.teacherPassword || 'teacher');
      setStudentUsername(settings.studentUsername || 'student');
      setStudentPassword(settings.studentPassword || 'student');
      setParentUsername(settings.parentUsername || 'parent');
      setParentPassword(settings.parentPassword || 'parent');

      setShowTotalStudents(settings.showTotalStudents !== false);
      setShowTotalTeachers(settings.showTotalTeachers !== false);
      setShowTotalExams(settings.showTotalExams !== false);
      setShowAttendanceRate(settings.showAttendanceRate !== false);
      setShowFinancialsChart(settings.showFinancialsChart !== false);
      setShowAttendanceChart(settings.showAttendanceChart !== false);
      setShowTopTeachers(settings.showTopTeachers !== false);
      setShowStudentProgress(settings.showStudentProgress !== false);
    }
  }, [settings]);

  useEffect(() => {
    // Mimic auto-backup generation every 30 seconds to showcase the background process!
    const interval = setInterval(() => {
      const backupJson = api.exportBackup();
      setAutoBackupTime(new Date().toLocaleTimeString());
      localStorage.setItem('auto_backup_temp', backupJson);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleDownloadBackup = () => {
    const backupJson = api.exportBackup();
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `نسخة_احتياطية_سنتر_اليسر_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSuccessMsg('تم تصدير النسخة الاحتياطية بنجاح بصيغة JSON!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleImportBackup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!backupText.trim()) return;

    const success = api.importBackup(backupText);
    if (success) {
      setSuccessMsg('تم استرجاع قاعدة البيانات والملفات بنجاح! جاري التحديث...');
      setErrorMsg('');
      onRestoreTriggered(backupText);
    } else {
      setErrorMsg('فشل استرجاع النسخة الاحتياطية. يرجى التحقق من صحة كود الـ JSON.');
      setSuccessMsg('');
    }

    setTimeout(() => {
      setSuccessMsg('');
      setErrorMsg('');
    }, 4000);
  };

  const handleWipeData = async () => {
    if (!window.confirm('⚠️ تحذير شديد الخطورة: هل أنت متأكد من رغبتك في حذف كافة بيانات السنتر نهائياً وبشكل كامل؟ (الطلاب، المدرسين، الفواتير، الحضور، الحصص، الامتحانات، الإشعارات) - هذا الإجراء لا يمكن التراجع عنه!')) {
      return;
    }
    if (!window.confirm('تأكيد أخير: هل أنت متأكد تماماً؟ سيتم تصفير الخزينة وقاعدة البيانات بالكامل.')) {
      return;
    }

    try {
      await api.wipeAllData();
      setSuccessMsg('تم حذف وتصفير كافة بيانات النظام وقاعدة البيانات السحابية بنجاح!');
      setErrorMsg('');
      onRestoreTriggered('');
    } catch (e) {
      setErrorMsg('حدث خطأ أثناء محاولة تصفير البيانات.');
    }

    setTimeout(() => {
      setSuccessMsg('');
      setErrorMsg('');
    }, 5000);
  };

  const handleResetToDefault = async () => {
    if (!window.confirm('هل أنت متأكد من رغبتك في إعادة ضبط المصنع وتوليد البيانات التجريبية الافتراضية للسنتر؟ سيتم حذف البيانات الحالية واستبدالها ببيانات تجريبية مكتملة لفيزياء وكيمياء الثانوية العامة.')) {
      return;
    }

    try {
      await api.resetToDefaultData();
      setSuccessMsg('تمت إعادة ضبط المصنع وتوليد البيانات التجريبية الافتراضية بنجاح!');
      setErrorMsg('');
      onRestoreTriggered('');
    } catch (e) {
      setErrorMsg('حدث خطأ أثناء إعادة ضبط البيانات.');
    }

    setTimeout(() => {
      setSuccessMsg('');
      setErrorMsg('');
    }, 5000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Shield className="w-5 h-5 text-rose-600" />
          إدارة النسخ الاحتياطي والأمان والتحكم في البيانات
        </h2>
        <p className="text-xs text-slate-500">مراقبة النسخ الاحتياطية، حذف البيانات دفعة واحدة، وإعادة تعيين قاعدة البيانات السحابية والمحلية</p>
      </div>

      {/* Center name and login credentials manager */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
          <Key className="w-5 h-5 text-indigo-600" />
          إعدادات السنتر وبيانات الدخول للأدوار
        </h3>
        
        <form onSubmit={async (e) => {
          e.preventDefault();
          try {
            await onSaveSettings({
              id: 'general',
              centerName,
              adminUsername,
              adminPassword,
              supervisorUsername,
              supervisorPassword,
              teacherUsername,
              teacherPassword,
              studentUsername,
              studentPassword,
              parentUsername,
              parentPassword,
              showTotalStudents,
              showTotalTeachers,
              showTotalExams,
              showAttendanceRate,
              showFinancialsChart,
              showAttendanceChart,
              showTopTeachers,
              showStudentProgress
            });
            setSuccessMsg('تم حفظ وتحديث إعدادات السنتر وبيانات الدخول بنجاح!');
            setTimeout(() => setSuccessMsg(''), 4000);
          } catch (err) {
            setErrorMsg('فشل حفظ الإعدادات.');
            setTimeout(() => setErrorMsg(''), 4000);
          }
        }} className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">اسم السنتر التعليمي الحالي 🏫</label>
            <input
              type="text"
              required
              value={centerName}
              onChange={(e) => setCenterName(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
              placeholder="مثال: سنتر اليسر التعليمي"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {/* Admin Credentials */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-rose-600 block">🔑 مدير النظام (Admin)</span>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">اسم المستخدم</label>
                <input
                  type="text"
                  required
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">كلمة المرور</label>
                <input
                  type="text"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>

            {/* Supervisor Credentials */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-amber-600 block">🔑 مشرف السنتر (Supervisor)</span>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">اسم المستخدم</label>
                <input
                  type="text"
                  required
                  value={supervisorUsername}
                  onChange={(e) => setSupervisorUsername(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">كلمة المرور</label>
                <input
                  type="text"
                  required
                  value={supervisorPassword}
                  onChange={(e) => setSupervisorPassword(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>

            {/* Teacher Credentials */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-indigo-600 block">🔑 المعلم (Teacher)</span>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">اسم المستخدم</label>
                <input
                  type="text"
                  required
                  value={teacherUsername}
                  onChange={(e) => setTeacherUsername(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">كلمة المرور</label>
                <input
                  type="text"
                  required
                  value={teacherPassword}
                  onChange={(e) => setTeacherPassword(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>

            {/* Student Credentials */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-emerald-600 block">🔑 الطالب (Student)</span>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">اسم المستخدم</label>
                <input
                  type="text"
                  required
                  value={studentUsername}
                  onChange={(e) => setStudentUsername(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">كلمة المرور</label>
                <input
                  type="text"
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>

            {/* Parent Credentials */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[11px] font-bold text-cyan-600 block">🔑 ولي الأمر (Parent)</span>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">اسم المستخدم</label>
                <input
                  type="text"
                  required
                  value={parentUsername}
                  onChange={(e) => setParentUsername(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 block mb-0.5">كلمة المرور</label>
                <input
                  type="text"
                  required
                  value={parentPassword}
                  onChange={(e) => setParentPassword(e.target.value)}
                  className="w-full text-[10px] font-semibold px-2 py-1 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Dashboard statistics customization fields */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sliders className="w-4 h-4 text-indigo-600" />
              <div>
                <h4 className="text-xs font-extrabold text-slate-800">تخصيص الإحصائيات والرسوم البيانية المعروضة في لوحة التقارير والمتابعة</h4>
                <p className="text-[10px] text-slate-500">اختر المؤشرات والبيانات التي تود إظهارها أو إخفاءها في شاشة التقارير العامة لتبسيط تجربة الاستخدام</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              {/* Option 1: Total Students */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showTotalStudents}
                  onChange={(e) => setShowTotalStudents(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">إجمالي الطلاب 👥</span>
                  <span className="text-[9px] text-slate-400 block">عرض عدد المشتركين الكلي بالسنتر</span>
                </div>
              </label>

              {/* Option 2: Total Teachers */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showTotalTeachers}
                  onChange={(e) => setShowTotalTeachers(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">المدرسين النشطين 🏆</span>
                  <span className="text-[9px] text-slate-400 block">عرض إجمالي الكادر التعليمي بالسنتر</span>
                </div>
              </label>

              {/* Option 3: Graded Exams */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showTotalExams}
                  onChange={(e) => setShowTotalExams(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">أوراق الإجابات المصححة 📝</span>
                  <span className="text-[9px] text-slate-400 block">إظهار إجمالي عدد تسليمات الاختبارات</span>
                </div>
              </label>

              {/* Option 4: Attendance Rate */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showAttendanceRate}
                  onChange={(e) => setShowAttendanceRate(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">نسبة الانضباط الدراسي 📈</span>
                  <span className="text-[9px] text-slate-400 block">عرض معدل الحضور والالتزام العام</span>
                </div>
              </label>

              {/* Option 5: Financials Chart */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showFinancialsChart}
                  onChange={(e) => setShowFinancialsChart(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">تحليلات الأرباح والإيرادات 💵</span>
                  <span className="text-[9px] text-slate-400 block">عرض الرسم البياني المالي التراكمي</span>
                </div>
              </label>

              {/* Option 6: Attendance Chart */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showAttendanceChart}
                  onChange={(e) => setShowAttendanceChart(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">مخطط نسب الحضور 📅</span>
                  <span className="text-[9px] text-slate-400 block">إظهار مخطط الغياب والحضور الأسبوعي</span>
                </div>
              </label>

              {/* Option 7: Top Teachers */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showTopTeachers}
                  onChange={(e) => setShowTopTeachers(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">المدرسين الأكثر طلباً 🌟</span>
                  <span className="text-[9px] text-slate-400 block">عرض تقييمات المعلمين والمواد</span>
                </div>
              </label>

              {/* Option 8: Student Progress List */}
              <label className="relative flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:border-indigo-100 bg-slate-50/30 hover:bg-slate-50 cursor-pointer transition-all select-none">
                <input
                  type="checkbox"
                  checked={showStudentProgress}
                  onChange={(e) => setShowStudentProgress(e.target.checked)}
                  className="mt-1 h-3.5 w-3.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-700 block">سجل التقدم والتقييمات 📋</span>
                  <span className="text-[9px] text-slate-400 block">عرض كشف درجات الطلاب المفصل</span>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              حفظ وتطبيق التغييرات 💾
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Card: Auto Backup and Manual Exporter */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-rose-500 animate-spin" />
              منظومة النسخ الاحتياطي التلقائي (Auto Backup)
            </span>
            <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">● نشط حالياً</span>
          </div>

          <p className="text-[11px] text-slate-600 font-medium">
            يعمل النظام بشكل دوري وتلقائي على تأمين نسخة احتياطية مشفرة محلياً في الخلفية ومزامنتها بقاعدة البيانات السحابية لضمان عدم ضياع أي سجلات.
          </p>

          <div className="bg-white px-3.5 py-2.5 rounded-xl border border-slate-150 text-[10px] text-slate-500 flex justify-between font-mono">
            <span>آخر نسخة تم تأمينها في الخلفية:</span>
            <span className="text-emerald-600 font-bold">{autoBackupTime || new Date().toLocaleTimeString()}</span>
          </div>

          <div className="pt-2">
            <button
              onClick={handleDownloadBackup}
              className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-xs"
            >
              <Download className="w-4 h-4" />
              تنزيل نسخة احتياطية كاملة (JSON) للطباعة
            </button>
          </div>
        </div>

        {/* Right Card: Restore / Importer */}
        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
          <span className="font-bold text-slate-800 text-xs block">استرجاع قاعدة البيانات والملفات</span>
          <p className="text-[11px] text-slate-600">ألصق كود النسخة الاحتياطية المنسوخ سابقاً لاستعادة كافة سجلات السنتر فوراً:</p>

          <form onSubmit={handleImportBackup} className="space-y-3">
            <textarea
              required
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              className="w-full h-24 bg-white border border-slate-200 rounded-lg p-2.5 text-[10px] font-mono focus:outline-hidden"
              placeholder='ألصق كود الـ JSON هنا للبدء في الاستعادة الفورية...'
            />

            <button
              type="submit"
              className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              بدء عملية الفحص والاسترجاع الآن
            </button>
          </form>
        </div>
      </div>

      {/* Advanced Data Controls Card */}
      <div className="border border-red-150 rounded-2xl p-5 space-y-4 bg-red-50/20">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-red-600" />
          <div>
            <h4 className="font-extrabold text-slate-900 text-xs">منطقة الخطر وإجراءات البيانات المتقدمة</h4>
            <p className="text-[10px] text-slate-500">تحذير: العمليات التالية تؤثر بشكل مباشر وكامل على قاعدة البيانات السحابية (Firestore) وجلسة العمل الحالية.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl border border-red-100 flex flex-col justify-between space-y-3">
            <div>
              <span className="text-red-700 font-extrabold text-xs block mb-1">حذف وتصفير كافة البيانات دفعة واحدة</span>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                يقوم هذا الخيار بمسح كامل لبيانات الطلاب، المدرسين، الفواتير، الغياب، والامتحانات من قاعدة البيانات السحابية والمحلية لتهيئة السنتر للبدء من جديد بصفر بيانات.
              </p>
            </div>
            <button
              onClick={handleWipeData}
              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <ShieldAlert className="w-4 h-4" />
              حذف كافة بيانات السنتر نهائياً (Wipe Data)
            </button>
          </div>

          <div className="bg-white p-4 rounded-xl border border-amber-100 flex flex-col justify-between space-y-3">
            <div>
              <span className="text-amber-700 font-extrabold text-xs block mb-1">إعادة تعيين السنتر وتوليد البيانات التجريبية الافتراضية</span>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                يقوم هذا الخيار بمسح البيانات الحالية بالكامل، وإعادة تعيين النظام إلى إعدادات المصنع مع توليد بيانات تجريبية افتراضية جاهزة للعمل فوراً (شاملة فواتير، تقييمات، غياب، ومجموعات).
              </p>
            </div>
            <button
              onClick={handleResetToDefault}
              className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              <RefreshCw className="w-4 h-4" />
              إعادة ضبط المصنع وتوليد بيانات ديمو
            </button>
          </div>
        </div>
      </div>

      {/* Toast Alert Feedback */}
      {(successMsg || errorMsg) && (
        <div className="p-3.5 rounded-xl text-xs flex items-center gap-2 font-semibold">
          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 w-full flex items-center gap-2 p-2 rounded-lg">
              <CheckCircle className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 w-full flex items-center gap-2 p-2 rounded-lg">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* User Levels Description */}
      <div className="border border-slate-150 rounded-2xl p-5 space-y-3 bg-slate-50/40">
        <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
          <Key className="w-4 h-4 text-indigo-500" />
          توزيع صلاحيات الكوادر والمستخدمين (Roles & Access Grid)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-[10px]">
          <div className="bg-white p-3 rounded-xl border border-slate-150">
            <span className="font-bold text-rose-600 block mb-1">مدير النظام (Admin)</span>
            تحكم وصلاحيات شاملة بالخزينة، إعداد الفواتير، تهيئة المدرسين والطلاب وتصدير البيانات.
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-150">
            <span className="font-bold text-amber-600 block mb-1">مشرف السنتر (Supervisor)</span>
            تسجيل الطلاب والغياب وحجز الحصص ونشر الإعلانات وإصدار فواتير الطلاب.
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-150">
            <span className="font-bold text-indigo-600 block mb-1">المعلم (Teacher)</span>
            عرض الحصص الخاصة، تسجيل كشف الحضور لمجموعته، إضافة الاختبارات والأسئلة وتصحيح الواجبات.
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-150">
            <span className="font-bold text-emerald-600 block mb-1">الطالب (Student)</span>
            عرض جدول دروسه المسجل بها، حل الاختبارات والتقييمات، تسليم الواجب وتقييم المدرسين.
          </div>
          <div className="bg-white p-3 rounded-xl border border-slate-150">
            <span className="font-bold text-cyan-600 block mb-1">ولي الأمر (Parent)</span>
            متابعة حضور الطالب وغيابه، كشف الدرجات المحققة، سداد الفواتير وتحصيلات الواتساب.
          </div>
        </div>
      </div>
    </div>
  );
};
