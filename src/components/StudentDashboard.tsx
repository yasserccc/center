import React, { useState } from 'react';
import { Student, ClassGroup, Invoice, Quiz, QuizSubmission, Homework, HomeworkSubmission, Teacher, TeacherEvaluation } from '../types';
import { Calendar, BookOpen, Clock, FileText, Star, Clipboard, CheckCircle, AlertTriangle, Send } from 'lucide-react';

interface StudentDashboardProps {
  student: Student;
  classGroups: ClassGroup[];
  invoices: Invoice[];
  quizzes: Quiz[];
  quizSubmissions: QuizSubmission[];
  homework: Homework[];
  homeworkSubmissions: HomeworkSubmission[];
  teachers: Teacher[];
  onSaveQuizSubmission: (sub: QuizSubmission) => void;
  onSaveHomeworkSubmission: (sub: HomeworkSubmission) => void;
  onSaveEvaluation: (ev: TeacherEvaluation) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  classGroups,
  invoices,
  quizzes,
  quizSubmissions,
  homework,
  homeworkSubmissions,
  teachers,
  onSaveQuizSubmission,
  onSaveHomeworkSubmission,
  onSaveEvaluation,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'schedule' | 'quizzes' | 'homework' | 'finance' | 'eval'>('schedule');

  // Quiz taking state
  const [activeQuizToTake, setActiveQuizToTake] = useState<Quiz | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: string]: number }>({});
  const [quizFinished, setQuizFinished] = useState(false);

  // Homework submission state
  const [activeHwToSubmit, setActiveHwToSubmit] = useState<Homework | null>(null);
  const [homeworkAnswerText, setHomeworkAnswerText] = useState('');

  // Evaluation state
  const [evalTeacherId, setEvalTeacherId] = useState('');
  const [evalStars, setEvalStars] = useState(5);
  const [evalComment, setEvalComment] = useState('');
  const [evalSaved, setEvalSaved] = useState(false);

  // Filter student groups
  const studentGroups = classGroups.filter(g => student.groupIds.includes(g.id));
  const studentInvoices = invoices.filter(inv => inv.studentId === student.id);

  // Filter homework matching student grades
  const studentHws = homework.filter(hw => hw.grade === student.grade);

  // Start taking a quiz
  const handleStartQuiz = (quiz: Quiz) => {
    setActiveQuizToTake(quiz);
    setSelectedAnswers({});
    setQuizFinished(false);
  };

  const handleSelectAnswer = (qId: string, optIndex: number) => {
    setSelectedAnswers({ ...selectedAnswers, [qId]: optIndex });
  };

  const handleSubmitQuiz = () => {
    if (!activeQuizToTake) return;

    let score = 0;
    let totalPoints = 0;

    activeQuizToTake.questions.forEach((q) => {
      totalPoints += q.points;
      if (selectedAnswers[q.id] === q.correctAnswer) {
        score += q.points;
      }
    });

    const submission: QuizSubmission = {
      id: 'qs_' + Date.now(),
      quizId: activeQuizToTake.id,
      quizTitle: activeQuizToTake.title,
      studentId: student.id,
      studentName: student.name,
      score,
      totalPoints,
      answers: selectedAnswers,
      date: new Date().toISOString().split('T')[0]
    };

    onSaveQuizSubmission(submission);
    setQuizFinished(true);
    setTimeout(() => {
      setActiveQuizToTake(null);
    }, 4000);
  };

  const handleHomeworkSubmit = (hw: Homework) => {
    if (!homeworkAnswerText.trim()) return;

    const sub: HomeworkSubmission = {
      id: 'hws_' + Date.now(),
      homeworkId: hw.id,
      homeworkTitle: hw.title,
      studentId: student.id,
      studentName: student.name,
      textAnswer: homeworkAnswerText,
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'pending'
    };

    onSaveHomeworkSubmission(sub);
    setActiveHwToSubmit(null);
    setHomeworkAnswerText('');
    alert('تم تسليم الواجب الإلكتروني للمعلم للتصحيح بنجاح!');
  };

  const handleSaveEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalTeacherId || !evalComment.trim()) return;

    const ev: TeacherEvaluation = {
      id: 'ev_' + Date.now(),
      teacherId: evalTeacherId,
      studentName: student.name,
      rating: evalStars,
      comment: evalComment,
      date: new Date().toISOString().split('T')[0]
    };

    onSaveEvaluation(ev);
    setEvalSaved(true);
    setEvalComment('');
    setTimeout(() => setEvalSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Student Greeting */}
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-md">
        <h2 className="text-lg font-bold">مرحباً بك مجدداً، {student.name} 👋</h2>
        <p className="text-xs opacity-90 mt-1">الصف الدراسي: {student.grade} | المدرسة: {student.school || 'مصر الثانوية'}</p>
      </div>

      {/* Sub Tabs */}
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 overflow-x-auto gap-1">
        <button
          onClick={() => setActiveSubTab('schedule')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'schedule' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          📅 جدول مجموعاتي
        </button>
        <button
          onClick={() => setActiveSubTab('quizzes')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'quizzes' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          ✍️ الاختبارات الإلكترونية
        </button>
        <button
          onClick={() => setActiveSubTab('homework')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'homework' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          📚 الواجبات المنزلية
        </button>
        <button
          onClick={() => setActiveSubTab('finance')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'finance' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          💵 فواتيري ومستحقاتي
        </button>
        <button
          onClick={() => setActiveSubTab('eval')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
            activeSubTab === 'eval' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-600'
          }`}
        >
          ⭐ تقييم المدرسين
        </button>
      </div>

      {/* View Content */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-3xs">
        {activeSubTab === 'schedule' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-4">حصصي ومجموعاتي المسجل بها</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentGroups.map((g) => (
                <div key={g.id} className="border border-slate-150 p-4 rounded-xl bg-slate-50/50">
                  <h4 className="font-bold text-slate-800 text-xs">{g.name}</h4>
                  <span className="text-[10px] text-emerald-600 font-bold block mb-3">{g.subject}</span>
                  
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-medium">
                    <div>اليوم: {g.dayOfWeek}</div>
                    <div>الموعد: {g.time}</div>
                    <div>القاعة: {g.room}</div>
                    <div className="font-bold text-slate-700">سعر الحصة: {g.price} ج.م</div>
                  </div>
                </div>
              ))}
              {studentGroups.length === 0 && (
                <div className="col-span-2 text-center py-6 text-slate-400 text-xs">أنت غير مسجل بأي مجموعة حالياً.</div>
              )}
            </div>
          </div>
        )}

        {activeSubTab === 'quizzes' && (
          <div className="space-y-6">
            {activeQuizToTake ? (
              // Quiz Taker UI
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-slate-800 text-sm">{activeQuizToTake.title}</h4>
                  <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">قيد التقدم</span>
                </div>

                {quizFinished ? (
                  <div className="text-center py-10 space-y-3">
                    <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
                    <h5 className="font-bold text-slate-800">أحسنت! تم تسجيل الإجابات بنجاح</h5>
                    <p className="text-xs text-slate-500">تم احتساب الدرجات وإضافتها لقسم النتائج الخاص بك.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeQuizToTake.questions.map((q, idx) => (
                      <div key={q.id} className="bg-white p-4 rounded-xl border border-slate-150 space-y-2">
                        <span className="text-[10px] text-slate-400 font-bold">سؤال {idx + 1} ({q.points} نقاط):</span>
                        <p className="font-bold text-slate-800 text-xs">{q.questionText}</p>

                        <div className="grid grid-cols-1 gap-2">
                          {q.options.map((opt, optIdx) => (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`w-full text-right p-2.5 rounded-lg border text-xs font-semibold transition-all ${
                                selectedAnswers[q.id] === optIdx
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                  : 'bg-white border-slate-150 hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              {optIdx + 1}. {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={handleSubmitQuiz}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all mt-4"
                    >
                      إنهاء الاختبار وإرسال الإجابات
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Quiz List
              <div>
                <h3 className="font-bold text-slate-800 text-sm mb-4">الاختبارات الإلكترونية النشطة والنتائج</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quizzes
                    .filter(qz => qz.grade === student.grade)
                    .map((qz) => {
                      const submission = quizSubmissions.find(sub => sub.quizId === qz.id && sub.studentId === student.id);
                      return (
                        <div key={qz.id} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between bg-slate-50/50">
                          <div>
                            <h4 className="font-bold text-slate-800 text-xs mb-1">{qz.title}</h4>
                            <span className="text-[10px] text-slate-400 block mb-3">المادة: {qz.subject} | زمن الاختبار: {qz.durationMinutes} دقيقة</span>
                          </div>

                          {submission ? (
                            <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-lg text-center text-xs text-emerald-800 font-bold">
                              درجتك في الاختبار: {submission.score} / {submission.totalPoints} ({((submission.score/submission.totalPoints)*100).toFixed(0)}%)
                            </div>
                          ) : (
                            <button
                              onClick={() => handleStartQuiz(qz)}
                              className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold transition-all"
                            >
                              بدء حل الاختبار الآن 🚀
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'homework' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-4">الواجبات والمهام المدرسية المطلوبة</h3>
            
            <div className="space-y-4">
              {studentHws.map((hw) => {
                const submission = homeworkSubmissions.find(sub => sub.homeworkId === hw.id && sub.studentId === student.id);
                const isSubmitted = !!submission;
                const isGraded = submission?.status === 'graded';

                return (
                  <div key={hw.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/30">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-slate-800 text-xs">{hw.title}</h4>
                        <p className="text-[10px] text-slate-400">مجموعة: {hw.classGroupName} | المدرس: {hw.teacherName}</p>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        isGraded 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : isSubmitted
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {isGraded ? `تم التصحيح والدرجة: ${submission.grade}/100` : isSubmitted ? 'قيد التصحيح' : 'مطلوب التسليم'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mb-4 bg-white p-3 rounded-lg border border-slate-100">
                      <span className="font-bold text-slate-700 block mb-1">تفاصيل السؤال:</span>
                      {hw.description}
                    </p>

                    {isSubmitted ? (
                      <div className="bg-slate-100 p-2.5 rounded-lg text-[11px] text-slate-600 italic">
                        <span className="font-bold text-slate-700 block not-italic mb-1">إجابتك المسلمة:</span>
                        "{submission.textAnswer}"
                        {isGraded && (
                          <div className="mt-2 text-[10px] text-emerald-800 font-bold bg-emerald-100/50 p-2 rounded-md">
                            ملاحظة المعلم: "{submission.teacherComment || 'عمل رائع'}"
                          </div>
                        )}
                      </div>
                    ) : (
                      activeHwToSubmit?.id === hw.id ? (
                        <div className="space-y-3 mt-4">
                          <textarea
                            required
                            placeholder="اكتب إجابتك وحل المسألة هنا..."
                            value={homeworkAnswerText}
                            onChange={(e) => setHomeworkAnswerText(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs h-24 focus:outline-hidden"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => setActiveHwToSubmit(null)}
                              className="px-3 py-1 bg-slate-100 rounded text-[11px]"
                            >
                              إلغاء
                            </button>
                            <button
                              onClick={() => handleHomeworkSubmit(hw)}
                              className="px-3 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold"
                            >
                              تسليم الإجابة الآن
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setActiveHwToSubmit(hw); setHomeworkAnswerText(''); }}
                          className="px-4 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-[10px] font-bold transition-all border border-blue-950"
                        >
                          ابدأ كتابة وتسليم حل الواجب ✍️
                        </button>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeSubTab === 'finance' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-4">المستحقات والفواتير المالية للطالب</h3>
            
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">رقم الفاتورة</th>
                    <th className="px-6 py-3 font-semibold">الحصة / المجموعة</th>
                    <th className="px-6 py-3 font-semibold">تاريخ الاستحقاق</th>
                    <th className="px-6 py-3 font-semibold">المبلغ المطلوب</th>
                    <th className="px-6 py-3 font-semibold">حالة السداد</th>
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
                          inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {inv.status === 'paid' ? 'مستلمة بالخزينة ✓' : 'معلقة (يرجى السداد بالسنتر)'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {studentInvoices.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-400">لا توجد مطالبات أو فواتير مسجلة لحسابك.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'eval' && (
          <div>
            <h3 className="font-bold text-slate-800 text-sm mb-1">تقييم الكادر التدريسي</h3>
            <p className="text-[10px] text-slate-400 mb-4">رأيك يساعدنا على تحسين جودة التعليم واختيار أفضل المدرسين بالسنتر</p>

            <form onSubmit={handleSaveEvaluation} className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اختر المدرس *</label>
                <select
                  required
                  value={evalTeacherId}
                  onChange={(e) => setEvalTeacherId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="">اختر المعلم للتقييم</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">النجوم الممنوحة *</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setEvalStars(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= evalStars ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اكتب رأيك بصراحة وأمانة *</label>
                <textarea
                  required
                  value={evalComment}
                  onChange={(e) => setEvalComment(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs h-20"
                  placeholder="كيف كان شرح المعلم؟ هل هو متعاون؟..."
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                إرسال التقييم السري للإدارة
              </button>

              {evalSaved && (
                <div className="text-center text-xs text-emerald-800 bg-emerald-100 p-2 rounded-lg font-bold">
                  ✓ تم تسليم التقييم وإضافته لملف المعلم بسرية تامة!
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
