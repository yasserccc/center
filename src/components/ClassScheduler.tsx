import React, { useState } from 'react';
import { ClassGroup, Session, Student, AttendanceRecord, Grade } from '../types';
import { Calendar, Plus, Clock, MapPin, User, Check, X, AlertTriangle, Users, ClipboardCheck, CalendarDays, Search } from 'lucide-react';

interface ClassSchedulerProps {
  classGroups: ClassGroup[];
  sessions: Session[];
  students: Student[];
  attendance: AttendanceRecord[];
  allGrades?: Grade[];
  onSaveClassGroup: (group: ClassGroup) => void;
  onDeleteClassGroup: (id: string) => void;
  onSaveSession: (session: Session) => void;
  onSaveMultipleSessions?: (sessions: Session[]) => void;
  onDeleteSession: (id: string) => void;
  onSaveAttendance: (record: AttendanceRecord) => void;
  isReadOnly?: boolean;
}

const getArabicDayOfWeek = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  return days[date.getDay()];
};

export const ClassScheduler: React.FC<ClassSchedulerProps> = ({
  classGroups,
  sessions,
  students,
  attendance,
  allGrades = [],
  onSaveClassGroup,
  onDeleteClassGroup,
  onSaveSession,
  onSaveMultipleSessions,
  onDeleteSession,
  onSaveAttendance,
  isReadOnly = false,
}) => {
  const grades = allGrades.length > 0 ? allGrades.map(g => g.name) : [
    'الصف الأول الثانوي',
    'الصف الثاني الثانوي',
    'الصف الثالث الثانوي'
  ];

  const [activeTab, setActiveTab] = useState<'sessions' | 'groups'>('sessions');
  const [selectedSessionForAttendance, setSelectedSessionForAttendance] = useState<Session | null>(null);
  
  // Modals
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);

  // ClassGroup fields
  const [groupName, setGroupName] = useState('');
  const [groupSubject, setGroupSubject] = useState('');
  const [groupTeacherName, setGroupTeacherName] = useState('');
  const [groupGrade, setGroupGrade] = useState(grades[0] || 'الصف الثالث الثانوي');
  const [groupDay, setGroupDay] = useState('السبت');
  const [groupTime, setGroupTime] = useState('10:00 ص');
  const [groupRoom, setGroupRoom] = useState('قاعة ابن سينا');
  const [groupPrice, setGroupPrice] = useState(150);
  const [groupPaymentType, setGroupPaymentType] = useState<'monthly' | 'per_session'>('per_session');

  // Session fields
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [sessionDate, setSessionDate] = useState('');
  const [sessionTime, setSessionTime] = useState('');
  const [sessionRoom, setSessionRoom] = useState('');
  const [sessionType, setSessionType] = useState<'regular' | 'extra'>('regular');

  // Multi-day Group fields
  const [groupDaysList, setGroupDaysList] = useState<string[]>(['السبت']);

  // Auto-schedule Monthly states
  const [isAutoModalOpen, setIsAutoModalOpen] = useState(false);
  const [autoGroupId, setAutoGroupId] = useState<string>('all');
  const [autoYear, setAutoYear] = useState<number>(new Date().getFullYear());
  const [autoMonth, setAutoMonth] = useState<number>(new Date().getMonth() + 1);

  // Sessions list filters
  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionFilterType, setSessionFilterType] = useState<'all' | 'regular' | 'extra'>('all');
  const [sessionFilterGroup, setSessionFilterGroup] = useState<string>('all');
  const [sessionFilterStatus, setSessionFilterStatus] = useState<'all' | 'scheduled' | 'completed' | 'cancelled'>('all');

  // Active attendance state
  const [currentAttendanceList, setCurrentAttendanceList] = useState<{ [studentId: string]: 'present' | 'absent' | 'excused' }>({});
  const [currentAttendanceNotes, setCurrentAttendanceNotes] = useState<{ [studentId: string]: string }>({});

  const days = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  const handleOpenAddGroup = () => {
    setGroupName('');
    setGroupSubject('');
    setGroupTeacherName('');
    setGroupPrice(150);
    setGroupDaysList(['السبت']);
    setIsGroupModalOpen(true);
  };

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim() || !groupSubject.trim() || groupDaysList.length === 0) {
      alert('الرجاء كتابة اسم المجموعة وتحديد يوم واحد على الأقل للمجموعة.');
      return;
    }

    // Sort days to match physical order
    const sortedDays = [...groupDaysList].sort((a, b) => {
      return days.indexOf(a) - days.indexOf(b);
    });

    const groupData: ClassGroup = {
      id: 'g_' + Date.now(),
      name: groupName,
      subject: groupSubject,
      teacherId: 't1', // default fallback
      teacherName: groupTeacherName || 'مدرس خارجي',
      grade: groupGrade,
      dayOfWeek: sortedDays.join('، '),
      daysOfWeek: sortedDays,
      time: groupTime,
      room: groupRoom,
      price: Number(groupPrice),
      paymentType: groupPaymentType
    };

    onSaveClassGroup(groupData);
    setIsGroupModalOpen(false);
  };

  const handleOpenAddSession = () => {
    if (classGroups.length === 0) return alert('الرجاء تسجيل مجموعة دراسية أولاً');
    setSelectedGroupId(classGroups[0].id);
    const firstGroup = classGroups[0];
    setSessionTime(firstGroup.time);
    setSessionRoom(firstGroup.room);
    setSessionDate(new Date().toISOString().split('T')[0]);
    setIsSessionModalOpen(true);
  };

  const handleSaveSession = (e: React.FormEvent) => {
    e.preventDefault();
    const group = classGroups.find(g => g.id === selectedGroupId);
    if (!group || !sessionDate) return;

    const sessionData: Session = {
      id: 's_' + Date.now(),
      classGroupId: group.id,
      classGroupName: group.name,
      teacherId: group.teacherId,
      teacherName: group.teacherName,
      subject: group.subject,
      date: sessionDate,
      time: sessionTime || group.time,
      room: sessionRoom || group.room,
      status: 'scheduled',
      type: sessionType
    };

    onSaveSession(sessionData);
    setIsSessionModalOpen(false);
  };

  const handleOpenAttendance = (session: Session) => {
    setSelectedSessionForAttendance(session);
    
    // Find if record already exists
    const existingRecord = attendance.find(a => a.classGroupId === session.classGroupId && a.date === session.date);
    
    // Filter students belonging to this class group
    const groupStudents = students.filter(s => s.groupIds.includes(session.classGroupId));

    const initialStatus: { [id: string]: 'present' | 'absent' | 'excused' } = {};
    const initialNotes: { [id: string]: string } = {};

    groupStudents.forEach(s => {
      const match = existingRecord?.records.find(r => r.studentId === s.id);
      initialStatus[s.id] = match ? match.status : 'present';
      initialNotes[s.id] = match?.notes || '';
    });

    setCurrentAttendanceList(initialStatus);
    setCurrentAttendanceNotes(initialNotes);
  };

  const handleSaveAttendance = () => {
    if (!selectedSessionForAttendance) return;

    const groupStudents = students.filter(s => s.groupIds.includes(selectedSessionForAttendance.classGroupId));
    
    const record: AttendanceRecord = {
      id: `${selectedSessionForAttendance.classGroupId}_${selectedSessionForAttendance.date}`,
      classGroupId: selectedSessionForAttendance.classGroupId,
      classGroupName: selectedSessionForAttendance.classGroupName,
      date: selectedSessionForAttendance.date,
      records: groupStudents.map(s => ({
        studentId: s.id,
        studentName: s.name,
        status: currentAttendanceList[s.id] || 'present',
        notes: currentAttendanceNotes[s.id] || ''
      }))
    };

    onSaveAttendance(record);

    // Update session status to completed
    const updatedSession = { ...selectedSessionForAttendance, status: 'completed' as const };
    onSaveSession(updatedSession);

    setSelectedSessionForAttendance(null);
  };

  const arabicDayToNumber: { [key: string]: number } = {
    'الأحد': 0,
    'الإثنين': 1,
    'الثلاثاء': 2,
    'الأربعاء': 3,
    'الخميس': 4,
    'الجمعة': 5,
    'السبت': 6
  };

  const getMatchingDatesInMonth = (year: number, month: number, targetArabicDays: string[]): string[] => {
    const dates: string[] = [];
    const targetDayNums = targetArabicDays.map(day => arabicDayToNumber[day]).filter(n => n !== undefined);
    
    const jsMonth = month - 1; 
    const numDays = new Date(year, month, 0).getDate(); 
    
    for (let day = 1; day <= numDays; day++) {
      const d = new Date(year, jsMonth, day);
      if (targetDayNums.includes(d.getDay())) {
        const yearStr = year.toString();
        const monthStr = month.toString().padStart(2, '0');
        const dayStr = day.toString().padStart(2, '0');
        dates.push(`${yearStr}-${monthStr}-${dayStr}`);
      }
    }
    return dates;
  };

  const handleAutoSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    
    const groupsToSchedule = autoGroupId === 'all' 
      ? classGroups 
      : classGroups.filter(g => g.id === autoGroupId);
      
    if (groupsToSchedule.length === 0) {
      alert('لم يتم العثور على مجموعات لجدولتها.');
      return;
    }

    const generatedSessions: Session[] = [];
    let skippedCount = 0;

    groupsToSchedule.forEach(group => {
      const targetArabicDays = group.daysOfWeek && group.daysOfWeek.length > 0
        ? group.daysOfWeek
        : (group.dayOfWeek ? group.dayOfWeek.split('، ') : []);

      if (targetArabicDays.length === 0) return;

      const matchingDates = getMatchingDatesInMonth(autoYear, autoMonth, targetArabicDays);

      matchingDates.forEach(date => {
        const alreadyExists = sessions.some(s => s.classGroupId === group.id && s.date === date);
        if (alreadyExists) {
          skippedCount++;
        } else {
          generatedSessions.push({
            id: `s_auto_${group.id}_${date}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            classGroupId: group.id,
            classGroupName: group.name,
            teacherId: group.teacherId || 't1',
            teacherName: group.teacherName || 'مدرس خارجي',
            subject: group.subject,
            date: date,
            time: group.time,
            room: group.room,
            status: 'scheduled',
            type: 'regular'
          });
        }
      });
    });

    if (generatedSessions.length === 0) {
      alert(`لم يتم إنشاء أي حصص جديدة. جميع الحصص مجدولة بالفعل لشهر ${autoMonth}/${autoYear} (تم تخطي ${skippedCount} حصة متكررة).`);
      setIsAutoModalOpen(false);
      return;
    }

    if (onSaveMultipleSessions) {
      onSaveMultipleSessions(generatedSessions);
    } else {
      generatedSessions.forEach(sess => onSaveSession(sess));
    }

    alert(`تمت الجدولة بنجاح! تم توليد ${generatedSessions.length} حصة جديدة لشهر ${autoMonth}/${autoYear} (وتم تخطي ${skippedCount} حصة مجدولة سابقاً).`);
    setIsAutoModalOpen(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 mb-6 gap-6">
        <button
          onClick={() => { setActiveTab('sessions'); setSelectedSessionForAttendance(null); }}
          className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
            activeTab === 'sessions'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Calendar className="w-4 h-4" />
          الحصص والجدول اليومي
        </button>

        <button
          onClick={() => { setActiveTab('groups'); setSelectedSessionForAttendance(null); }}
          className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
            activeTab === 'groups'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" />
          المجموعات الثابتة والشُّعب
        </button>
      </div>

      {activeTab === 'sessions' ? (
        // Sessions Section
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">جدول الحصص الأسبوعي والإضافي</h3>
              <p className="text-[11px] text-slate-500">متابعة الحصص النشطة والمكتملة وتسجيل حضور وغياب الطلاب</p>
            </div>

            {!isReadOnly && (
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsAutoModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all shadow-xs border border-indigo-750"
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  جدولة تلقائية لشهر كامل ⚡
                </button>
                <button
                  type="button"
                  onClick={handleOpenAddSession}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-xs font-semibold transition-all shadow-xs border border-blue-950"
                >
                  <Plus className="w-3.5 h-3.5" />
                  حجز حصة إضافية/جديدة
                </button>
              </div>
            )}
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl">
              <span className="text-[10px] text-slate-500 block font-semibold">إجمالي الحصص بالجدول</span>
              <span className="text-sm font-extrabold text-blue-900">{sessions.length} حصة</span>
            </div>
            <div className="bg-emerald-50/50 border border-emerald-100 p-3 rounded-xl">
              <span className="text-[10px] text-slate-500 block font-semibold">الحصص الدورية الأسبوعية</span>
              <span className="text-sm font-extrabold text-emerald-900">{sessions.filter(s => s.type === 'regular').length} حصة</span>
            </div>
            <div className="bg-amber-50/50 border border-amber-100 p-3 rounded-xl">
              <span className="text-[10px] text-slate-500 block font-semibold">الحصص الإضافية والمراجعات</span>
              <span className="text-sm font-extrabold text-amber-900">{sessions.filter(s => s.type === 'extra').length} حصة</span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 mb-4 flex flex-wrap md:flex-nowrap gap-3 items-center">
            {/* Search input */}
            <div className="w-full md:w-1/3 relative">
              <Search className="w-3.5 h-3.5 absolute right-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={sessionSearch}
                onChange={(e) => setSessionSearch(e.target.value)}
                placeholder="بحث باسم المعلم، المادة أو المجموعة..."
                className="w-full bg-white border border-slate-200 rounded-lg pr-8 pl-3 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            {/* Type selector */}
            <div className="w-1/2 sm:w-auto">
              <select
                value={sessionFilterType}
                onChange={(e) => setSessionFilterType(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="all">كل أنواع الحصص</option>
                <option value="regular">الحصص الدورية الأسبوعية</option>
                <option value="extra">الحصص الإضافية/المراجعات</option>
              </select>
            </div>

            {/* Group selector */}
            <div className="w-1/2 sm:w-auto">
              <select
                value={sessionFilterGroup}
                onChange={(e) => setSessionFilterGroup(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="all">كل المجموعات</option>
                {classGroups.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            {/* Status selector */}
            <div className="w-full sm:w-auto">
              <select
                value={sessionFilterStatus}
                onChange={(e) => setSessionFilterStatus(e.target.value as any)}
                className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600 focus:ring-1 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="all">كل الحالات (مكتملة / مجدولة)</option>
                <option value="scheduled">بانتظار البدء ●</option>
                <option value="completed">مكتملة ✓</option>
                <option value="cancelled">ملغية ✕</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Session Cards */}
            {(() => {
              const filteredSessions = sessions.filter(session => {
                const searchMatch = !sessionSearch || 
                  session.teacherName.toLowerCase().includes(sessionSearch.toLowerCase()) ||
                  session.subject.toLowerCase().includes(sessionSearch.toLowerCase()) ||
                  session.classGroupName.toLowerCase().includes(sessionSearch.toLowerCase());
                const typeMatch = sessionFilterType === 'all' || session.type === sessionFilterType;
                const groupMatch = sessionFilterGroup === 'all' || session.classGroupId === sessionFilterGroup;
                const statusMatch = sessionFilterStatus === 'all' || session.status === sessionFilterStatus;
                return searchMatch && typeMatch && groupMatch && statusMatch;
              });

              if (filteredSessions.length === 0) {
                return (
                  <div className="col-span-1 md:col-span-3 text-center py-10 text-slate-400 text-xs font-semibold bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    لا توجد حصص تطابق خيارات البحث الحالية.
                  </div>
                );
              }

              return filteredSessions.map((session) => {
                const countEnrolled = students.filter(s => s.groupIds.includes(session.classGroupId)).length;
                const isCompleted = session.status === 'completed';
                const isCancelled = session.status === 'cancelled';

                return (
                  <div
                    key={session.id}
                    className={`border rounded-2xl p-4 flex flex-col justify-between transition-all ${
                      isCompleted
                        ? 'bg-slate-50/70 border-slate-200 opacity-80'
                        : isCancelled
                        ? 'bg-red-50/30 border-red-150'
                        : 'bg-white border-blue-100 shadow-xs hover:border-blue-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          session.type === 'extra' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {session.type === 'extra' ? 'حصة إضافية' : 'حصة دورية'}
                        </span>

                        <span className={`text-[10px] font-bold ${
                          isCompleted
                            ? 'text-emerald-600'
                            : isCancelled
                            ? 'text-red-500'
                            : 'text-amber-500'
                        }`}>
                          {isCompleted && '✓ مكتملة (تم الحضور)'}
                          {isCancelled && '✕ ملغية'}
                          {!isCompleted && !isCancelled && '● بانتظار البدء'}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-800 text-xs mb-1">{session.classGroupName}</h4>
                      <p className="text-[10px] text-slate-400 mb-3">{session.subject} - {session.teacherName}</p>

                      <div className="space-y-1.5 text-[11px] text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>التاريخ: {session.date} ({getArabicDayOfWeek(session.date)})</span>
                        </div>
                        {(() => {
                          const grp = classGroups.find(g => g.id === session.classGroupId);
                          const groupDays = grp?.daysOfWeek || (grp?.dayOfWeek ? grp.dayOfWeek.split('، ') : []);
                          if (groupDays.length === 0) return null;
                          return (
                            <div className="flex items-center gap-1.5">
                              <CalendarDays className="w-3.5 h-3.5 text-indigo-500" />
                              <span>أيام المجموعة: {groupDays.join('، ')}</span>
                            </div>
                          );
                        })()}
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>الوقت: {session.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>القاعة: {session.room}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                          <Users className="w-3.5 h-3.5 text-blue-500" />
                          <span>الطلاب المسجلين: {countEnrolled} طالب</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                      {!isCompleted && !isCancelled && (
                        <button
                          onClick={() => handleOpenAttendance(session)}
                          className="flex-1 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-[10px] font-bold transition-colors flex items-center justify-center gap-1"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          تسجيل الحضور والغياب
                        </button>
                      )}
                      {isCompleted && (
                        <button
                          onClick={() => handleOpenAttendance(session)}
                          className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[10px] font-semibold transition-colors flex items-center justify-center gap-1"
                        >
                          عرض سجل الحضور
                        </button>
                      )}
                      {(() => {
                        const text = `السلام عليكم ورحمة الله وبركاته، نود إعلامكم بتفاصيل الحصة المقررة في سنتر اليسر التعليمي:
- المادة: ${session.subject}
- المدرس: ${session.teacherName}
- المجموعة: ${session.classGroupName}
- التاريخ: ${session.date}
- الوقت: ${session.time}
- القاعة: ${session.room}
نتمنى لكم دوام النجاح والتوفيق.`;
                        const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
                        return (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-all flex items-center justify-center gap-1 shrink-0"
                            title="مشاركة تفاصيل الحصة عبر واتساب"
                          >
                            <span>واتساب 💬</span>
                          </a>
                        );
                      })()}
                      {!isCompleted && !isReadOnly && (
                        <button
                          onClick={() => onDeleteSession(session.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors text-[10px]"
                          title="إلغاء الحصة"
                        >
                          إلغاء
                        </button>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      ) : (
        // Groups Section
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">المجموعات الدراسية الثابتة</h3>
              <p className="text-[11px] text-slate-500">إدارة القاعات والمواعيد الأسبوعية وأسعار اشتراكات الطلاب</p>
            </div>

            {!isReadOnly && (
              <button
                onClick={handleOpenAddGroup}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                إنشاء مجموعة جديدة
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classGroups.map((group) => {
              const count = students.filter(s => s.groupIds.includes(group.id)).length;
              return (
                <div key={group.id} className="border border-slate-200 rounded-2xl p-5 hover:shadow-xs transition-all bg-slate-50/40">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">{group.name}</h4>
                      <p className="text-[10px] text-indigo-600 font-semibold">{group.subject} - {group.grade}</p>
                    </div>

                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold">
                      {group.paymentType === 'monthly' ? 'اشتراك شهري' : 'بالحصة'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 mb-4 bg-white p-3 rounded-xl border border-slate-100">
                    <div className="col-span-2">أيام الحضور: {group.daysOfWeek?.join('، ') || group.dayOfWeek}</div>
                    <div>الموعد: {group.time}</div>
                    <div>القاعة: {group.room}</div>
                    <div className="font-bold text-slate-700">السعر: {group.price} ج.م</div>
                    <div className="col-span-2 font-semibold text-slate-700 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-blue-500" />
                      عدد الطلاب المقيدين: {count} طالب
                    </div>
                  </div>

                  {!isReadOnly && (
                    <div className="flex justify-end pt-2 border-t border-slate-100">
                      <button
                        onClick={() => onDeleteClassGroup(group.id)}
                        className="text-xs text-red-500 hover:underline font-semibold"
                      >
                        حذف المجموعة
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Attendance Sheet Modal */}
      {selectedSessionForAttendance && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">
                  تسجيل كشف الحضور والغياب
                </h3>
                <p className="text-[10px] text-slate-500 mt-1">
                  {selectedSessionForAttendance.classGroupName} - تاريخ: {selectedSessionForAttendance.date} ({getArabicDayOfWeek(selectedSessionForAttendance.date)})
                </p>
                {(() => {
                  const grp = classGroups.find(g => g.id === selectedSessionForAttendance.classGroupId);
                  const groupDays = grp?.daysOfWeek || (grp?.dayOfWeek ? grp.dayOfWeek.split('، ') : []);
                  if (groupDays.length === 0) return null;
                  return (
                    <p className="text-[10px] text-indigo-600 font-bold mt-0.5">
                      أيام حضور المجموعة الأسبوعية: {groupDays.join('، ')}
                    </p>
                  );
                })()}
              </div>
              <button onClick={() => setSelectedSessionForAttendance(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="divide-y divide-slate-100">
                {students.filter(s => s.groupIds.includes(selectedSessionForAttendance.classGroupId)).length > 0 ? (
                  students
                    .filter(s => s.groupIds.includes(selectedSessionForAttendance.classGroupId))
                    .map((student) => (
                      <div key={student.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-800 text-xs">{student.name}</div>
                          <div className="text-[10px] text-slate-400">{student.school} | ولي الأمر: {student.parentPhone}</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                            <button
                              type="button"
                              onClick={() => setCurrentAttendanceList({ ...currentAttendanceList, [student.id]: 'present' })}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                currentAttendanceList[student.id] === 'present'
                                  ? 'bg-emerald-500 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              حاضر
                            </button>
                            <button
                              type="button"
                              onClick={() => setCurrentAttendanceList({ ...currentAttendanceList, [student.id]: 'absent' })}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                currentAttendanceList[student.id] === 'absent'
                                  ? 'bg-red-500 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              غائب
                            </button>
                            <button
                              type="button"
                              onClick={() => setCurrentAttendanceList({ ...currentAttendanceList, [student.id]: 'excused' })}
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                                currentAttendanceList[student.id] === 'excused'
                                  ? 'bg-amber-500 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              مستأذن
                            </button>
                          </div>

                          <input
                            type="text"
                            placeholder="ملاحظات..."
                            value={currentAttendanceNotes[student.id] || ''}
                            onChange={(e) => setCurrentAttendanceNotes({ ...currentAttendanceNotes, [student.id]: e.target.value })}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] focus:outline-hidden w-28"
                          />
                        </div>
                      </div>
                    ))
                ) : (
                  <div className="text-center py-6 text-slate-400 text-xs">لا يوجد طلاب مقيدين في هذه المجموعة لتسجيل حضورهم.</div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedSessionForAttendance(null)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-100"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveAttendance}
                className="px-4 py-2 bg-blue-800 text-white rounded-lg text-xs font-semibold hover:bg-blue-900 shadow-xs border border-blue-950"
              >
                حفظ كشف حضور الطلاب والغياب
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Group Modal */}
      {isGroupModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">إنشاء مجموعة دراسية جديدة</h3>
            </div>

            <form onSubmit={handleSaveGroup} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المجموعة *</label>
                <input
                  type="text"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  placeholder="مثال: مجموعة أ - فيزياء متقدم"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">المادة الدراسية *</label>
                  <input
                    type="text"
                    required
                    value={groupSubject}
                    onChange={(e) => setGroupSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    placeholder="فيزياء، كيمياء..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المدرس *</label>
                  <input
                    type="text"
                    required
                    value={groupTeacherName}
                    onChange={(e) => setGroupTeacherName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    placeholder="اسم المدرس الثلاثي"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">الصف الدراسي</label>
                  <select
                    value={groupGrade}
                    onChange={(e) => setGroupGrade(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    {grades.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">أيام الحضور الأسبوعية الثابتة *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {days.map(d => {
                      const isSelected = groupDaysList.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              if (groupDaysList.length > 1) {
                                setGroupDaysList(groupDaysList.filter(day => day !== d));
                              }
                            } else {
                              setGroupDaysList([...groupDaysList, d]);
                            }
                          }}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all text-center ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-700 shadow-3xs'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">وقت الحصة (مثال: 10:00 ص)</label>
                  <input
                    type="text"
                    required
                    value={groupTime}
                    onChange={(e) => setGroupTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">القاعة والمقر</label>
                  <input
                    type="text"
                    required
                    value={groupRoom}
                    onChange={(e) => setGroupRoom(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">سعر الاشتراك (ج.م)</label>
                  <input
                    type="number"
                    required
                    value={groupPrice}
                    onChange={(e) => setGroupPrice(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع</label>
                  <select
                    value={groupPaymentType}
                    onChange={(e) => setGroupPaymentType(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="per_session">بالحصة</option>
                    <option value="monthly">اشتراك شهري</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700"
                >
                  حفظ المجموعة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Session Modal */}
      {isSessionModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">حجز حصة جديدة / إضافية</h3>
            </div>

            <form onSubmit={handleSaveSession} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">المجموعة المستهدفة *</label>
                <select
                  value={selectedGroupId}
                  onChange={(e) => {
                    setSelectedGroupId(e.target.value);
                    const selected = classGroups.find(g => g.id === e.target.value);
                    if (selected) {
                      setSessionTime(selected.time);
                      setSessionRoom(selected.room);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                >
                  {classGroups.map(g => (
                    <option key={g.id} value={g.id}>{g.name} ({g.teacherName})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">نوع الحصة *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name="sessionType"
                      checked={sessionType === 'regular'}
                      onChange={() => setSessionType('regular')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    حصة دورية (أسبوعية)
                  </label>
                  
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name="sessionType"
                      checked={sessionType === 'extra'}
                      onChange={() => setSessionType('extra')}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    حصة إضافية (مراجعة/تعويض)
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">تاريخ الحصة *</label>
                <input
                  type="date"
                  required
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                />
                {sessionDate && (
                  <span className="text-[10px] font-bold text-indigo-600 mt-1 block">
                    اليوم الموافق للتعويض/الحصة: {getArabicDayOfWeek(sessionDate)}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">التوقيت</label>
                  <input
                    type="text"
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">القاعة</label>
                  <input
                    type="text"
                    value={sessionRoom}
                    onChange={(e) => setSessionRoom(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSessionModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg text-xs font-semibold hover:bg-blue-900 shadow-xs border border-blue-950"
                >
                  تأكيد الحجز والجدولة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Auto Scheduler Modal */}
      {isAutoModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-indigo-600" />
                الجدولة التلقائية الشهرية للحصص
              </h3>
              <button 
                type="button"
                onClick={() => setIsAutoModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAutoSchedule} className="p-6 space-y-4">
              <div className="bg-amber-50 border border-amber-105 p-3 rounded-xl flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-amber-800 leading-relaxed">
                  سيقوم هذا المحرك بحساب كافة أيام الحضور للمجموعة (المحددة بناء على أيام الأسبوع المختارة لها) وتوليد حصص دورية لكامل الشهر والسنة المحددين تلقائياً، مع تخطي التواريخ المجدولة مسبقاً لتجنب التكرار.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اختر المجموعة الدراسية *</label>
                <select
                  value={autoGroupId}
                  onChange={(e) => setAutoGroupId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                >
                  <option value="all">كل المجموعات الدراسية (جدولة جماعية ⚡)</option>
                  {classGroups.map(g => (
                    <option key={g.id} value={g.id}>{g.name} ({g.subject} - {g.teacherName})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">الشهر المستهدف *</label>
                  <select
                    value={autoMonth}
                    onChange={(e) => setAutoMonth(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    {[
                      { value: 1, label: 'يناير (01)' },
                      { value: 2, label: 'فبراير (02)' },
                      { value: 3, label: 'مارس (03)' },
                      { value: 4, label: 'أبريل (04)' },
                      { value: 5, label: 'مايو (05)' },
                      { value: 6, label: 'يونيو (06)' },
                      { value: 7, label: 'يوليو (07)' },
                      { value: 8, label: 'أغسطس (08)' },
                      { value: 9, label: 'سبتمبر (09)' },
                      { value: 10, label: 'أكتوبر (10)' },
                      { value: 11, label: 'نوفمبر (11)' },
                      { value: 12, label: 'ديسمبر (12)' }
                    ].map(m => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">السنة المستهدفة *</label>
                  <select
                    value={autoYear}
                    onChange={(e) => setAutoYear(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    {(() => {
                      const cur = new Date().getFullYear();
                      return [cur, cur + 1].map(yr => (
                        <option key={yr} value={yr}>{yr}</option>
                      ));
                    })()}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAutoModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 shadow-xs flex items-center gap-1"
                >
                  توليد الحصص تلقائياً 🚀
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
