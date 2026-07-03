import React, { useState, useEffect } from 'react';
import { api } from './lib/firebase';
import { 
  Student, 
  Teacher, 
  ClassGroup, 
  Session, 
  AttendanceRecord, 
  Transaction, 
  Invoice, 
  Question, 
  Quiz, 
  QuizSubmission, 
  Homework, 
  HomeworkSubmission, 
  Notification, 
  TeacherEvaluation,
  UserRole,
  AppSettings,
  Grade
} from './types';

// Modulary imported Components
import { RoleSwitcher } from './components/RoleSwitcher';
import { StudentManager } from './components/StudentManager';
import { TeacherManager } from './components/TeacherManager';
import { GroupManager } from './components/GroupManager';
import { ClassScheduler } from './components/ClassScheduler';
import { FinancialManager } from './components/FinancialManager';
import { ContentManager } from './components/ContentManager';
import { CommunicationManager } from './components/CommunicationManager';
import { ReportsManager } from './components/ReportsManager';
import { AdminSettings } from './components/AdminSettings';
import { BarcodeManager } from './components/BarcodeManager';
import { GradeManager } from './components/GradeManager';
import { QuickBarcodeScannerModal } from './components/QuickBarcodeScannerModal';

// Persona dashboards
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { ParentDashboard } from './components/ParentDashboard';

