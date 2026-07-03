import React, { useState } from 'react';
import { Grade, Student, ClassGroup } from '../types';
import { 
  Layers, 
  Plus, 
  Trash2, 
  Edit, 
  Search, 
  AlertCircle, 
  BookOpen, 
  GraduationCap, 
  Users,
  CheckCircle,
  X,
  FileSpreadsheet
} from 'lucide-react';
import { exportToPDF } from '../utils/pdfExport';

interface GradeManagerProps {
  grades: Grade[];
  students: Student[];
  classGroups: ClassGroup[];
  onSaveGrade: (grade: Grade) => void;
  onDeleteGrade: (id: string) => void;
}

export function GradeManager({
  grades,
  students,
  classGroups,
  onSaveGrade,
  onDeleteGrade
}: GradeManagerProps) {
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [gradeName, setGradeName] = useState('');
  const [gradeNotes, setGradeNotes] = useState('');

  // Alerts/Errors
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!gradeName.trim()) {
      setError('يرجى إدخال اسم الصف الدراسي.');
      return;
    }

    // Check if name already exists (if adding new, or if editing to a different name)
    const normalizedNewName = gradeName.trim();
    const isDuplicate = grades.some(g => 
      g.id !== editingId && g.name.toLowerCase() === normalizedNewName.toLowerCase()
    );

    if (isDuplicate) {
      setError('هذا الصف الدراسي موجود بالفعل.');
      return;
    }

    const updatedGrade: Grade = {
      id: editingId || `gr_${Date.now()}`,
      name: normalizedNewName,
      notes: gradeNotes.trim() || undefined
    };

    onSaveGrade(updatedGrade);
    
    setSuccess(editingId ? 'تم تعديل الصف الدراسي بنجاح' : 'تم إضافة الصف الدراسي الجديد بنجاح');
    resetForm();

    setTimeout(() => {
      setSuccess('');
    }, 4000);
  };

  const resetForm = () => {
    setEditingId(null);
    setGradeName('');
    setGradeNotes('');
    setShowForm(false);
  };

  const handleEdit = (grade: Grade) => {
    setEditingId(grade.id);
    setGradeName(grade.name);
    setGradeNotes(grade.notes || '');
    setShowForm(true);
    setError('');
  };

  const handleDelete = (id: string, name: string) => {
    // Check if there are active students or class groups assigned to this grade
    const studentCount = students.filter(s => s.grade === name).length;
    const groupCount = classGroups.filter(g => g.grade === name).length;

    if (studentCount > 0 || groupCount > 0) {
      alert(`لا يمكن حذف هذا الصف الدراسي لوجود ${studentCount} طالب و ${groupCount} مجموعة دراسية مرتبطة به حالياً. يرجى تغيير صفوفهم أولاً.`);
      return;
    }

    if (confirm(`هل أنت متأكد من رغبتك في حذف الصف الدراسي: "${name}"؟`)) {
      onDeleteGrade(id);
      setSuccess('تم حذف الصف الدراسي بنجاح');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleExportPDF = () => {
    const headers = ['الصف الدراسي', 'عدد الطلاب الحاليين', 'عدد المجموعات الدراسية', 'الوصف والملاحظات'];
    const rows = filteredGrades.map(g => {
      const studentCount = students.filter(s => s.grade === g.name).length;
      const groupCount = classGroups.filter(gr => gr.grade === g.name).length;
      return [
        g.name,
        `${studentCount} طالب`,
        `${groupCount} مجموعة`,
        g.notes || '-'
      ];
    });

    exportToPDF({
      title: 'تقرير المراحل والصفوف الدراسية بالمركز',
      subtitle: `تاريخ التقرير: ${new Date().toISOString().split('T')[0]} - إجمالي الصفوف: ${grades.length}`,
      headers,
      rows: rows.length > 0 ? rows : [['-', '-', '-', '-']],
      summaryCards: [
        { title: 'إجمالي الصفوف الدراسية', value: `${grades.length} صفوف`, color: '#1e3a8a' },
        { title: 'إجمالي الطلاب الموزعين', value: `${students.length} طالب`, color: '#10b981' },
        { title: 'إجمالي المجموعات الدراسية', value: `${classGroups.length} مجموعة`, color: '#4f46e5' }
      ]
    });
  };

  // Filtered list
  const filteredGrades = grades.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (g.notes && g.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 text-right" id="grades-manager-root">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            إدارة الصفوف والمراحل الدراسية 🏫
          </h2>
          <p className="text-xs text-slate-500">قم بإضافة وتعديل الصفوف والمراحل التعليمية لتنظيم الطلاب والمجموعات الدراسية والاختبارات بشكل ديناميكي</p>
        </div>

        <div className="flex gap-2.5 self-stretch sm:self-auto">
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-3xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            تصدير المراحل (PDF)
          </button>
          
          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
                setError('');
              }
            }}
            className="px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'إلغاء' : 'إضافة صف دراسي جديد ➕'}
          </button>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-5 bg-slate-50 border border-slate-150 rounded-2xl animate-fade-in">
          <h3 className="text-xs font-extrabold text-slate-700 mb-4 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            {editingId ? 'تعديل بيانات الصف الدراسي' : 'تسجيل صف دراسي جديد'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">اسم الصف الدراسي *</label>
              <input
                type="text"
                value={gradeName}
                onChange={e => setGradeName(e.target.value)}
                placeholder="مثال: الصف الأول الإعدادي، الصف الثالث الثانوي، إلخ..."
                className="w-full px-3.5 py-2 border border-slate-250 rounded-xl text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">الوصف أو الملاحظات (اختياري)</label>
              <input
                type="text"
                value={gradeNotes}
                onChange={e => setGradeNotes(e.target.value)}
                placeholder="مثال: مرحلة التعليم الثانوي العام"
                className="w-full px-3.5 py-2 border border-slate-250 rounded-xl text-xs font-bold bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition-all"
            >
              إلغاء التراجع
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
            >
              {editingId ? 'حفظ التعديلات' : 'إضافة الآن 💾'}
            </button>
          </div>
        </form>
      )}

      {/* Grid of Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-indigo-500 block uppercase mb-1">إجمالي الصفوف</span>
            <span className="text-xl font-black text-indigo-900">{grades.length} مراحل</span>
          </div>
          <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center">
            <Layers className="w-5 h-5 text-indigo-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-emerald-500 block uppercase mb-1">الطلاب المسجلين</span>
            <span className="text-xl font-black text-emerald-900">{students.length} طلاب</span>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-emerald-600" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-violet-500 block uppercase mb-1">المجموعات الدراسية</span>
            <span className="text-xl font-black text-violet-900">{classGroups.length} مجموعات</span>
          </div>
          <div className="w-10 h-10 bg-violet-500/10 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-violet-600" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-4 relative">
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="ابحث عن صف دراسي أو مرحلة معينة..."
          className="w-full pr-10 pl-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold bg-slate-50 focus:bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
        />
        <Search className="w-4.5 h-4.5 text-slate-400 absolute right-3.5 top-3" />
      </div>

      {/* Table list */}
      <div className="bg-slate-50 rounded-2xl border border-slate-150 overflow-hidden">
        {filteredGrades.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100/90 text-slate-600 font-extrabold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">اسم الصف الدراسي</th>
                  <th className="px-6 py-3.5">الطلاب المسجلين</th>
                  <th className="px-6 py-3.5">المجموعات الدراسية</th>
                  <th className="px-6 py-3.5">الوصف والملاحظات</th>
                  <th className="px-6 py-3.5 text-left">العمليات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 bg-white">
                {filteredGrades.map(g => {
                  const studentCount = students.filter(s => s.grade === g.name).length;
                  const groupCount = classGroups.filter(gr => gr.grade === g.name).length;

                  return (
                    <tr key={g.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center font-extrabold text-blue-700">
                            {g.name.substring(0, 2)}
                          </div>
                          <span className="font-bold text-slate-800">{g.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">
                        <span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[11px] font-extrabold">
                          {studentCount} طلاب
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-700">
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full text-[11px] font-extrabold">
                          {groupCount} مجموعات
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-semibold">{g.notes || '-'}</td>
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(g)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded-lg transition-colors"
                            title="تعديل"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(g.id, g.name)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-rose-600 rounded-lg transition-colors"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 space-y-2">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">لا توجد صفوف دراسية مسجلة حالياً</p>
            <p className="text-[11px] text-slate-400">انقر على "إضافة صف دراسي جديد" لبدء تنظيم المراحل الدراسية بالمركز</p>
          </div>
        )}
      </div>
    </div>
  );
}
