import React, { useState } from 'react';
import { Transaction, Student, Teacher, QuizSubmission, AttendanceRecord, AppSettings } from '../types';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  Legend 
} from 'recharts';
import { 
  TrendingUp, 
  Award, 
  Clock, 
  Star, 
  Users, 
  ArrowUpRight, 
  TrendingDown, 
  DollarSign, 
  Percent, 
  Activity, 
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle,
  Printer
} from 'lucide-react';
import { exportToPDF } from '../utils/pdfExport';

interface ReportsManagerProps {
  transactions: Transaction[];
  students: Student[];
  teachers: Teacher[];
  submissions: QuizSubmission[];
  attendance: AttendanceRecord[];
  settings?: AppSettings;
}

export const ReportsManager: React.FC<ReportsManagerProps> = ({
  transactions,
  students,
  teachers,
  submissions,
  attendance,
  settings,
}) => {
  // Chart toggles
  const [financialChartType, setFinancialChartType] = useState<'area' | 'line' | 'bar'>('area');
  const [attendanceChartType, setAttendanceChartType] = useState<'bar-group' | 'line-time'>('bar-group');

  const handleExportEvaluationPDF = () => {
    const headers = ['اسم الطالب', 'اسم الاختبار المنجز', 'الدرجة المحققة', 'النسبة المئوية', 'حالة الطالب'];
    const rows = submissions.map(sub => {
      const percentage = ((sub.score / sub.totalPoints) * 100).toFixed(0);
      const isExcellent = Number(percentage) >= 85;
      const isPassed = Number(percentage) >= 50;
      const statusStr = isExcellent ? 'متفوق 🏆' : isPassed ? 'ناجح' : 'ضعيف (متابعة)';

      return [
        sub.studentName,
        sub.quizTitle,
        `${sub.score} / ${sub.totalPoints}`,
        `${percentage}%`,
        statusStr
      ];
    });

    const averagePercentage = submissions.length > 0 
      ? Math.round(submissions.reduce((sum, s) => sum + (s.score / s.totalPoints) * 100, 0) / submissions.length)
      : 0;

    const excellentCount = submissions.filter(s => ((s.score / s.totalPoints) * 100) >= 85).length;
    const strugglingCount = submissions.filter(s => ((s.score / s.totalPoints) * 100) < 50).length;

    exportToPDF({
      title: 'تقرير كشف التقييم والتقدم الدراسي للطلاب بالسنتر',
      headers,
      rows,
      summaryCards: [
        { title: 'إجمالي الاختبارات المصححة', value: `${submissions.length} ورقة`, color: '#1e3a8a' },
        { title: 'متوسط درجات الطلاب', value: `${averagePercentage}%`, color: '#3b82f6' },
        { title: 'الطلاب المتفوقين (>= 85%)', value: `${excellentCount} طلاب`, color: '#10b981' },
        { title: 'الطلاب المتعثرين (< 50%)', value: `${strugglingCount} طلاب`, color: '#ef4444' }
      ]
    });
  };

  // 1. Calculate dynamic statistics
  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  const activeExamsCount = submissions.length;

  // Global attendance calculation
  let globalPresent = 0;
  let globalTotal = 0;
  attendance.forEach((record) => {
    record.records.forEach((r) => {
      globalTotal += 1;
      if (r.status === 'present' || r.status === 'excused') {
        globalPresent += 1;
      }
    });
  });
  const globalAttendanceRate = globalTotal > 0 ? Math.round((globalPresent / globalTotal) * 100) : 92;

  // 2. Financial transactions data processing
  const txByDateMap: { [date: string]: { income: number; expense: number } } = {};
  transactions.forEach((tx) => {
    const d = tx.date;
    if (!txByDateMap[d]) {
      txByDateMap[d] = { income: 0, expense: 0 };
    }
    if (tx.type === 'income') {
      txByDateMap[d].income += tx.amount;
    } else {
      txByDateMap[d].expense += tx.amount;
    }
  });

  const chartData = Object.keys(txByDateMap)
    .sort()
    .map((date) => ({
      name: date.substring(5), // showing MM-DD
      'الواردات': txByDateMap[date].income,
      'المصروفات': txByDateMap[date].expense,
      'صافي الأرباح': txByDateMap[date].income - txByDateMap[date].expense,
    }));

  const defaultChartData = [
    { name: '06-25', 'الواردات': 1200, 'المصروفات': 800, 'صافي الأرباح': 400 },
    { name: '06-26', 'الواردات': 1800, 'المصروفات': 950, 'صافي الأرباح': 850 },
    { name: '06-27', 'الواردات': 1500, 'المصروفات': 1100, 'صافي الأرباح': 400 },
    { name: '06-28', 'الواردات': 2200, 'المصروفات': 1400, 'صافي الأرباح': 800 },
    { name: '06-29', 'الواردات': 3400, 'المصروفات': 1200, 'صافي الأرباح': 2200 },
    { name: '06-30', 'الواردات': 2800, 'المصروفات': 1900, 'صافي الأرباح': 900 },
    { name: '07-01', 'الواردات': 4200, 'المصروفات': 2000, 'صافي الأرباح': 2200 },
  ];

  const finalChartData = chartData.length > 0 ? chartData : defaultChartData;

  // 3. Attendance by group processing
  const attendanceByGroupMap: { [groupName: string]: { present: number; total: number } } = {};
  attendance.forEach((record) => {
    const gName = record.classGroupName;
    if (!attendanceByGroupMap[gName]) {
      attendanceByGroupMap[gName] = { present: 0, total: 0 };
    }
    record.records.forEach((r) => {
      attendanceByGroupMap[gName].total += 1;
      if (r.status === 'present' || r.status === 'excused') {
        attendanceByGroupMap[gName].present += 1;
      }
    });
  });

  const groupAttendanceChartData = Object.keys(attendanceByGroupMap).map((gName) => {
    const data = attendanceByGroupMap[gName];
    const percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 100;
    return {
      name: gName,
      'نسبة الحضور': percentage,
    };
  });

  const defaultGroupAttendanceChartData = [
    { name: 'مجموعة الصف الأول', 'نسبة الحضور': 94 },
    { name: 'مجموعة الصف الثاني', 'نسبة الحضور': 89 },
    { name: 'مجموعة الصف الثالث', 'نسبة الحضور': 95 },
    { name: 'مجموعة الكيمياء ب', 'نسبة الحضور': 87 },
  ];

  const finalGroupAttendanceChartData = groupAttendanceChartData.length > 0 ? groupAttendanceChartData : defaultGroupAttendanceChartData;

  // 4. Attendance over time processing
  const attendanceByDateMap: { [date: string]: { present: number; total: number } } = {};
  attendance.forEach((record) => {
    const d = record.date;
    if (!attendanceByDateMap[d]) {
      attendanceByDateMap[d] = { present: 0, total: 0 };
    }
    record.records.forEach((r) => {
      attendanceByDateMap[d].total += 1;
      if (r.status === 'present' || r.status === 'excused') {
        attendanceByDateMap[d].present += 1;
      }
    });
  });

  const timeAttendanceChartData = Object.keys(attendanceByDateMap)
    .sort()
    .map((date) => {
      const data = attendanceByDateMap[date];
      const percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 100;
      return {
        name: date.substring(5), // MM-DD
        'معدل الحضور اليومي': percentage,
      };
    });

  const defaultTimeAttendanceChartData = [
    { name: '06-25', 'معدل الحضور اليومي': 92 },
    { name: '06-26', 'معدل الحضور اليومي': 95 },
    { name: '06-27', 'معدل الحضور اليومي': 88 },
    { name: '06-28', 'معدل الحضور اليومي': 90 },
    { name: '06-29', 'معدل الحضور اليومي': 94 },
    { name: '06-30', 'معدل الحضور اليومي': 92 },
    { name: '07-01', 'معدل الحضور اليومي': 93 },
  ];

  const finalTimeAttendanceChartData = timeAttendanceChartData.length > 0 ? timeAttendanceChartData : defaultTimeAttendanceChartData;

  const showTotalStudents = settings?.showTotalStudents !== false;
  const showTotalTeachers = settings?.showTotalTeachers !== false;
  const showTotalExams = settings?.showTotalExams !== false;
  const showAttendanceRate = settings?.showAttendanceRate !== false;
  const showFinancialsChart = settings?.showFinancialsChart !== false;
  const showAttendanceChart = settings?.showAttendanceChart !== false;
  const showTopTeachers = settings?.showTopTeachers !== false;
  const showStudentProgress = settings?.showStudentProgress !== false;

  const showStatsGrid = showTotalStudents || showTotalTeachers || showTotalExams || showAttendanceRate;

  // Custom tooltips in Arabic
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl border border-slate-800 text-xs font-sans text-right space-y-1.5">
          <p className="font-extrabold border-b border-slate-800 pb-1.5 mb-1.5 text-slate-300">{`التاريخ: ${label}`}</p>
          {payload.map((pld: any) => (
            <div key={pld.name} className="flex items-center gap-4 justify-between">
              <span className="font-mono font-bold text-slate-100">{pld.value.toLocaleString()} ج.م</span>
              <span style={{ color: pld.stroke || pld.fill }} className="font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: pld.stroke || pld.fill }} />
                {pld.name}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const CustomAttendanceTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xl border border-slate-800 text-xs font-sans text-right space-y-1.5">
          <p className="font-extrabold border-b border-slate-800 pb-1.5 mb-1.5 text-slate-300">{`المجال: ${label}`}</p>
          {payload.map((pld: any) => (
            <div key={pld.name} className="flex items-center gap-4 justify-between">
              <span className="font-mono font-bold text-emerald-400">{pld.value}%</span>
              <span style={{ color: pld.stroke || pld.fill }} className="font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: pld.stroke || pld.fill }} />
                {pld.name}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 text-right">
      {/* 4 Stats Grid */}
      {showStatsGrid && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {showTotalStudents && (
            <div className="bg-white border-t-4 border-t-blue-800 border-x border-b border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm transition-all hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-800 shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-bold">إجمالي طلاب السنتر</span>
                <span className="text-md font-extrabold text-slate-900">{totalStudents} طلاب</span>
              </div>
            </div>
          )}

          {showTotalTeachers && (
            <div className="bg-white border-t-4 border-t-indigo-700 border-x border-b border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm transition-all hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-700 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-bold">المدرسين النشطين</span>
                <span className="text-md font-extrabold text-slate-900">{totalTeachers} مدرسين</span>
              </div>
            </div>
          )}

          {showTotalExams && (
            <div className="bg-white border-t-4 border-t-amber-500 border-x border-b border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm transition-all hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-bold">أوراق الإجابات المصححة</span>
                <span className="text-md font-extrabold text-slate-900">{activeExamsCount} اختبارات</span>
              </div>
            </div>
          )}

          {showAttendanceRate && (
            <div className="bg-white border-t-4 border-t-emerald-600 border-x border-b border-slate-200 rounded-xl p-4 flex items-center gap-3 shadow-sm transition-all hover:shadow-md">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-bold">معدل الانضباط الدراسي</span>
                <span className="text-md font-extrabold text-emerald-700">{globalAttendanceRate}% حضور</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Charts Grid */}
      {(showFinancialsChart || showAttendanceChart) && (
        <div className={`grid grid-cols-1 ${showFinancialsChart && showAttendanceChart ? 'lg:grid-cols-2' : 'lg:grid-cols-1'} gap-6`}>
          
          {/* Card 1: Interactive Financial Chart */}
          {showFinancialsChart && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      تحليلات الإيرادات وصافي الأرباح
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1">تتبع الواردات، المصاريف وهامش الأرباح التراكمي في السنتر</p>
                  </div>

                  {/* Chart Toggle Buttons */}
                  <div className="flex bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
                    <button
                      onClick={() => setFinancialChartType('area')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        financialChartType === 'area'
                          ? 'bg-white text-blue-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      مساحة ممتلئة
                    </button>
                    <button
                      onClick={() => setFinancialChartType('line')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        financialChartType === 'line'
                          ? 'bg-white text-blue-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      مخطط خطي
                    </button>
                    <button
                      onClick={() => setFinancialChartType('bar')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        financialChartType === 'bar'
                          ? 'bg-white text-blue-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      أعمدة متجاورة
                    </button>
                  </div>
                </div>

                <div className="h-72 text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    {financialChartType === 'area' ? (
                      <AreaChart data={finalChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px' }} />
                        <Area type="monotone" name="الواردات" dataKey="الواردات" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorIncome)" />
                        <Area type="monotone" name="المصروفات" dataKey="المصروفات" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                        <Area type="monotone" name="صافي الأرباح" dataKey="صافي الأرباح" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorNet)" />
                      </AreaChart>
                    ) : financialChartType === 'line' ? (
                      <LineChart data={finalChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px' }} />
                        <Line type="monotone" name="الواردات" dataKey="الواردات" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                        <Line type="monotone" name="المصروفات" dataKey="المصروفات" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }} />
                        <Line type="monotone" name="صافي الأرباح" dataKey="صافي الأرباح" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    ) : (
                      <BarChart data={finalChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px' }} />
                        <Bar name="الواردات" dataKey="الواردات" fill="#10b981" radius={[4, 4, 0, 0]} />
                        <Bar name="المصروفات" dataKey="المصروفات" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        <Bar name="صافي الأرباح" dataKey="صافي الأرباح" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
                    ✓
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-800 font-bold block">التدفق المالي العام</span>
                    <span className="text-[11px] text-slate-700">السنتر يسجل نمواً إيجابياً وتوازناً في المصروفات التشغيلية.</span>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>
            </div>
          )}

          {/* Card 2: Interactive Attendance Percentage Chart */}
          {showAttendanceChart && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-indigo-700" />
                      معدلات ونسب الحضور والانضباط
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1">عرض نسب الحضور حسب المجموعات الدراسية أو الجدول الزمني</p>
                  </div>

                  {/* Attendance Chart Toggle */}
                  <div className="flex bg-slate-100 p-1 rounded-xl text-[10px] font-bold">
                    <button
                      onClick={() => setAttendanceChartType('bar-group')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        attendanceChartType === 'bar-group'
                          ? 'bg-white text-blue-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      حسب المجموعة (أعمدة)
                    </button>
                    <button
                      onClick={() => setAttendanceChartType('line-time')}
                      className={`px-2.5 py-1 rounded-lg transition-all ${
                        attendanceChartType === 'line-time'
                          ? 'bg-white text-blue-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      النسبة اليومية (خطي)
                    </button>
                  </div>
                </div>

                <div className="h-72 text-xs font-mono">
                  <ResponsiveContainer width="100%" height="100%">
                    {attendanceChartType === 'bar-group' ? (
                      <BarChart data={finalGroupAttendanceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                        <Tooltip content={<CustomAttendanceTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px' }} />
                        <Bar name="نسبة الحضور" dataKey="نسبة الحضور" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={45}>
                          {/* Optional customized coloring can go here */}
                        </Bar>
                      </BarChart>
                    ) : (
                      <LineChart data={finalTimeAttendanceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                        <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} domain={[60, 100]} tickFormatter={(val) => `${val}%`} />
                        <Tooltip content={<CustomAttendanceTooltip />} />
                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '15px' }} />
                        <Line type="monotone" name="معدل الحضور اليومي" dataKey="معدل الحضور اليومي" stroke="#06b6d4" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} />
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
                    %
                  </div>
                  <div>
                    <span className="text-[10px] text-indigo-800 font-bold block">ملاحظة الانضباط</span>
                    <span className="text-[11px] text-slate-700">الصف الثالث ومجموعات الفيزياء تسجل أعلى نسبة انضباط في الحضور هذا الأسبوع.</span>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-indigo-600 shrink-0" />
              </div>
            </div>
          )}

        </div>
      )}

      {/* Materials and Teachers / Evaluation progress row */}
      {(showTopTeachers || showStudentProgress) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Right: Best Teachers / Top Stats */}
          {showTopTeachers && (
            <div className={`bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between ${showStudentProgress ? 'lg:col-span-1' : 'lg:col-span-3'}`}>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm mb-1">المواد والمدرسين الأكثر طلباً</h3>
                <p className="text-[10px] text-slate-500 mb-4">تصنيف المدرسين الحاصلين على أعلى تقييمات من الطلاب والمشرفين بالمركز</p>

                <div className="space-y-4">
                  {teachers.map((t, idx) => (
                    <div key={t.id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs">
                          #{idx + 1}
                        </div>
                        <div>
                          <span className="font-bold text-slate-800 text-xs block">{t.name}</span>
                          <span className="text-[9px] text-indigo-600 font-bold">{t.subject}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{t.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                  {teachers.length === 0 && (
                    <p className="text-xs text-slate-400 text-center py-4">لا يوجد مدرسين مسجلين حالياً</p>
                  )}
                </div>
              </div>

              <div className="bg-blue-50/60 p-3 rounded-xl border border-blue-100 mt-4 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-blue-700 block">المادة الأكثر طلباً هذا الشهر</span>
                  <span className="text-xs font-bold text-blue-900">الفيزياء والرياضيات للثانوية</span>
                </div>
                <ArrowUpRight className="w-5 h-5 text-blue-600 shrink-0" />
              </div>
            </div>
          )}

          {/* Left: Student quiz submissions */}
          {showStudentProgress && (
            <div className={`bg-white border border-slate-200 rounded-2xl p-6 shadow-sm ${showTopTeachers ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm mb-1">سجل التقييم والتقدم الدراسي للطلاب</h3>
                  <p className="text-[10px] text-slate-500">كشف مرجعي بدرجات الطلاب المحققة في الاختبارات الإلكترونية لمتابعة مستويات التحصيل</p>
                </div>
                <button
                  onClick={handleExportEvaluationPDF}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition-all border border-rose-200 self-end sm:self-auto"
                >
                  <Printer className="w-3.5 h-3.5" />
                  تصدير التقييمات كـ PDF 📄
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 font-semibold">اسم الطالب</th>
                      <th className="px-6 py-3 font-semibold">اسم الاختبار المنجز</th>
                      <th className="px-6 py-3 font-semibold text-center">الدرجة المحققة</th>
                      <th className="px-6 py-3 font-semibold text-center">النسبة المئوية</th>
                      <th className="px-6 py-3 font-semibold text-center">حالة الطالب</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {submissions.map((sub) => {
                      const percentage = ((sub.score / sub.totalPoints) * 100).toFixed(0);
                      const isExcellent = Number(percentage) >= 85;
                      const isPassed = Number(percentage) >= 50;

                      return (
                        <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-800">{sub.studentName}</td>
                          <td className="px-6 py-4 font-medium text-slate-600">{sub.quizTitle}</td>
                          <td className="px-6 py-4 text-center font-mono font-bold text-slate-700">
                            {sub.score} / {sub.totalPoints}
                          </td>
                          <td className="px-6 py-4 text-center font-mono font-bold">
                            <span className={`${
                              isExcellent ? 'text-emerald-600' : isPassed ? 'text-blue-600' : 'text-red-500'
                            }`}>
                              {percentage}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              isExcellent 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : isPassed 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {isExcellent ? 'متفوق 🏆' : isPassed ? 'ناجح' : 'ضعيف (بحاجة لمتابعة)'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {submissions.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-6 text-slate-400 font-bold">
                          لا يوجد تقييمات أو تسليمات مسجلة بعد
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
