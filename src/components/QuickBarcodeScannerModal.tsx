import React, { useState, useEffect, useRef } from 'react';
import { Student, ClassGroup, AttendanceRecord, Invoice, Transaction } from '../types';
import { 
  Barcode, 
  User, 
  GraduationCap, 
  Calendar, 
  Check, 
  CreditCard, 
  Volume2, 
  VolumeX, 
  Phone, 
  ShieldAlert, 
  Clock, 
  Sparkles, 
  CheckCircle, 
  Users, 
  X,
  Coins,
  ArrowLeft
} from 'lucide-react';

interface QuickBarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  classGroups: ClassGroup[];
  attendance: AttendanceRecord[];
  invoices: Invoice[];
  onSaveStudent: (student: Student) => void;
  onSaveAttendance: (record: AttendanceRecord) => void;
  onSaveInvoice: (invoice: Invoice) => void;
  onSaveTransaction: (transaction: Transaction) => void;
}

export const QuickBarcodeScannerModal: React.FC<QuickBarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  students,
  classGroups,
  attendance,
  invoices,
  onSaveStudent,
  onSaveAttendance,
  onSaveInvoice,
  onSaveTransaction,
}) => {
  const [scanInput, setScanInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [scannedStudent, setScannedStudent] = useState<Student | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on mount and when modal opens or profile is closed
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  }, [isOpen, scannedStudent]);

  if (!isOpen) return null;

  // Sound effects
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1200, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      console.log('Web Audio failed: ', e);
    }
  };

  const playErrorBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.log('Web Audio failed: ', e);
    }
  };

  // Submit scan
  const handleBarcodeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = scanInput.trim().toLowerCase();
    if (!query) return;

    setScanInput('');
    setSuccessMsg('');
    setErrorMsg('');

    // Search students by barcode or ID
    const foundStudent = students.find(s => 
      (s.barcode && s.barcode.trim().toLowerCase() === query) || 
      s.id.toLowerCase() === query ||
      s.id.replace('st_', '').toLowerCase() === query
    );

    if (foundStudent) {
      playBeep();
      
      // Register the scan date & time
      const todayDate = new Date().toISOString().split('T')[0];
      const todayTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
      
      const newScan = {
        id: 'scan_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
        date: todayDate,
        time: todayTime,
        notes: 'مسح سريع من القائمة الرئيسية 📸'
      };

      const updatedStudent: Student = {
        ...foundStudent,
        scans: [newScan, ...(foundStudent.scans || [])].slice(0, 30) // keep last 30 scans
      };

      // Save student to update scans list in local storage / firestore
      onSaveStudent(updatedStudent);
      
      setScannedStudent(updatedStudent);
      setSuccessMsg(`تم التعرف على الطالب وتسجيل تاريخ المسح اليوم بنجاح! ✨`);
    } else {
      playErrorBeep();
      setErrorMsg(`لم يتم العثور على أي طالب يحمل الرمز "${query}"`);
    }
  };

  // Quick automated attendance registration for today
  const handleRegisterAttendance = (student: Student, groupId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const group = classGroups.find(g => g.id === groupId);
    if (!group) return;

    const attendanceId = `${groupId}_${today}`;
    const existingRecord = attendance.find(a => a.id === attendanceId);

    if (existingRecord) {
      const studentIndex = existingRecord.records.findIndex(r => r.studentId === student.id);
      const updatedRecords = [...existingRecord.records];

      if (studentIndex >= 0) {
        if (updatedRecords[studentIndex].status === 'present') {
          setSuccessMsg('حضور الطالب مسجل بالفعل لليوم!');
          return;
        }
        updatedRecords[studentIndex] = {
          ...updatedRecords[studentIndex],
          status: 'present',
          notes: 'حضور بالمسح السريع للرئيسية 📸'
        };
      } else {
        updatedRecords.push({
          studentId: student.id,
          studentName: student.name,
          status: 'present',
          notes: 'حضور بالمسح السريع للرئيسية 📸'
        });
      }

      onSaveAttendance({
        ...existingRecord,
        records: updatedRecords
      });
    } else {
      const newRecord: AttendanceRecord = {
        id: attendanceId,
        classGroupId: groupId,
        classGroupName: group.name,
        date: today,
        records: [
          {
            studentId: student.id,
            studentName: student.name,
            status: 'present',
            notes: 'حضور بالمسح السريع للرئيسية 📸'
          }
        ]
      };
      onSaveAttendance(newRecord);
    }

    playBeep();
    setSuccessMsg(`تم تسجيل حضور الطالب "${student.name}" في مجموعة "${group.name}" لليوم بنجاح! ✓`);
  };

  // Pay single student invoice quickly
  const handleQuickPayInvoice = (invoice: Invoice) => {
    if (invoice.amount <= 0) return;

    // Mark invoice as paid
    const updatedInvoice: Invoice = {
      ...invoice,
      amount: 0,
      status: 'paid',
      paidAmount: invoice.paidAmount + invoice.amount
    };
    onSaveInvoice(updatedInvoice);

    // Log corresponding treasury transaction
    const newTransaction: Transaction = {
      id: 'tx_' + Date.now(),
      type: 'income',
      category: 'student_payment',
      amount: invoice.amount,
      date: new Date().toISOString().split('T')[0],
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      paymentMethod: 'cash',
      status: 'completed',
      notes: `تحصيل سريع بالباركود من القائمة الرئيسية (رقم الفاتورة: ${invoice.id})`
    };
    onSaveTransaction(newTransaction);

    playBeep();
    setSuccessMsg(`تم تحصيل مبلغ ${invoice.amount} ج.م بنجاح، وتحديث الخزينة! 💵`);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-right">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
              <Barcode className="w-6 h-6 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-100">القارئ السريع والتحضير الذكي للطلاب 📸</h3>
              <p className="text-[10px] sm:text-xs text-slate-400">امسح كود الطالب للتحضير، الدفع ومتابعة السجل اليومي مباشرة</p>
            </div>
          </div>
          
          <button 
            type="button"
            onClick={onClose} 
            className="p-1.5 hover:bg-slate-800 rounded-xl transition-all text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Messages */}
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-emerald-800 text-xs font-bold shadow-xs">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-800 text-xs font-bold shadow-xs">
              <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Grid Scanner Interface */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Right Side: Scan input & simulator */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-950 text-white rounded-2xl p-5 border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center min-h-[240px]">
                {/* Red Laser Line Effect */}
                <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_12px_#ef4444] animate-[bounce_3s_infinite] z-10" style={{ top: '35%' }}></div>
                <div className="absolute inset-0 bg-slate-950/40 backdrop-brightness-75"></div>

                <div className="relative z-20 flex flex-col items-center text-center space-y-3.5 w-full">
                  <div className="p-2.5 bg-indigo-500/15 rounded-full border border-indigo-500/30 animate-pulse">
                    <Barcode className="w-10 h-10 text-indigo-400" />
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-xs text-indigo-300">مسح الباركود السريع نشط 🟢</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">امسح بطاقة الطالب بمسدس الباركود أو اكتب الكود واضغط Enter</p>
                  </div>

                  <form onSubmit={handleBarcodeSubmit} className="w-full">
                    <input
                      ref={inputRef}
                      type="text"
                      value={scanInput}
                      onChange={(e) => setScanInput(e.target.value)}
                      placeholder="امسح الباركود أو اكتب الكود..."
                      className="w-full bg-slate-800 border border-slate-700 text-white text-center font-mono placeholder:text-slate-500 rounded-xl px-4 py-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all font-bold"
                    />
                  </form>

                  {/* Simulator buttons */}
                  <div className="w-full pt-3 border-t border-slate-800/80">
                    <span className="text-[9px] text-slate-500 block mb-2 font-bold">رموز محاكاة سريعة للطلاب للاختبار الفوري:</span>
                    <div className="grid grid-cols-2 gap-1.5 max-h-[100px] overflow-y-auto pr-1">
                      {students.slice(0, 4).map(s => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setScanInput(s.barcode || s.id);
                            setTimeout(() => {
                              const query = s.barcode || s.id;
                              setScanInput('');
                              setSuccessMsg('');
                              setErrorMsg('');
                              const found = students.find(x => x.id === s.id);
                              if (found) {
                                playBeep();
                                const todayDate = new Date().toISOString().split('T')[0];
                                const todayTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
                                const newScan = {
                                  id: 'scan_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
                                  date: todayDate,
                                  time: todayTime,
                                  notes: 'محاكاة مسح من القائمة الرئيسية 📸'
                                };
                                const updatedStudent: Student = {
                                  ...found,
                                  scans: [newScan, ...(found.scans || [])].slice(0, 30)
                                };
                                onSaveStudent(updatedStudent);
                                setScannedStudent(updatedStudent);
                                setSuccessMsg(`تمت محاكاة المسح وتحديث سجلات الحضور والتاريخ اليوم بنجاح! ✨`);
                              }
                            }, 50);
                          }}
                          className="px-1.5 py-1 bg-slate-900 hover:bg-indigo-900 border border-slate-800 hover:border-indigo-700 rounded-lg text-[9px] font-mono text-slate-300 transition-all text-center truncate"
                        >
                          {s.name.split(' ')[0]} ({s.id})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Settings toggle */}
                  <div className="flex items-center justify-between w-full pt-2 text-[10px] text-slate-400">
                    <button
                      type="button"
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className="p-1 hover:text-white rounded-lg transition-colors flex items-center gap-1.5"
                    >
                      {soundEnabled ? (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>الصوت نشط</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                          <span>الصوت صامت</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>

              {/* Tips */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] text-slate-600 space-y-1.5">
                <span className="font-bold text-slate-700 block">💡 إرشادات سريعة:</span>
                <p>1. عند مسح الباركود، سيقوم النظام تلقائياً بتحديث سجل عمليات المسح للطالب بالتاريخ والوقت الحاليين.</p>
                <p>2. يمكنك تسجيل الحضور المباشر بضغطة واحدة في المجموعات المسجل بها الطالب لليوم.</p>
                <p>3. يتيح لك النظام تحصيل المبالغ والاشتراكات المستحقة على الطالب مباشرة من هذه النافذة لتسهيل العمل في الاستقبال.</p>
              </div>
            </div>

            {/* Left Side: Profile, Attendance & Payments */}
            <div className="lg:col-span-7">
              {scannedStudent ? (
                <div className="space-y-4">
                  {/* Student Basic Badge */}
                  <div className="bg-gradient-to-r from-blue-50/60 to-indigo-50/40 border border-blue-100 p-4 rounded-2xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg font-bold shadow-md">
                        🎓
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-sm">{scannedStudent.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{scannedStudent.grade} • مدرسة {scannedStudent.school || 'غير محدد'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScannedStudent(null)}
                      className="text-xs text-slate-400 hover:text-slate-600 font-bold transition-colors flex items-center gap-1"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      مسح طالب آخر
                    </button>
                  </div>

                  {/* Attendance Card Action */}
                  <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-600" />
                      تسجيل الحضور والغياب للمجموعات (اليوم: {new Date().toLocaleDateString('ar-EG')})
                    </h5>

                    {scannedStudent.groupIds && scannedStudent.groupIds.length > 0 ? (
                      <div className="space-y-2">
                        {scannedStudent.groupIds.map(gid => {
                          const group = classGroups.find(g => g.id === gid);
                          if (!group) return null;

                          const today = new Date().toISOString().split('T')[0];
                          const recToday = attendance.find(a => a.id === `${gid}_${today}`);
                          const isPresentToday = recToday?.records.some(r => r.studentId === scannedStudent.id && r.status === 'present');

                          return (
                            <div key={gid} className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                              <div>
                                <span className="font-bold text-slate-800 block">{group.name}</span>
                                <span className="text-[10px] text-slate-400">مدرس المادة: {group.teacherName} • ميعاد: {group.time}</span>
                              </div>

                              {isPresentToday ? (
                                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-md text-[10px] font-bold flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" />
                                  حاضر لليوم ✓
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRegisterAttendance(scannedStudent, gid)}
                                  className="px-3 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded-md text-[10px] font-bold transition-all shadow-xs"
                                >
                                  تحضير الآن ⚡
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-2 font-semibold">الطالب غير مسجل في أي مجموعات دراسية.</p>
                    )}
                  </div>

                  {/* Financial Quick Action */}
                  <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-indigo-600" />
                      شؤون المدفوعات والاشتراكات المعلقة
                    </h5>

                    {invoices.filter(i => i.studentId === scannedStudent.id && i.amount > 0).length > 0 ? (
                      <div className="space-y-2">
                        {invoices.filter(i => i.studentId === scannedStudent.id && i.amount > 0).map(inv => (
                          <div key={inv.id} className="bg-slate-50 p-2.5 rounded-lg border border-indigo-100 text-xs flex justify-between items-center">
                            <div>
                              <span className="font-bold text-slate-800 block">اشتراك مجموعة: {inv.classGroupName}</span>
                              <span className="text-[10px] text-indigo-700 block mt-0.5 font-bold">المطلوب: {inv.amount} ج.م</span>
                              <span className="text-[9px] text-slate-400 block">تاريخ الاستحقاق: {inv.dueDate}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleQuickPayInvoice(inv)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-all shadow-xs"
                            >
                              دفع كاش 💵
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl text-center text-xs text-emerald-800 font-semibold">
                        ✓ جميع الاشتراكات والالتزامات المالية مسددة بالكامل على حساب الطالب.
                      </div>
                    )}
                  </div>

                  {/* Scan History list with todays date */}
                  <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                    <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-500" />
                      سجل عمليات مسح الباركود للطالب
                    </h5>

                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {scannedStudent.scans && scannedStudent.scans.length > 0 ? (
                        scannedStudent.scans.map((scan) => (
                          <div key={scan.id} className="flex justify-between items-center text-[11px] bg-slate-50 border border-slate-100 p-2 rounded-lg">
                            <div className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                              <span className="text-slate-700 font-bold">{scan.notes || 'تم المسح الكاشف للباركود'}</span>
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono font-semibold">
                              {scan.date} • {scan.time}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-[11px] text-slate-400 text-center py-2 font-semibold">لا يوجد سجلات مسح سابقة لهذا الطالب.</p>
                      )}
                    </div>
                  </div>

                  {/* Contacts */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs flex flex-wrap gap-x-4 gap-y-1.5">
                    <span className="font-bold text-slate-700 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      أرقام الاتصال:
                    </span>
                    <span className="text-slate-800 font-mono font-bold">الطالب: {scannedStudent.studentPhone}</span>
                    <span className="text-slate-400">|</span>
                    <span className="text-slate-800 font-mono font-bold">ولي الأمر: {scannedStudent.parentPhone}</span>
                  </div>

                </div>
              ) : (
                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center justify-center h-full min-h-[350px]">
                  <Barcode className="w-14 h-14 text-slate-300 mb-2.5 animate-pulse" />
                  <h4 className="font-bold text-slate-700 text-xs">بانتظار مسح كود الطالب بالسنتر...</h4>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                    قم بمسح الباركود باستخدام مسدس الليزر أو اضغط على أحد أزرار المحاكاة في اليمين لعرض بيانات الطالب ومتابعة الإجراءات فوراً.
                  </p>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>نظام الباركود الذكي لسنتر اليسر التعليمي المطور لعام 2026</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            إغلاق القارئ
          </button>
        </div>

      </div>
    </div>
  );
};
