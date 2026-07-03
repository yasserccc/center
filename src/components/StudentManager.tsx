import React, { useState } from 'react';
import { Student, ClassGroup, Grade } from '../types';
import { Plus, Search, Edit2, Trash2, Filter, GraduationCap, Phone, ShieldCheck, UserCheck, Printer, FileText } from 'lucide-react';
import { exportToPDF } from '../utils/pdfExport';

interface StudentManagerProps {
  students: Student[];
  classGroups: ClassGroup[];
  allGrades: Grade[];
  onSaveStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  isReadOnly?: boolean;
}

export const StudentManager: React.FC<StudentManagerProps> = ({
  students,
  classGroups,
  allGrades = [],
  onSaveStudent,
  onDeleteStudent,
  isReadOnly = false,
}) => {
  const grades = allGrades.length > 0 ? allGrades.map(g => g.name) : [
    'الصف الأول الثانوي',
    'الصف الثاني الثانوي',
    'الصف الثالث الثانوي'
  ];

  const [search, setSearch] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterGroup, setFilterGroup] = useState('');
  
  // Form modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Form fields
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(grades[0] || 'الصف الأول الثانوي');
  const [school, setSchool] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [barcode, setBarcode] = useState('');
  const [password, setPassword] = useState('');
  const [parentPassword, setParentPassword] = useState('');

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setName('');
    setGrade(grades[0] || 'الصف الأول الثانوي');
    setSchool('');
    setStudentPhone('');
    setParentPhone('');
    setSelectedGroups([]);
    setNotes('');
    setBarcode(Math.floor(10000000 + Math.random() * 90000000).toString());
    setPassword('');
    setParentPassword('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setName(student.name);
    setGrade(student.grade);
    setSchool(student.school);
    setStudentPhone(student.studentPhone);
    setParentPhone(student.parentPhone);
    setSelectedGroups(student.groupIds || []);
    setNotes(student.notes || '');
    setBarcode(student.barcode || student.id || '');
    setPassword(student.password || '');
    setParentPassword(student.parentPassword || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const studentData: Student = {
      id: editingStudent ? editingStudent.id : 'st_' + Date.now(),
      name,
      grade,
      school,
      studentPhone,
      parentPhone,
      groupIds: selectedGroups,
      notes,
      joinedDate: editingStudent ? editingStudent.joinedDate : new Date().toISOString().split('T')[0],
      status: editingStudent ? editingStudent.status : 'active',
      barcode: barcode.trim() || undefined,
      password: password.trim() || undefined,
      parentPassword: parentPassword.trim() || undefined
    };

    onSaveStudent(studentData);
    setIsModalOpen(false);
  };

  const toggleGroupSelection = (groupId: string) => {
    if (selectedGroups.includes(groupId)) {
      setSelectedGroups(selectedGroups.filter(id => id !== groupId));
    } else {
      setSelectedGroups([...selectedGroups, groupId]);
    }
  };

  // Filtering logic
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) || 
                          student.studentPhone.includes(search) || 
                          student.parentPhone.includes(search);
    const matchesGrade = filterGrade ? student.grade === filterGrade : true;
    const matchesGroup = filterGroup ? student.groupIds.includes(filterGroup) : true;
    return matchesSearch && matchesGrade && matchesGroup;
  });

  const exportToCSV = () => {
    const headers = 'الاسم,الصف,المدرسة,رقم الطالب,رقم ولي الأمر,تاريخ الانضمام\n';
    const rows = filteredStudents.map(s => 
      `"${s.name}","${s.grade}","${s.school}","${s.studentPhone}","${s.parentPhone}","${s.joinedDate}"`
    ).join('\n');
    
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `طلاب_السنتر_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const headers = ['كود الطالب', 'الاسم', 'الصف الدراسي', 'المدرسة', 'رقم الهاتف', 'رقم ولي الأمر', 'تاريخ الانضمام'];
    const rows = filteredStudents.map(s => [
      `#${s.id}`,
      s.name,
      s.grade,
      s.school || 'غير محدد',
      s.studentPhone,
      s.parentPhone,
      s.joinedDate
    ]);
    exportToPDF({
      title: 'كشف بيانات الطلاب المفلترين بالسنتر',
      headers,
      rows,
      summaryCards: [
        { title: 'إجمالي الطلاب بالقائمة المفلترة', value: `${filteredStudents.length} طلاب`, color: '#1e3a8a' },
        ...grades.slice(0, 3).map((gName, idx) => {
          const colors = ['#0284c7', '#4f46e5', '#10b981'];
          return {
            title: gName,
            value: `${filteredStudents.filter(s => s.grade === gName).length} طلاب`,
            color: colors[idx % colors.length]
          };
        })
      ]
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-600" />
            إدارة بيانات وقوائم الطلاب
          </h2>
          <p className="text-xs text-slate-500">عرض وتسجيل وتعديل بيانات الطلاب وتقسيم المجموعات</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportToCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all border border-slate-200"
          >
            <Printer className="w-3.5 h-3.5" />
            تصدير ملف Excel
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-semibold transition-all border border-rose-200"
          >
            <FileText className="w-3.5 h-3.5" />
            تصدير كـ PDF 📄
          </button>
          
          {!isReadOnly && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded-xl text-xs font-semibold shadow-xs transition-all border border-blue-950"
            >
              <Plus className="w-4 h-4" />
              تسجيل طالب جديد
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="relative md:col-span-2">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث باسم الطالب، رقم الهاتف أو ولي الأمر..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pr-9 pl-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
        </div>

        <div>
          <select
            value={filterGrade}
            onChange={(e) => setFilterGrade(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          >
            <option value="">جميع الصفوف الدراسية</option>
            {grades.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div>
          <select
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          >
            <option value="">جميع المجموعات / الحصص</option>
            {classGroups.map(g => (
              <option key={g.id} value={g.id}>{g.name} ({g.teacherName})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table / List */}
      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-right text-xs">
          <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 font-semibold">كود الطالب</th>
              <th className="px-6 py-3 font-semibold">اسم الطالب</th>
              <th className="px-6 py-3 font-semibold">الصف الدراسي</th>
              <th className="px-6 py-3 font-semibold">المدرسة</th>
              <th className="px-6 py-3 font-semibold">هواتف التواصل</th>
              <th className="px-6 py-3 font-semibold">المجموعات المشترك بها</th>
              <th className="px-6 py-3 font-semibold text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-4 font-mono font-medium text-slate-500">#{student.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-800">{student.name}</div>
                    <div className="text-[10px] text-slate-400">انضم في: {student.joinedDate}</div>
                    {(student.password || student.parentPassword) && (
                      <div className="flex flex-col gap-0.5 mt-1">
                        {student.password && (
                          <span className="inline-flex items-center text-[9px] font-bold text-indigo-600 bg-indigo-50/50 px-1 py-0.5 rounded border border-indigo-100 w-fit">
                            🔑 الطالب: {student.password}
                          </span>
                        )}
                        {student.parentPassword && (
                          <span className="inline-flex items-center text-[9px] font-bold text-emerald-600 bg-emerald-50/50 px-1 py-0.5 rounded border border-emerald-100 w-fit">
                            🔑 ولي الأمر: {student.parentPassword}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-md font-medium text-[11px]">
                      {student.grade}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-medium">{student.school || 'غير محدد'}</td>
                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone className="w-3 h-3 text-slate-400" />
                      الطالب: {student.studentPhone}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <ShieldCheck className="w-3 h-3 text-emerald-500" />
                      ولي الأمر: {student.parentPhone}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1 max-w-[200px]">
                      {student.groupIds && student.groupIds.length > 0 ? (
                        student.groupIds.map((gid) => {
                          const group = classGroups.find(c => c.id === gid);
                          return (
                            <span key={gid} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] border border-slate-200">
                              {group ? group.name.split(' - ')[1] || group.name : 'مجموعة محذوفة'}
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-slate-400 text-[10px]">غير مسجل بمجموعات</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(student)}
                        className="p-1.5 hover:bg-amber-50 hover:text-amber-600 text-slate-400 rounded-lg transition-colors"
                        title="تعديل البيانات"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {!isReadOnly && (
                        <button
                          onClick={() => onDeleteStudent(student.id)}
                          className="p-1.5 hover:bg-red-50 hover:text-red-600 text-slate-400 rounded-lg transition-colors"
                          title="حذف الطالب"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                  لم يتم العثور على أي طلاب يطابقون خيارات البحث.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Student Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">
                {editingStudent ? 'تعديل بيانات الطالب' : 'تسجيل طالب جديد في السنتر'}
              </h3>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">اسم الطالب رباعي *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  placeholder="مثال: أحمد محمد علي حسن"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">الصف الدراسي *</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    {grades.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">المدرسة</label>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    placeholder="مثال: السعيدية الثانوية"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">رقم هاتف الطالب</label>
                  <input
                    type="tel"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
                    placeholder="01xxxxxxxxx"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">رقم هاتف ولي الأمر *</label>
                  <input
                    type="tel"
                    required
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
                    placeholder="01xxxxxxxxx"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-indigo-50/30 p-3 rounded-xl border border-indigo-100">
                <div>
                  <label className="block text-xs font-bold text-indigo-900 mb-1">كلمة مرور الطالب الخاصة 🔑</label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    placeholder="اتركه فارغاً للاعتماد على كلمة المرور العامة"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-indigo-900 mb-1">كلمة مرور ولي الأمر الخاصة 🔑</label>
                  <input
                    type="text"
                    value={parentPassword}
                    onChange={(e) => setParentPassword(e.target.value)}
                    className="w-full bg-white border border-indigo-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
                    placeholder="اتركه فارغاً للاعتماد على كلمة المرور العامة"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">رقم الباركود التعريفي (العضوية) 📸</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden font-mono"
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

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">تنسيب المجموعات والمواد الدراسية</label>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 max-h-32 overflow-y-auto space-y-2">
                  {classGroups.length > 0 ? (
                    classGroups.map(g => (
                      <label key={g.id} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedGroups.includes(g.id)}
                          onChange={() => toggleGroupSelection(g.id)}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span>{g.name} - <span className="text-slate-400 text-[10px]">({g.teacherName})</span></span>
                      </label>
                    ))
                  ) : (
                    <span className="text-slate-400 text-[11px]">لا توجد مجموعات مسجلة بالسنتر حالياً</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ملاحظات طبية أو خاصة</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden h-16"
                  placeholder="أية معلومات هامة تخص الطالب..."
                />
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
                  className="px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-xs font-semibold shadow-xs transition-all border border-blue-950"
                >
                  حفظ الطالب
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
