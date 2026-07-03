import React, { useState } from 'react';
import { Question, Quiz, Homework, HomeworkSubmission, Student, Grade } from '../types';
import { Database, Plus, CheckCircle, HelpCircle, BookOpen, Clock, FilePlus, Edit3, Award } from 'lucide-react';

interface ContentManagerProps {
  questions: Question[];
  quizzes: Quiz[];
  homework: Homework[];
  submissions: HomeworkSubmission[];
  students: Student[];
  allGrades: Grade[];
  onSaveQuestion: (q: Question) => void;
  onSaveQuiz: (quiz: Quiz) => void;
  onSaveHomework: (hw: Homework) => void;
  onSaveHomeworkSubmission: (sub: HomeworkSubmission) => void;
  isReadOnly?: boolean;
}

export const ContentManager: React.FC<ContentManagerProps> = ({
  questions,
  quizzes,
  homework,
  submissions,
  students,
  allGrades = [],
  onSaveQuestion,
  onSaveQuiz,
  onSaveHomework,
  onSaveHomeworkSubmission,
  isReadOnly = false,
}) => {
  const grades = allGrades.length > 0 ? allGrades.map(g => g.name) : [
    'الصف الأول الثانوي',
    'الصف الثاني الثانوي',
    'الصف الثالث الثانوي'
  ];

  const [activeTab, setActiveTab] = useState<'bank' | 'quizzes' | 'homework'>('bank');

  // Question Form states
  const [isQModalOpen, setIsQModalOpen] = useState(false);
  const [qSubject, setQSubject] = useState('الفيزياء');
  const [qGrade, setQGrade] = useState(grades[0] || 'الصف الثالث الثانوي');
  const [qText, setQText] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qOpt4, setQOpt4] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qPoints, setQPoints] = useState(5);

  // Homework Form states
  const [isHwModalOpen, setIsHwModalOpen] = useState(false);
  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('الفيزياء');
  const [hwGrade, setHwGrade] = useState(grades[0] || 'الصف الثالث الثانوي');
  const [hwClassGroup, setHwClassGroup] = useState('مجموعة أ - فيزياء للثانوية العامة');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDue, setHwDue] = useState('');

  // Grading states
  const [selectedSubToGrade, setSelectedSubToGrade] = useState<HomeworkSubmission | null>(null);
  const [gradeScore, setGradeScore] = useState(100);
  const [gradeComment, setGradeComment] = useState('');

  const subjects = ['الفيزياء', 'الكيمياء', 'الرياضيات', 'اللغة العربية', 'اللغة الإنجليزية'];

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !qOpt1.trim() || !qOpt2.trim()) return;

    const questionData: Question = {
      id: 'q_' + Date.now(),
      subject: qSubject,
      grade: qGrade,
      questionText: qText,
      options: [qOpt1, qOpt2, qOpt3, qOpt4].filter(o => o.trim() !== ''),
      correctAnswer: qCorrect,
      points: Number(qPoints)
    };

    onSaveQuestion(questionData);
    setIsQModalOpen(false);

    // reset fields
    setQText('');
    setQOpt1('');
    setQOpt2('');
    setQOpt3('');
    setQOpt4('');
  };

  const handleSaveHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim() || !hwDesc.trim()) return;

    const hwData: Homework = {
      id: 'hw_' + Date.now(),
      title: hwTitle,
      subject: hwSubject,
      grade: hwGrade,
      classGroupId: 'g1', // placeholder
      classGroupName: hwClassGroup,
      teacherId: 't1',
      teacherName: 'أ. أحمد زويل (مكرر)',
      description: hwDesc,
      dueDate: hwDue || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0]
    };

    onSaveHomework(hwData);
    setIsHwModalOpen(false);

    // reset
    setHwTitle('');
    setHwDesc('');
    setHwDue('');
  };

  const handleGradeSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubToGrade) return;

    const updatedSub: HomeworkSubmission = {
      ...selectedSubToGrade,
      status: 'graded',
      grade: Number(gradeScore),
      teacherComment: gradeComment
    };

    onSaveHomeworkSubmission(updatedSub);
    setSelectedSubToGrade(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('bank')}
          className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
            activeTab === 'bank'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Database className="w-4 h-4" />
          بنك الأسئلة المركزي
        </button>

        <button
          onClick={() => setActiveTab('quizzes')}
          className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
            activeTab === 'quizzes'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Award className="w-4 h-4" />
          الاختبارات الإلكترونية والنتائج
        </button>

        <button
          onClick={() => setActiveTab('homework')}
          className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
            activeTab === 'homework'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          الواجبات المنزلية والتصحيح
        </button>
      </div>

      {activeTab === 'bank' && (
        <div>
          {/* Questions Bank */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">بنك الأسئلة التفاعلي</h3>
              <p className="text-[11px] text-slate-500">إضافة وتصنيف الأسئلة حسب المادة والصف لتكوين اختبارات دورية آلية</p>
            </div>

            {!isReadOnly && (
              <button
                onClick={() => setIsQModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                أضف سؤالاً للبنك
              </button>
            )}
          </div>

          <div className="space-y-3">
            {questions.map((q) => (
              <div key={q.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 hover:bg-slate-50 transition-all">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[9px] font-bold">{q.subject}</span>
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-600 rounded text-[9px] font-medium">{q.grade}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">الدرجة المخصصة: {q.points} نقاط</span>
                </div>

                <p className="font-bold text-slate-800 text-xs mb-3">{q.questionText}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className={`px-3 py-2 text-[11px] rounded-lg border flex items-center justify-between ${
                        idx === q.correctAnswer
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-bold'
                          : 'bg-white text-slate-600 border-slate-150'
                      }`}
                    >
                      <span>{idx + 1}. {opt}</span>
                      {idx === q.correctAnswer && <span className="text-[9px] text-emerald-600 font-extrabold">(الإجابة الصحيحة)</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'quizzes' && (
        <div>
          {/* Quizzes List */}
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-sm">الاختبارات الإلكترونية المدرجة</h3>
            <p className="text-[11px] text-slate-500">الاختبارات المفعلة لطلاب السنتر وتوقيتاتها الزمنية للحل والنتائج</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="border border-slate-200 rounded-2xl p-5 bg-white shadow-xs">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">{quiz.title}</h4>
                    <span className="text-[10px] text-indigo-600 font-bold">{quiz.subject} - {quiz.grade}</span>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {quiz.durationMinutes} دقيقة
                  </span>
                </div>

                <div className="text-[11px] text-slate-600 space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-150/75 mb-4">
                  <div>المدرس المشرف: {quiz.teacherName}</div>
                  <div>عدد الأسئلة الكلي: {quiz.questions.length} أسئلة</div>
                  <div className="font-semibold text-slate-700">الدرجة الإجمالية: {quiz.questions.reduce((sum, q) => sum + q.points, 0)} نقطة</div>
                </div>

                <span className="text-[10px] font-bold text-slate-400">تاريخ الإنشاء: {quiz.createdAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'homework' && (
        <div>
          {/* Homework and corrective screen */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">مشاركة الواجبات وتصحيح الإجابات</h3>
              <p className="text-[11px] text-slate-500">نشر الواجبات الأسبوعية وتصحيح كراسات الطلاب وإعطاء الملاحظات الفردية والتقييم بالدرجات</p>
            </div>

            {!isReadOnly && (
              <button
                onClick={() => setIsHwModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-xs font-semibold shadow-xs border border-blue-950"
              >
                <Plus className="w-3.5 h-3.5" />
                مشاركة واجب جديد
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Homework List */}
            <div className="lg:col-span-1 space-y-3 border-l border-slate-100 pl-4">
              <span className="block text-xs font-bold text-slate-500 mb-2">الواجبات النشطة</span>
              {homework.map((hw) => (
                <div key={hw.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 text-xs mb-1">{hw.title}</h4>
                  <p className="text-[10px] text-indigo-600 font-semibold mb-2">{hw.classGroupName}</p>
                  <p className="text-[10px] text-slate-500 mb-3">{hw.description}</p>
                  <div className="text-[9px] text-slate-400 flex justify-between font-medium">
                    <span>ميعاد التسليم الأقصى:</span>
                    <span className="text-red-500 font-semibold">{hw.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Submissions to Correct */}
            <div className="lg:col-span-2 space-y-3">
              <span className="block text-xs font-bold text-slate-500 mb-2">إجابات الطلاب الواردة والتصحيح ({submissions.length})</span>
              <div className="space-y-3">
                {submissions.map((sub) => {
                  const isGraded = sub.status === 'graded';
                  return (
                    <div
                      key={sub.id}
                      className={`p-4 border rounded-2xl transition-all ${
                        isGraded
                          ? 'bg-emerald-50/20 border-emerald-100'
                          : 'bg-white border-amber-100 shadow-xs'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <span className="font-bold text-slate-800 text-xs">{sub.studentName}</span>
                          <span className="text-[10px] text-slate-400 block">واجب: {sub.homeworkTitle}</span>
                        </div>

                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          isGraded ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {isGraded ? `تم التصحيح والدرجة: ${sub.grade}/100` : 'معلق بحاجة لتصحيح'}
                        </span>
                      </div>

                      <div className="bg-slate-50 p-2.5 rounded-lg text-[10px] text-slate-600 mb-3 font-medium">
                        <span className="font-bold text-slate-700 block mb-0.5">حل الطالب:</span>
                        "{sub.textAnswer || 'لم يقدم حل نصي (تم تسليم ورقي)'}"
                      </div>

                      {isGraded ? (
                        <div className="text-[10px] text-slate-500 italic bg-emerald-50/40 p-2 rounded-lg border border-emerald-100/50">
                          <span className="font-bold text-emerald-800 block not-italic">تعليق المدرس:</span>
                          "{sub.teacherComment || 'لا يوجد تعليق'}"
                        </div>
                      ) : (
                        !isReadOnly && (
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => {
                                setSelectedSubToGrade(sub);
                                setGradeScore(100);
                                setGradeComment('');
                              }}
                              className="px-3 py-1 bg-blue-800 hover:bg-blue-900 text-white rounded-md text-[10px] font-bold shadow-2xs transition-colors border border-blue-950"
                            >
                              تصحيح وإعطاء درجة
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grading Modal */}
      {selectedSubToGrade && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-xs">تصحيح كراسة الطالب: {selectedSubToGrade.studentName}</h3>
            </div>

            <form onSubmit={handleGradeSubmission} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">الدرجة المقدرة من 100 *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradeScore}
                  onChange={(e) => setGradeScore(Number(e.target.value))}
                  className="w-1/2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">توجيه أو تعليق المدرس</label>
                <textarea
                  value={gradeComment}
                  onChange={(e) => setGradeComment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs h-20"
                  placeholder="مثال: مجهود رائع، الرجاء مراجعة قانون أوم مرة أخرى."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedSubToGrade(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 shadow-xs"
                >
                  حفظ الدرجة وتصحيح الواجب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Question Modal */}
      {isQModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">إضافة سؤال جديد لبنك الأسئلة</h3>
            </div>

            <form onSubmit={handleSaveQuestion} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">المادة</label>
                  <select
                    value={qSubject}
                    onChange={(e) => setQSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">الصف المستهدف</label>
                  <select
                    value={qGrade}
                    onChange={(e) => setQGrade(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    {grades.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">نص السؤال الكهربي أو العلمي *</label>
                <textarea
                  required
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs h-16"
                  placeholder="اكتب صيغة السؤال بوضوح..."
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-bold text-slate-700">الخيارات الأربعة</span>
                <input
                  type="text"
                  required
                  value={qOpt1}
                  onChange={(e) => setQOpt1(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  placeholder="الخيار الأول *"
                />
                <input
                  type="text"
                  required
                  value={qOpt2}
                  onChange={(e) => setQOpt2(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  placeholder="الخيار الثاني *"
                />
                <input
                  type="text"
                  value={qOpt3}
                  onChange={(e) => setQOpt3(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  placeholder="الخيار الثالث (اختياري)"
                />
                <input
                  type="text"
                  value={qOpt4}
                  onChange={(e) => setQOpt4(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  placeholder="الخيار الرابع (اختياري)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">رقم الإجابة الصحيحة *</label>
                  <select
                    value={qCorrect}
                    onChange={(e) => setQCorrect(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    <option value={0}>الخيار الأول</option>
                    <option value={1}>الخيار الثاني</option>
                    <option value={2}>الخيار الثالث</option>
                    <option value={3}>الخيار الرابع</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">النقاط (الدرجات)</label>
                  <input
                    type="number"
                    required
                    value={qPoints}
                    onChange={(e) => setQPoints(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsQModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700"
                >
                  تأكيد وحفظ بالبنك
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Homework Modal */}
      {isHwModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">مشاركة واجب منزلي جديد</h3>
            </div>

            <form onSubmit={handleSaveHomework} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">عنوان الواجب الدراسي *</label>
                <input
                  type="text"
                  required
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: واجب قوانين نيوتن والسرعة"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">المادة</label>
                  <select
                    value={hwSubject}
                    onChange={(e) => setHwSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">الصف</label>
                  <select
                    value={hwGrade}
                    onChange={(e) => setHwGrade(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    {grades.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المجموعة / الكلاس *</label>
                <input
                  type="text"
                  required
                  value={hwClassGroup}
                  onChange={(e) => setHwClassGroup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">تاريخ التسليم الأقصى *</label>
                <input
                  type="date"
                  required
                  value={hwDue}
                  onChange={(e) => setHwDue(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">تفاصيل الواجب والأسئلة المطلوبة *</label>
                <textarea
                  required
                  value={hwDesc}
                  onChange={(e) => setHwDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs h-20"
                  placeholder="المسائل، الصفحات، أو التمارين المطلوبة بالتفصيل..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsHwModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg text-xs font-semibold hover:bg-blue-900 border border-blue-950"
                >
                  نشر وإرسال للطلاب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
