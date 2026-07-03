import React, { useState } from 'react';
import { ClassGroup, Student, Teacher, Grade } from '../types';
import { Users, Plus, BookOpen, Clock, MapPin, BadgeDollarSign, CalendarDays, Trash2, Edit, CheckSquare, Square, Check, X } from 'lucide-react';

interface GroupManagerProps {
  classGroups: ClassGroup[];
  students: Student[];
  teachers: Teacher[];
  allGrades: Grade[];
  onSaveClassGroup: (group: ClassGroup) => void;
  onDeleteClassGroup: (id: string) => void;
  isReadOnly?: boolean;
}

export const GroupManager: React.FC<GroupManagerProps> = ({
  classGroups,
  students,
  teachers,
  allGrades = [],
  onSaveClassGroup,
  onDeleteClassGroup,
  isReadOnly = false,
}) => {
  const gradesList = allGrades.length > 0 ? allGrades.map(g => g.name) : [
    'الصف الأول الثانوي',
    'الصف الثاني الثانوي',
    'الصف الثالث الثانوي'
  ];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ClassGroup | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [grade, setGrade] = useState(gradesList[0] || 'الصف الثالث الثانوي');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [time, setTime] = useState('10:00 ص');
  const [room, setRoom] = useState('قاعة ابن سينا');
  const [price, setPrice] = useState<number>(150);
  const [paymentType, setPaymentType] = useState<'monthly' | 'per_session'>('per_session');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  const daysOfWeekList = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  const handleOpenAdd = () => {
    setEditingGroup(null);
    setName('');
    setSubject('');
    if (teachers.length > 0) {
      setTeacherId(teachers[0].id);
      setTeacherName(teachers[0].name);
    } else {
      setTeacherId('t_custom');
      setTeacherName('');
    }
    setGrade(gradesList[0] || 'الصف الثالث الثانوي');
    setSelectedDays([]);
    setTime('10:00 ص');
    setRoom('قاعة ابن سينا');
    setPrice(150);
    setPaymentType('per_session');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (group: ClassGroup) => {
    setEditingGroup(group);
    setName(group.name);
    setSubject(group.subject);
    setTeacherId(group.teacherId || 't_custom');
    setTeacherName(group.teacherName);
    setGrade(group.grade);
    setSelectedDays(group.daysOfWeek || (group.dayOfWeek ? group.dayOfWeek.split('، ') : []));
    setTime(group.time);
    setRoom(group.room);
    setPrice(group.price);
    setPaymentType(group.paymentType || 'per_session');
    setIsModalOpen(true);
  };

  const toggleDay = (day: string) => {
    if (selectedDays.includes(day)) {
      setSelectedDays(selectedDays.filter(d => d !== day));
    } else {
      setSelectedDays([...selectedDays, day]);
    }
  };

  const handleTeacherChange = (id: string) => {
    setTeacherId(id);
    if (id === 't_custom') {
      setTeacherName('');
    } else {
      const selected = teachers.find(t => t.id === id);
      if (selected) {
        setTeacherName(selected.name);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || selectedDays.length === 0) {
      alert('الرجاء تعبئة الحقول المطلوبة وتحديد يوم واحد على الأقل للمجموعة');
      return;
    }

    // Sort days to match chronological order
    const sortedDays = [...selectedDays].sort((a, b) => {
      return daysOfWeekList.indexOf(a) - daysOfWeekList.indexOf(b);
    });

    const groupData: ClassGroup = {
      id: editingGroup ? editingGroup.id : 'g_' + Date.now(),
      name,
      subject,
      teacherId,
      teacherName: teacherId === 't_custom' ? teacherName : (teachers.find(t => t.id === teacherId)?.name || teacherName || 'مدرس خارجي'),
      grade,
      dayOfWeek: sortedDays.join('، '),
      daysOfWeek: sortedDays,
      time,
      room,
      price: Number(price),
      paymentType,
    };

    onSaveClassGroup(groupData);
    setIsModalOpen(false);
  };

  const filteredGroups = classGroups.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.teacherName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            قسم إدارة المجموعات والفرق الدراسية
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            تحديد جدول أيام المجموعات، ربط المدرسين، وضبط قيم وطريقة السداد (حصة / شهري)
          </p>
        </div>

        {!isReadOnly && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            إنشاء مجموعة جديدة
          </button>
        )}
      </div>

      {/* Filter and stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <input
            type="text"
            placeholder="البحث عن مجموعة بالاسم، المادة أو المدرس..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden"
          />
        </div>
        <div className="bg-indigo-50/50 rounded-xl px-4 py-2.5 border border-indigo-100 flex items-center justify-between text-xs text-indigo-950 font-bold">
          <span>إجمالي الشعب والمجموعات:</span>
          <span className="text-sm text-indigo-700 bg-white px-2 py-0.5 rounded-lg border border-indigo-200">{classGroups.length} مجموعة</span>
        </div>
      </div>

      {/* Main Groups List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGroups.map((group) => {
          const enrolledCount = students.filter(s => s.groupIds && s.groupIds.includes(group.id)).length;
          const currentGroupDays = group.daysOfWeek || (group.dayOfWeek ? group.dayOfWeek.split('، ') : []);

          return (
            <div
              key={group.id}
              className="border border-slate-200 rounded-2xl hover:border-indigo-300 transition-all hover:shadow-xs flex flex-col justify-between bg-white overflow-hidden relative"
            >
              <div className="p-5">
                {/* Header info */}
                <div className="flex justify-between items-start gap-2 mb-3">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">{group.name}</h3>
                    <p className="text-[11px] text-indigo-600 font-bold mt-0.5 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {group.subject} - {group.grade}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black shrink-0 ${
                    group.paymentType === 'monthly'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  }`}>
                    {group.paymentType === 'monthly' ? 'اشتراك شهري' : 'سداد بالحصة'}
                  </span>
                </div>

                {/* Main attributes */}
                <div className="space-y-2 mt-4 text-xs text-slate-600">
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2">
                    {/* Selected Days list */}
                    <div className="flex items-start gap-1.5 flex-col">
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-indigo-500" />
                        أيام الحضور والجدول الأسبوعي:
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {currentGroupDays.map((day, dIdx) => (
                          <span
                            key={dIdx}
                            className="bg-indigo-600/10 text-indigo-800 text-[10px] font-extrabold px-2 py-0.5 rounded-md"
                          >
                            {day}
                          </span>
                        ))}
                        {currentGroupDays.length === 0 && (
                          <span className="text-[10px] text-red-500 font-bold">لم يتم تحديد أيام أسبوعية!</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-2 pt-1">
                    <div className="flex items-center gap-1 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-medium">الموعد:</span>
                      <span className="font-bold text-slate-800">{group.time}</span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px]">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-medium">القاعة:</span>
                      <span className="font-bold text-slate-800">{group.room}</span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] col-span-2">
                      <BadgeDollarSign className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="font-medium">قيمة الاشتراك:</span>
                      <span className="font-extrabold text-emerald-700">
                        {group.price} ج.م
                        <span className="text-[10px] text-slate-500 font-semibold">
                          {group.paymentType === 'monthly' ? ' / شهرياً' : ' / حصة'}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer info & Actions */}
              <div className="bg-slate-50/50 px-5 py-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Users className="w-3.5 h-3.5 text-blue-500" />
                  <span>الطلاب المقيدين:</span>
                  <span className="font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded-md border border-slate-200">{enrolledCount} طالب</span>
                </div>

                {!isReadOnly && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEdit(group)}
                      className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors flex items-center justify-center"
                      title="تعديل المجموعة"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`⚠️ هل أنت متأكد من حذف مجموعة "${group.name}"؟`)) {
                          onDeleteClassGroup(group.id);
                        }
                      }}
                      className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition-colors flex items-center justify-center"
                      title="حذف المجموعة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filteredGroups.length === 0 && (
          <div className="col-span-full bg-slate-50 rounded-2xl p-12 text-center border border-dashed border-slate-200">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="font-bold text-slate-700 text-sm">لا توجد مجموعات مطابقة لبحثك</h3>
            <p className="text-[11px] text-slate-500 mt-1">يرجى تغيير عبارة البحث أو إضافة مجموعة دراسية جديدة بالمركز.</p>
          </div>
        )}
      </div>

      {/* Add / Edit Group Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">
                {editingGroup ? `تعديل بيانات: ${editingGroup.name}` : 'إنشاء مجموعة دراسية جديدة'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">اسم المجموعة *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  placeholder="مثال: مجموعة أ - فيزياء متقدم"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المادة الدراسية *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                    placeholder="فيزياء، كيمياء..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المرحلة / الصف الدراسي</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  >
                    {gradesList.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">المدرس المسؤول *</label>
                <select
                  value={teacherId}
                  onChange={(e) => handleTeacherChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 mb-2"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
                  ))}
                  <option value="t_custom">مدرس خارجي آخر...</option>
                </select>

                {teacherId === 't_custom' && (
                  <input
                    type="text"
                    required
                    placeholder="أدخل اسم المدرس يدوياً..."
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                )}
              </div>

              {/* Days of the Week Selection (Multi-select) */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <label className="block text-xs font-bold text-indigo-950 mb-2">
                  أيام الحضور والجدول الأسبوعي * (اختر يومًا أو أكثر)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {daysOfWeekList.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-2xs'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5" /> : null}
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">وقت البدء (مثال: 12:30 م)</label>
                  <input
                    type="text"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">القاعة أو الغرفة الدراسية</label>
                  <input
                    type="text"
                    required
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Payment Type and Price Section */}
              <div className="grid grid-cols-2 gap-3 bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100/70">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">طريقة الدفع واحتساب السعر</label>
                  <select
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="per_session">بالحصة</option>
                    <option value="monthly">اشتراك شهري</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">المبلغ المطلوب (ج.م) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500"
                    placeholder="150"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs"
                >
                  {editingGroup ? 'تحديث البيانات' : 'حفظ المجموعة الدراسية'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