// Lucide Icons
import { 
  GraduationCap, 
  Award, 
  Calendar, 
  Receipt, 
  Database, 
  Bell, 
  TrendingUp, 
  ShieldAlert, 
  Loader2,
  Users,
  Barcode,
  Layers
} from 'lucide-react';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentRole, setCurrentRole] = useState<UserRole>('admin');
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  
  // Personas selection
  const [activeStudentId, setActiveStudentId] = useState('st1');
  const [activeTeacherId, setActiveTeacherId] = useState('t1');

  // Main Tabs for admin/supervisor
  const [activeTab, setActiveTab] = useState<'students' | 'teachers' | 'groups' | 'scheduler' | 'financials' | 'reports' | 'communication' | 'barcode' | 'grades' | 'settings'>('students');

  // State
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [evaluations, setEvaluations] = useState<TeacherEvaluation[]>([]);
  const [classGroups, setClassGroups] = useState<ClassGroup[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizSubmissions, setQuizSubmissions] = useState<QuizSubmission[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<HomeworkSubmission[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    id: 'general',
    centerName: 'سنتر اليسر التعليمي',
    adminUsername: 'admin',
    adminPassword: 'admin',
    supervisorUsername: 'super',
    supervisorPassword: 'super',
    teacherUsername: 'teacher',
    teacherPassword: 'teacher',
    studentUsername: 'student',
    studentPassword: 'student',
    parentUsername: 'parent',
    parentPassword: 'parent'
  });

  // Load Data
  useEffect(() => {
    setLoading(true);
    let loadedCount = 0;
    const totalCollections = 16;
    
    const checkLoadingFinished = () => {
      loadedCount++;
      if (loadedCount >= totalCollections) {
        setLoading(false);
      }
    };

    const unsubStudents = api.subscribeStudents((data) => {
      setStudents(data);
      if (data.length > 0) {
        setActiveStudentId(prev => prev || data[0].id);
      }
      checkLoadingFinished();
    });

    const unsubTeachers = api.subscribeTeachers((data) => {
      setTeachers(data);
      if (data.length > 0) {
        setActiveTeacherId(prev => prev || data[0].id);
      }
      checkLoadingFinished();
    });

    const unsubEvaluations = api.subscribeEvaluations((data) => {
      setEvaluations(data);
      checkLoadingFinished();
    });

    const unsubClassGroups = api.subscribeClassGroups((data) => {
      setClassGroups(data);
      checkLoadingFinished();
    });

    const unsubSessions = api.subscribeSessions((data) => {
      setSessions(data);
      checkLoadingFinished();
    });

    const unsubAttendance = api.subscribeAttendance((data) => {
      setAttendance(data);
      checkLoadingFinished();
    });

    const unsubTransactions = api.subscribeTransactions((data) => {
      setTransactions(data);
      checkLoadingFinished();
    });

    const unsubInvoices = api.subscribeInvoices((data) => {
      setInvoices(data);
      checkLoadingFinished();
    });

    const unsubQuestions = api.subscribeQuestions((data) => {
      setQuestions(data);
      checkLoadingFinished();
    });

    const unsubQuizzes = api.subscribeQuizzes((data) => {
      setQuizzes(data);
      checkLoadingFinished();
    });

    const unsubQuizSubmissions = api.subscribeQuizSubmissions((data) => {
      setQuizSubmissions(data);
      checkLoadingFinished();
    });

    const unsubHomework = api.subscribeHomework((data) => {
      setHomework(data);
      checkLoadingFinished();
    });

    const unsubHomeworkSubmissions = api.subscribeHomeworkSubmissions((data) => {
      setHomeworkSubmissions(data);
      checkLoadingFinished();
    });

    const unsubNotifications = api.subscribeNotifications((data) => {
      setNotifications(data);
      checkLoadingFinished();
    });

    const unsubSettings = api.subscribeSettings((data) => {
      if (data && data.length > 0) {
        setSettings(data[0]);
      }
      checkLoadingFinished();
    });

    const unsubGrades = api.subscribeGrades((data) => {
      setGrades(data);
      checkLoadingFinished();
    });

    return () => {
      unsubStudents();
      unsubTeachers();
      unsubEvaluations();
      unsubClassGroups();
      unsubSessions();
      unsubAttendance();
      unsubTransactions();
      unsubInvoices();
      unsubQuestions();
      unsubQuizzes();
      unsubQuizSubmissions();
      unsubHomework();
      unsubHomeworkSubmissions();
      unsubNotifications();
      unsubSettings();
      unsubGrades();
    };
  }, []);

  const handleRestoreTriggered = (backup: string) => {
    // Reload page to re-initialize everything cleanly with the new backup
    window.location.reload();
  };

  // State mutation wrappers that mirror directly in Firestore
  const handleSaveStudent = async (student: Student) => {
    await api.saveStudent(student);
    setStudents(prev => {
      const idx = prev.findIndex(s => s.id === student.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = student;
        return copy;
      }
      return [...prev, student];
    });
  };

  const handleDeleteStudent = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذا الطالب؟')) return;
    await api.deleteStudent(id);
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  const handleSaveTeacher = async (teacher: Teacher) => {
    await api.saveTeacher(teacher);
    setTeachers(prev => {
      const idx = prev.findIndex(t => t.id === teacher.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = teacher;
        return copy;
      }
      return [...prev, teacher];
    });
  };

  const handleDeleteTeacher = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف ملف هذا المدرس؟')) return;
    await api.deleteTeacher(id);
    setTeachers(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveEvaluation = async (ev: TeacherEvaluation) => {
    await api.saveEvaluation(ev);
    setEvaluations(prev => [...prev, ev]);
    
    // Recalculate average rating for that teacher
    const teacherEvals = [...evaluations, ev].filter(e => e.teacherId === ev.teacherId);
    const avg = teacherEvals.reduce((acc, e) => acc + e.rating, 0) / teacherEvals.length;
    
    const teacher = teachers.find(t => t.id === ev.teacherId);
    if (teacher) {
      await handleSaveTeacher({ ...teacher, rating: avg });
    }
  };

  const handleSaveClassGroup = async (group: ClassGroup) => {
    await api.saveClassGroup(group);
    setClassGroups(prev => {
      const idx = prev.findIndex(g => g.id === group.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = group;
        return copy;
      }
      return [...prev, group];
    });
  };

  const handleDeleteClassGroup = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذه المجموعة؟')) return;
    await api.deleteClassGroup(id);
    setClassGroups(prev => prev.filter(g => g.id !== id));
  };

  const handleSaveSession = async (sess: Session) => {
    await api.saveSession(sess);
    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === sess.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = sess;
        return copy;
      }
      return [...prev, sess];
    });
  };

  const handleSaveMultipleSessions = async (newSessions: Session[]) => {
    await Promise.all(newSessions.map(sess => api.saveSession(sess)));
    setSessions(prev => {
      const copy = [...prev];
      newSessions.forEach(sess => {
        const idx = copy.findIndex(s => s.id === sess.id);
        if (idx >= 0) {
          copy[idx] = sess;
        } else {
          copy.push(sess);
        }
      });
      return copy;
    });
  };

  const handleDeleteSession = async (id: string) => {
    await api.deleteSession(id);
    setSessions(prev => prev.filter(s => s.id !== id));
  };

  const handleSaveAttendance = async (rec: AttendanceRecord) => {
    await api.saveAttendance(rec);

    // Check for consecutive absences
    const updatedAttendance = [
      ...attendance.filter(a => a.id !== rec.id),
      rec
    ];

    const absentRecords = rec.records.filter(r => r.status === 'absent');
    for (const studentRec of absentRecords) {
      const studentId = studentRec.studentId;
      const studentName = studentRec.studentName;

      const studentHistory = updatedAttendance
        .filter(a => a.classGroupId === rec.classGroupId && a.records.some(r => r.studentId === studentId))
        .sort((a, b) => a.date.localeCompare(b.date));

      const currentIndex = studentHistory.findIndex(a => a.id === rec.id);
      if (currentIndex !== -1) {
        // Case 1: absent in previous session too
        if (currentIndex >= 1) {
          const prevRec = studentHistory[currentIndex - 1];
          const prevStudentRec = prevRec.records.find(r => r.studentId === studentId);
          if (prevStudentRec && prevStudentRec.status === 'absent') {
            const date1 = prevRec.date;
            const date2 = rec.date;

            const alreadyNotified = notifications.some(n =>
              n.recipientRole === 'parent' &&
              n.message.includes(studentName) &&
              n.message.includes(date1) &&
              n.message.includes(date2) &&
              n.message.includes(rec.classGroupName)
            );

            if (!alreadyNotified) {
              const newNote: Notification = {
                id: `abs_note_${studentId}_${Date.now()}`,
                title: `تنبيه غياب متتالي: ${studentName}`,
                message: `تنبيه لولي الأمر: غاب الطالب (${studentName}) عن حصتين متتاليتين في مجموعة (${rec.classGroupName}) بتواريخ: ${date1} و ${date2}. يرجى المتابعة والحرص على حضور الحصص القادمة لعدم تراكم المنهج.`,
                recipientRole: 'parent',
                date: new Date().toISOString().split('T')[0],
                senderName: 'نظام المتابعة التلقائي'
              };
              await handleSaveNotification(newNote);
            }
          }
        }

        // Case 2: absent in next session too (in case of retroactive editing)
        if (currentIndex < studentHistory.length - 1) {
          const nextRec = studentHistory[currentIndex + 1];
          const nextStudentRec = nextRec.records.find(r => r.studentId === studentId);
          if (nextStudentRec && nextStudentRec.status === 'absent') {
            const date1 = rec.date;
            const date2 = nextRec.date;

            const alreadyNotified = notifications.some(n =>
              n.recipientRole === 'parent' &&
              n.message.includes(studentName) &&
              n.message.includes(date1) &&
              n.message.includes(date2) &&
              n.message.includes(rec.classGroupName)
            );

            if (!alreadyNotified) {
              const newNote: Notification = {
                id: `abs_note_${studentId}_${Date.now()}`,
                title: `تنبيه غياب متتالي: ${studentName}`,
                message: `تنبيه لولي الأمر: غاب الطالب (${studentName}) عن حصتين متتاليتين في مجموعة (${rec.classGroupName}) بتواريخ: ${date1} و ${date2}. يرجى المتابعة والحرص على حضور الحصص القادمة لعدم تراكم المنهج.`,
                recipientRole: 'parent',
                date: new Date().toISOString().split('T')[0],
                senderName: 'نظام المتابعة التلقائي'
              };
              await handleSaveNotification(newNote);
            }
          }
        }
      }
    }

    setAttendance(prev => {
      const idx = prev.findIndex(a => a.id === rec.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = rec;
        return copy;
      }
      return [...prev, rec];
    });
  };

  const handleSaveTransaction = async (trans: Transaction) => {
    await api.saveTransaction(trans);
    setTransactions(prev => [trans, ...prev]);
  };

  const handleSaveInvoice = async (invoice: Invoice) => {
    await api.saveInvoice(invoice);
    setInvoices(prev => {
      const idx = prev.findIndex(inv => inv.id === invoice.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = invoice;
        return copy;
      }
      return [invoice, ...prev];
    });
  };

  const handleSaveSettings = async (newSettings: AppSettings) => {
    await api.saveSettings(newSettings);
    setSettings(newSettings);
  };

  const handleDeleteTransaction = async (id: string) => {
    await api.deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleDeleteInvoice = async (id: string) => {
    await api.deleteInvoice(id);
    setInvoices(prev => prev.filter(i => i.id !== id));
  };

  const handleSaveQuestion = async (q: Question) => {
    await api.saveQuestion(q);
    setQuestions(prev => {
      const idx = prev.findIndex(item => item.id === q.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = q;
        return copy;
      }
      return [q, ...prev];
    });
  };

  const handleSaveQuiz = async (quiz: Quiz) => {
    await api.saveQuiz(quiz);
    setQuizzes(prev => {
      const idx = prev.findIndex(item => item.id === quiz.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = quiz;
        return copy;
      }
      return [quiz, ...prev];
    });
  };

  const handleSaveQuizSubmission = async (sub: QuizSubmission) => {
    await api.saveQuizSubmission(sub);
    setQuizSubmissions(prev => {
      const idx = prev.findIndex(item => item.id === sub.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = sub;
        return copy;
      }
      return [sub, ...prev];
    });
  };

  const handleSaveHomework = async (hw: Homework) => {
    await api.saveHomework(hw);
    setHomework(prev => {
      const idx = prev.findIndex(item => item.id === hw.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = hw;
        return copy;
      }
      return [hw, ...prev];
    });
  };

  const handleSaveHomeworkSubmission = async (sub: HomeworkSubmission) => {
    await api.saveHomeworkSubmission(sub);
    setHomeworkSubmissions(prev => {
      const idx = prev.findIndex(s => s.id === sub.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = sub;
        return copy;
      }
      return [sub, ...prev];
    });
  };

  const handleSaveGrade = async (grade: Grade) => {
    await api.saveGrade(grade);
    setGrades(prev => {
      const idx = prev.findIndex(g => g.id === grade.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = grade;
        return copy;
      }
      return [...prev, grade];
    });
  };

  const handleDeleteGrade = async (id: string) => {
    await api.deleteGrade(id);
    setGrades(prev => prev.filter(g => g.id !== id));
  };

  const handleSaveNotification = async (note: Notification) => {
    await api.saveNotification(note);
    setNotifications(prev => {
      const idx = prev.findIndex(item => item.id === note.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = note;
        return copy;
      }
      return [note, ...prev];
    });
  };

  const handleDeleteNotification = async (id: string) => {
    await api.deleteNotification(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-3" />
        <p className="text-sm font-bold text-slate-700">جاري الاتصال السحابي الآمن بقاعدة البيانات ومزامنة الملفات...</p>
        <span className="text-xs text-slate-400 mt-1">سنتر اليسر لإدارة السناتر التعليمية</span>
      </div>
    );
  }

  // Persona lookup
  const activeStudent = students.find(s => s.id === activeStudentId) || students[0];
  const activeTeacher = teachers.find(t => t.id === activeTeacherId) || teachers[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Professional Role Switcher bar */}
      <RoleSwitcher
        currentRole={currentRole}
        onChangeRole={setCurrentRole}
        students={students}
        teachers={teachers}
        activeStudentId={activeStudentId}
        onChangeStudent={setActiveStudentId}
        activeTeacherId={activeTeacherId}
        onChangeTeacher={setActiveTeacherId}
        settings={settings}
        onOpenBarcodeScanner={() => setIsBarcodeModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        
        {/* Render Dashboard based on selected Persona */}
        {currentRole === 'student' && activeStudent && (
          <StudentDashboard
            student={activeStudent}
            classGroups={classGroups}
            invoices={invoices}
            quizzes={quizzes}
            quizSubmissions={quizSubmissions}
            homework={homework}
            homeworkSubmissions={homeworkSubmissions}
            teachers={teachers}
            onSaveQuizSubmission={handleSaveQuizSubmission}
            onSaveHomeworkSubmission={handleSaveHomeworkSubmission}
            onSaveEvaluation={handleSaveEvaluation}
          />
        )}

        {currentRole === 'parent' && activeStudent && (
          <ParentDashboard
            student={activeStudent}
            classGroups={classGroups}
            invoices={invoices}
            submissions={quizSubmissions}
            attendance={attendance}
            notifications={notifications}
          />
        )}

        {currentRole === 'teacher' && activeTeacher && (
          <TeacherDashboard
            teacher={activeTeacher}
            classGroups={classGroups}
            sessions={sessions}
            attendance={attendance}
            quizzes={quizzes}
            questions={questions}
            homework={homework}
            submissions={homeworkSubmissions}
            students={students}
            allGrades={grades}
            onSaveAttendance={handleSaveAttendance}
            onSaveSession={handleSaveSession}
            onSaveQuestion={handleSaveQuestion}
            onSaveQuiz={handleSaveQuiz}
            onSaveHomework={handleSaveHomework}
            onSaveHomeworkSubmission={handleSaveHomeworkSubmission}
          />
        )}

        {/* Admin and Supervisor Main multi-tab views */}
        {(currentRole === 'admin' || currentRole === 'supervisor') && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-3 lg:p-4 h-fit flex flex-row overflow-x-auto lg:flex-col lg:space-y-1.5 gap-2 shadow-xs scrollbar-none shrink-0">
              <span className="hidden lg:block text-[10px] font-extrabold text-slate-400 px-3 uppercase mb-2">لوحة المشرف العام</span>
              
              <button
                onClick={() => setActiveTab('students')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'students'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-4.5 h-4.5" />
                إدارة الطلاب 👥
              </button>

              <button
                onClick={() => setActiveTab('teachers')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'teachers'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Award className="w-4.5 h-4.5" />
                إدارة المدرسين 👨‍🏫
              </button>

              <button
                onClick={() => setActiveTab('groups')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'groups'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="w-4.5 h-4.5" />
                إدارة المجموعات 👥
              </button>

              <button
                onClick={() => setActiveTab('scheduler')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'scheduler'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-4.5 h-4.5" />
                الحصص والغياب 📅
              </button>

              <button
                onClick={() => setActiveTab('financials')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'financials'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-4.5 h-4.5" />
                الخزينة والحسابات 💰
              </button>

              <button
                onClick={() => setActiveTab('reports')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'reports'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <TrendingUp className="w-4.5 h-4.5" />
                التقارير والدرجات 📊
              </button>

              <button
                onClick={() => setActiveTab('communication')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'communication'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Bell className="w-4.5 h-4.5" />
                الإشعارات والواتساب 💬
              </button>

              <button
                onClick={() => setActiveTab('barcode')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'barcode'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Barcode className="w-4.5 h-4.5" />
                تحضير ودفع بالباركود 📸
              </button>

              <button
                onClick={() => setActiveTab('grades')}
                className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  activeTab === 'grades'
                    ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Layers className="w-4.5 h-4.5" />
                الصفوف الدراسية 🏫
              </button>

              {currentRole === 'admin' && (
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`whitespace-nowrap shrink-0 lg:w-full text-right px-3 py-2 lg:px-4 lg:py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                    activeTab === 'settings'
                      ? 'bg-blue-800 text-white shadow-sm border border-blue-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Database className="w-4.5 h-4.5" />
                  النسخ الاحتياطي والإعدادات ⚙️
                </button>
              )}
            </aside>

            {/* Display Dashboard Sub-views */}
            <div className="lg:col-span-3 space-y-6">
              {activeTab === 'students' && (
                <StudentManager
                  students={students}
                  classGroups={classGroups}
                  allGrades={grades}
                  onSaveStudent={handleSaveStudent}
                  onDeleteStudent={handleDeleteStudent}
                  isReadOnly={currentRole === 'supervisor' && false}
                />
              )}

              {activeTab === 'teachers' && (
                <TeacherManager
                  teachers={teachers}
                  evaluations={evaluations}
                  onSaveTeacher={handleSaveTeacher}
                  onDeleteTeacher={handleDeleteTeacher}
                  onSaveEvaluation={handleSaveEvaluation}
                />
              )}

              {activeTab === 'groups' && (
                <GroupManager
                  classGroups={classGroups}
                  students={students}
                  teachers={teachers}
                  allGrades={grades}
                  onSaveClassGroup={handleSaveClassGroup}
                  onDeleteClassGroup={handleDeleteClassGroup}
                  isReadOnly={false}
                />
              )}

              {activeTab === 'scheduler' && (
                <ClassScheduler
                  classGroups={classGroups}
                  sessions={sessions}
                  students={students}
                  attendance={attendance}
                  allGrades={grades}
                  onSaveClassGroup={handleSaveClassGroup}
                  onDeleteClassGroup={handleDeleteClassGroup}
                  onSaveSession={handleSaveSession}
                  onSaveMultipleSessions={handleSaveMultipleSessions}
                  onDeleteSession={handleDeleteSession}
                  onSaveAttendance={handleSaveAttendance}
                />
              )}

              {activeTab === 'financials' && (
                <FinancialManager
                  transactions={transactions}
                  invoices={invoices}
                  students={students}
                  teachers={teachers}
                  onSaveTransaction={handleSaveTransaction}
                  onSaveInvoice={handleSaveInvoice}
                  onDeleteTransaction={handleDeleteTransaction}
                  onDeleteInvoice={handleDeleteInvoice}
                  isReadOnly={currentRole === 'supervisor'}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsManager
                  transactions={transactions}
                  students={students}
                  teachers={teachers}
                  submissions={quizSubmissions}
                  attendance={attendance}
                  settings={settings}
                />
              )}

              {activeTab === 'communication' && (
                <CommunicationManager
                  notifications={notifications}
                  students={students}
                  classGroups={classGroups}
                  onSaveNotification={handleSaveNotification}
                  onDeleteNotification={handleDeleteNotification}
                />
              )}

              {activeTab === 'barcode' && (
                <BarcodeManager
                  students={students}
                  teachers={teachers}
                  classGroups={classGroups}
                  attendance={attendance}
                  invoices={invoices}
                  transactions={transactions}
                  onSaveAttendance={handleSaveAttendance}
                  onSaveInvoice={handleSaveInvoice}
                  onSaveTransaction={handleSaveTransaction}
                />
              )}

              {activeTab === 'grades' && (
                <GradeManager
                  grades={grades}
                  students={students}
                  classGroups={classGroups}
                  onSaveGrade={handleSaveGrade}
                  onDeleteGrade={handleDeleteGrade}
                />
              )}

              {activeTab === 'settings' && currentRole === 'admin' && (
                <AdminSettings
                  onRestoreTriggered={handleRestoreTriggered}
                  settings={settings}
                  onSaveSettings={handleSaveSettings}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-center text-xs mt-12 space-y-1.5">
        <p className="font-semibold text-slate-300">{settings?.centerName || 'سنتر اليسر التعليمي'} المطور © 2026</p>
        <p className="opacity-75">برمجة و تصميم / ياسر سيد أبوستيت</p>
      </footer>

      {/* Global Quick Barcode Scanner Modal */}
      <QuickBarcodeScannerModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        students={students}
        classGroups={classGroups}
        attendance={attendance}
        invoices={invoices}
        onSaveStudent={handleSaveStudent}
        onSaveAttendance={handleSaveAttendance}
        onSaveInvoice={handleSaveInvoice}
        onSaveTransaction={handleSaveTransaction}
      />
    </div>
  );
}
