import React, { useState } from 'react';
import { Teacher, TeacherEvaluation } from '../types';
import { Plus, Search, Star, MessageSquare, Award, Coins, Phone, Mail, Edit2, Trash2 } from 'lucide-react';

interface TeacherManagerProps {
  teachers: Teacher[];
  evaluations: TeacherEvaluation[];
  onSaveTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
  onSaveEvaluation: (evaluation: TeacherEvaluation) => void;
  isReadOnly?: boolean;
}

export const TeacherManager: React.FC<TeacherManagerProps> = ({
  teachers,
  evaluations,
  onSaveTeacher,
  onDeleteTeacher,
  onSaveEvaluation,
  isReadOnly = false,
}) => {
  const [search, setSearch] = useState('');
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEvalModalOpen, setIsEvalModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [selectedTeacherForEval, setSelectedTeacherForEval] = useState<Teacher | null>(null);

  // Teacher fields
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [salaryType, setSalaryType] = useState<'fixed' | 'percentage' | 'per_session'>('percentage');
  const [salaryValue, setSalaryValue] = useState(70);
  const [barcode, setBarcode] = useState('');
  const [password, setPassword] = useState('');

  // Evaluation fields
  const [evalStudent, setEvalStudent] = useState('');
  const [evalRating, setEvalRating] = useState(5);
  const [evalComment, setEvalComment] = useState('');

  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setName('');
    setSubject('');
    setPhone('');
    setEmail('');
    setSalaryType('percentage');
    setSalaryValue(70);
    setBarcode(Math.floor(10000000 + Math.random() * 90000000).toString());
    setPassword('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setName(t.name);
    setSubject(t.subject);
    setPhone(t.phone);
    setEmail(t.email);
    setSalaryType(t.salaryType);
    setSalaryValue(t.salaryValue);
    setBarcode(t.barcode || t.id || '');
    setPassword(t.password || '');
    setIsModalOpen(true);
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim()) return;

    const teacherData: Teacher = {
      id: editingTeacher ? editingTeacher.id : 't_' + Date.now(),
      name,
      subject,
      phone,
      email,
      salaryType,
      salaryValue: Number(salaryValue),
      joinedDate: editingTeacher ? editingTeacher.joinedDate : new Date().toISOString().split('T')[0],
      rating: editingTeacher ? editingTeacher.rating : 5.0,
      barcode: barcode.trim() || undefined,
      password: password.trim() || undefined
    };

    onSaveTeacher(teacherData);
    setIsModalOpen(false);
  };

  const handleOpenEval = (t: Teacher) => {
    setSelectedTeacherForEval(t);
    setEvalStudent('');
    setEvalRating(5);
    setEvalComment('');
    setIsEvalModalOpen(true);
  };

  const handleSaveEval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTeacherForEval || !evalComment.trim()) return;

    const evalData: TeacherEvaluation = {
      id: 'ev_' + Date.now(),
      teacherId: selectedTeacherForEval.id,
      studentName: evalStudent.trim() || 'طالب مجهول',
      rating: evalRating,
      comment: evalComment,
      date: new Date().toISOString().split('T')[0]
    };

    onSaveEvaluation(evalData);
    setIsEvalModalOpen(false);
  };

  // Filter teachers
  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            إدارة الكادر التدريسي وتقييم الأداء
          </h2>
          <p className="text-xs text-slate-500">ملفات المدرسين، هياكل الرواتب، التقييمات وآراء الطلاب</p>
        </div>

        {!isReadOnly && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            إضافة مدرس جديد
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="ابحث باسم المدرس أو المادة..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
        />
      </div>

      {/* Grid of Teachers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTeachers.map((teacher) => {
          const teacherEvals = evaluations.filter(e => e.teacherId === teacher.id);
          const avgRating = teacherEvals.length > 0 
            ? (teacherEvals.reduce((acc, ev) => acc + ev.rating, 0) / teacherEvals.length).toFixed(1)
            : teacher.rating.toFixed(1);

          return (
            <div key={teacher.id} className="border border-slate-150 rounded-2xl p-5 hover:shadow-xs hover:border-slate-300 transition-all bg-slate-50/50 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-md">
                      {teacher.name.split(' ').slice(1, 3).map(n => n[0]).join('') || teacher.name[1]}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-xs">{teacher.name}</h3>
                      <div className="flex items-center gap-2">
                        <p className="text-[11px] font-semibold text-indigo-600">{teacher.subject}</p>
                        {teacher.password && (
                          <span className="inline-flex items-center text-[9px] font-bold text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded border border-indigo-100">
                            🔑 {teacher.password}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {avgRating} / 5
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {teacher.phone || 'بدون هاتف'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {teacher.email || 'بدون بريد'}
                  </div>
                  <div className="flex items-center gap-1.5 col-span-2 bg-white px-2 py-1.5 rounded-md border border-slate-100 mt-1">
                    <Coins className="w-3.5 h-3.5 text-indigo-500" />
                    <span className="font-semibold text-slate-700">هيكل الأرباح:</span>
                    {teacher.salaryType === 'percentage' && `عمولة نسبية (${teacher.salaryValue}%) من دفعات الحصة`}
                    {teacher.salaryType === 'per_session' && `سعر الحصة ثابت (${teacher.salaryValue} ج.م)`}
                    {teacher.salaryType === 'fixed' && `راتب شهري ثابت (${teacher.salaryValue} ج.م)`}
                  </div>
                </div>
              </div>

              {/* Evaluations Log / Mini Comment Section */}
              <div className="mt-4 border-t border-slate-200/60 pt-3">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-2">
                  <span className="font-bold text-slate-500">مراجعات الطلاب ({teacherEvals.length})</span>
                  <button
                    onClick={() => handleOpenEval(teacher)}
                    className="text-indigo-600 hover:underline font-bold flex items-center gap-1"
                  >
                    <MessageSquare className="w-3 h-3" />
                    أضف تقييم
                  </button>
                </div>

                <div className="space-y-1.5 max-h-24 overflow-y-auto">
                  {teacherEvals.length > 0 ? (
                    teacherEvals.map((ev) => (
                      <div key={ev.id} className="bg-white p-2 rounded-lg border border-slate-150 text-[10px]">
                        <div className="flex items-center justify-between font-bold text-slate-700 mb-0.5">
                          <span>{ev.studentName}</span>
                          <span className="text-amber-500">{'★'.repeat(ev.rating)}</span>
                        </div>
                        <p className="text-slate-500 italic">"{ev.comment}"</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 text-[10px] italic">لا توجد مراجعات مكتوبة للمدرس حتى الآن.</p>
                  )}
                </div>
              </div>

              {/* Edit/Delete Actions */}
              {!isReadOnly && (
                <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleOpenEdit(teacher)}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                  >
                    <Edit2 className="w-3 h-3" />
                    تعديل الملف
                  </button>
                  <button
                    onClick={() => onDeleteTeacher(teacher.id)}
                    className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    حذف المدرس
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Edit/Add Teacher Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">
                {editingTeacher ? 'تعديل ملف المدرس' : 'تسجيل مدرس جديد بالسنتر'}
              </h3>
            </div>

            <form onSubmit={handleSaveTeacher} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المدرس ثلاثي *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  placeholder="أدخل الاسم بالكامل"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">التخصص الدراسي *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    placeholder="مثال: فيزياء، رياضيات"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">رقم هاتف المدرس</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
                    placeholder="01xxxxxxxxx"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
                  placeholder="teacher@example.com"
                />
              </div>

              <div className="bg-indigo-50/30 p-3 rounded-xl border border-indigo-100">
                <label className="block text-xs font-bold text-indigo-900 mb-1">كلمة مرور المدرس الخاصة 🔑</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
                  placeholder="اتركه فارغاً للاعتماد على كلمة المرور العامة"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">رقم الباركود التعريفي (العضوية) 📸</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden font-mono"
                    placeholder="أدخل رمز الباركود أو انقر لتوليد كود تلقائي"
                  />
                  <button
                    type="button"
                    onClick={() => setBarcode(Math.floor(10000000 + Math.random() * 90000000).toString())}
                    className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold shrink-0 transition-colors"
                  >
                    توليد تلقائي ⚡
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <span className="block text-xs font-bold text-slate-700">هيكل احتساب الرواتب والعمولات</span>
                
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name="salaryType"
                      checked={salaryType === 'percentage'}
                      onChange={() => { setSalaryType('percentage'); setSalaryValue(70); }}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    نسبة مئوية (%)
                  </label>
                  
                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name="salaryType"
                      checked={salaryType === 'per_session'}
                      onChange={() => { setSalaryType('per_session'); setSalaryValue(150); }}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    قيمة ثابتة للحصة
                  </label>

                  <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name="salaryType"
                      checked={salaryType === 'fixed'}
                      onChange={() => { setSalaryType('fixed'); setSalaryValue(4000); }}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    راتب شهري ثابت
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">
                    {salaryType === 'percentage' && 'النسبة المئوية للمدرس من قيمة الحصة (مثلاً 75%)'}
                    {salaryType === 'per_session' && 'المستحق المالي لكل حصة يُقدمها المدرس بالجنيه'}
                    {salaryType === 'fixed' && 'قيمة الراتب الشهري الثابت بالجنيه المصري'}
                  </label>
                  <input
                    type="number"
                    required
                    value={salaryValue}
                    onChange={(e) => setSalaryValue(Number(e.target.value))}
                    className="w-2/3 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
                >
                  حفظ المدرس
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Evaluation Modal */}
      {isEvalModalOpen && selectedTeacherForEval && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-xs">
                إضافة تقييم أداء للمدرس: {selectedTeacherForEval.name}
              </h3>
            </div>

            <form onSubmit={handleSaveEval} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اسم الطالب أو المشرف المقيم</label>
                <input
                  type="text"
                  value={evalStudent}
                  onChange={(e) => setEvalStudent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                  placeholder="اتركه فارغاً لتقييم مجهول"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">التقييم بالنجوم *</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setEvalRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= evalRating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ملاحظات / رأي تفصيلي *</label>
                <textarea
                  required
                  value={evalComment}
                  onChange={(e) => setEvalComment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden h-20"
                  placeholder="شرح المدرس، التزامه، التفاعل في الحصة..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEvalModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-all"
                >
                  حفظ التقييم
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
