import React, { useState } from 'react';
import { Notification, Student, ClassGroup } from '../types';
import { Send, MessageSquare, Plus, Bell, Check, User, Calendar, AlertCircle } from 'lucide-react';

interface CommunicationManagerProps {
  notifications: Notification[];
  students: Student[];
  classGroups: ClassGroup[];
  onSaveNotification: (note: Notification) => void;
  onDeleteNotification: (id: string) => void;
  isReadOnly?: boolean;
}

export const CommunicationManager: React.FC<CommunicationManagerProps> = ({
  notifications,
  students,
  classGroups,
  onSaveNotification,
  onDeleteNotification,
  isReadOnly = false,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState<'all' | 'admin' | 'supervisor' | 'teacher' | 'student' | 'parent'>('all');

  // WhatsApp helper state
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [waType, setWaType] = useState<'absence' | 'payment' | 'grade'>('absence');
  const [customGrade, setCustomGrade] = useState('95');
  const [customQuiz, setCustomQuiz] = useState('اختبار الكهربية الأول');

  const handleCreateNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const noteData: Notification = {
      id: 'n_' + Date.now(),
      title,
      message,
      recipientRole: role,
      date: new Date().toISOString().split('T')[0],
      senderName: 'إدارة السنتر'
    };

    onSaveNotification(noteData);
    setIsModalOpen(false);

    // reset
    setTitle('');
    setMessage('');
  };

  // Generate WhatsApp text & link
  const getWhatsAppLink = () => {
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return '';

    let text = '';
    const parentPhoneFormatted = student.parentPhone.startsWith('0') 
      ? '2' + student.parentPhone 
      : student.parentPhone;

    if (waType === 'absence') {
      text = `السلام عليكم ورحمة الله وبركاته، نحيطكم علماً بغياب الطالب (أحمد محمود العشري) عن حصة الفيزياء المقررة اليوم بسنتر اليسر التعليمي. يرجى المتابعة والحرص على الحضور للأهمية. شكرًا لكم.`;
    } else if (waType === 'payment') {
      text = `السلام عليكم ورحمة الله وبركاته، نود تذكيركم بموعد سداد الاشتراك الشهري لسنتر اليسر التعليمي الخاص بالطالب (أحمد محمود العشري) بقيمة 400 ج.م. شاكرين تعاونكم معنا.`;
    } else if (waType === 'grade') {
      text = `السلام عليكم ورحمة الله وبركاته، يسعدنا إعلامكم بتفوق الطالب (أحمد محمود العشري) في اختبار (اختبار الفيزياء الدوري) حيث حصل على درجة ممتازة (${customGrade} / 100). نتمنى له دوام النجاح والتفوق.`;
    }

    // fallback custom replace if any student is selected
    if (student) {
      text = text.replace('أحمد محمود العشري', student.name);
    }

    return `https://api.whatsapp.com/send?phone=${parentPhoneFormatted}&text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Side: System Notifications Feed */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <Bell className="w-5 h-5 text-blue-600" />
                الإعلانات والتنبيهات الداخلية
              </h3>
              <p className="text-[10px] text-slate-500">الإشعارات المعروضة داخل لوحة تحكم المعلمين والطلاب وأولياء الأمور</p>
            </div>

            {!isReadOnly && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-xs font-semibold transition-all shadow-2xs border border-blue-950"
              >
                <Plus className="w-3.5 h-3.5" />
                أرسل تنبيهاً جديداً
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {notifications.map((note) => (
              <div key={note.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-150 relative">
                <div className="flex justify-between items-start mb-1.5">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    note.recipientRole === 'parent' 
                      ? 'bg-purple-100 text-purple-800' 
                      : note.recipientRole === 'student'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    موجه إلى: {
                      note.recipientRole === 'all' && 'جميع المستخمين' ||
                      note.recipientRole === 'parent' && 'أولياء الأمور' ||
                      note.recipientRole === 'student' && 'الطلاب' ||
                      note.recipientRole === 'teacher' && 'المعلمين' ||
                      note.recipientRole === 'admin' && 'الإدارة'
                    }
                  </span>
                  <span className="text-[9px] text-slate-400">{note.date}</span>
                </div>

                <h4 className="font-bold text-slate-800 text-xs mb-1">{note.title}</h4>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">"{note.message}"</p>
                <span className="block text-[9px] text-slate-400 mt-2 font-bold">بواسطة: {note.senderName}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: WhatsApp Instant Notification Integration */}
        <div className="space-y-4 border-r border-slate-100 pr-0 lg:pr-6">
          <div>
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-emerald-600" />
              منظومة الرسائل التذكيرية للواتساب
            </h3>
            <p className="text-[10px] text-slate-500">إرسال تنبيهات فورية لأولياء الأمور بنقرة واحدة بدون الحاجة لاشتراكات مدفوعة</p>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">اختر الطالب المستهدف *</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="">-- اختر من قوائم طلاب السنتر --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>
                ))}
              </select>
            </div>

            {selectedStudentId && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">نوع التنبيه الموجه لولي الأمر *</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setWaType('absence')}
                      className={`py-2 px-1 rounded-lg border text-[10px] font-bold text-center transition-all ${
                        waType === 'absence'
                          ? 'bg-red-500 border-red-500 text-white'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      ⚠️ إخطار غياب
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaType('payment')}
                      className={`py-2 px-1 rounded-lg border text-[10px] font-bold text-center transition-all ${
                        waType === 'payment'
                          ? 'bg-amber-500 border-amber-500 text-white'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      💸 تذكير بالدفع
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaType('grade')}
                      className={`py-2 px-1 rounded-lg border text-[10px] font-bold text-center transition-all ${
                        waType === 'grade'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      🏆 نتيجة اختبار
                    </button>
                  </div>
                </div>

                {waType === 'grade' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">الدرجة المقدرة</label>
                      <input
                        type="text"
                        value={customGrade}
                        onChange={(e) => setCustomGrade(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-500 mb-1">اسم الاختبار</label>
                      <input
                        type="text"
                        value={customQuiz}
                        onChange={(e) => setCustomQuiz(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}

                <div className="bg-white p-3.5 rounded-xl border border-slate-150 text-[11px] text-slate-600">
                  <span className="block font-bold text-slate-800 mb-1">معاينة الرسالة قبل الإرسال:</span>
                  <p className="italic bg-slate-50 p-2.5 rounded border border-slate-100 font-medium">
                    {waType === 'absence' && `السلام عليكم ورحمة الله وبركاته، نحيطكم علماً بغياب الطالب (${students.find(s=>s.id===selectedStudentId)?.name}) عن حصة الفيزياء المقررة اليوم بسنتر اليسر التعليمي. يرجى المتابعة والحرص على الحضور للأهمية.`}
                    {waType === 'payment' && `السلام عليكم ورحمة الله وبركاته، نود تذكيركم بموعد سداد الاشتراك الشهري لسنتر اليسر التعليمي الخاص بالطالب (${students.find(s=>s.id===selectedStudentId)?.name}) بقيمة 400 ج.م. شاكرين تعاونكم معنا.`}
                    {waType === 'grade' && `السلام عليكم ورحمة الله وبركاته، يسعدنا إعلامكم بتفوق الطالب (${students.find(s=>s.id===selectedStudentId)?.name}) في اختبار (${customQuiz}) حيث حصل على درجة ممتازة (${customGrade} / 100). نتمنى له دوام النجاح والتفوق.`}
                  </p>
                </div>

                <a
                  href={getWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg text-center"
                >
                  <Send className="w-4 h-4" />
                  افتح واتساب وأرسل الآن للوالد
                </a>
              </>
            )}

            {!selectedStudentId && (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                <AlertCircle className="w-10 h-10 text-slate-300 mb-2" />
                <span className="text-xs">يرجى تحديد الطالب من القائمة أعلاه للبدء في صياغة الإشعار</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Notification Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">نشر إعلان / تنبيه عام جديد</h3>
            </div>

            <form onSubmit={handleCreateNotification} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">عنوان الإعلان *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: مراجعة الفيزياء للثانوية العامة"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">الفئة المستهدفة بالإعلان *</label>
                <select
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">الكل (لوحة تحكم الجميع)</option>
                  <option value="student">الطلاب فقط</option>
                  <option value="parent">أولياء الأمور فقط</option>
                  <option value="teacher">المعلمين فقط</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">مضمون ونص التنبيه *</label>
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs h-24 focus:ring-2 focus:ring-blue-500"
                  placeholder="تفاصيل الإعلان أو الموعد والتوجه المطلوب..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg text-xs font-semibold hover:bg-blue-900 shadow-xs border border-blue-950"
                >
                  نشر التنبيه العام
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
