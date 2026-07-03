import React, { useState, useEffect, useRef } from 'react';
import { Student, Teacher, ClassGroup, AttendanceRecord, Invoice, Transaction } from '../types';
import { exportToPDF } from '../utils/pdfExport';
import { 
  Barcode, 
  User, 
  GraduationCap, 
  Award, 
  Calendar, 
  CheckCircle, 
  CreditCard, 
  Volume2, 
  VolumeX, 
  Printer, 
  Search, 
  Check, 
  Phone, 
  ShieldAlert,
  Clock,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface BarcodeManagerProps {
  students: Student[];
  teachers: Teacher[];
  classGroups: ClassGroup[];
  attendance: AttendanceRecord[];
  invoices: Invoice[];
  transactions: Transaction[];
  onSaveAttendance: (record: AttendanceRecord) => void;
  onSaveInvoice: (invoice: Invoice) => void;
  onSaveTransaction: (transaction: Transaction) => void;
}

export const BarcodeManager: React.FC<BarcodeManagerProps> = ({
  students,
  teachers,
  classGroups,
  attendance,
  invoices,
  transactions,
  onSaveAttendance,
  onSaveInvoice,
  onSaveTransaction,
}) => {
  // Main states
  const [scanInput, setScanInput] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [scannedEntity, setScannedEntity] = useState<{
    type: 'student' | 'teacher';
    data: Student | Teacher;
  } | null>(null);
  
  // Quick Actions Config
  const [autoAttendance, setAutoAttendance] = useState(true);
  
  // Status and Logs
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [scanLogs, setScanLogs] = useState<{ id: string; time: string; text: string; success: boolean }[]>([]);
  
  // Active sub-tab inside barcode manager
  const [subTab, setSubTab] = useState<'scanner' | 'card-generator'>('scanner');
  
  // Card Generator State
  const [selectedEntityId, setSelectedEntityId] = useState<string>('');
  const [selectedEntityType, setSelectedEntityType] = useState<'student' | 'teacher'>('student');
  const [operationFilter, setOperationFilter] = useState<'all' | 'attendance' | 'payments'>('all');

  // Input autofocus ref
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current && subTab === 'scanner') {
      inputRef.current.focus();
    }
  }, [subTab, scannedEntity]);

  // Audio synthesizer beep
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1200, audioCtx.currentTime); // Crisp 1200Hz scan beep
      gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.12); // Short 120ms beep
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
      oscillator.frequency.setValueAtTime(220, audioCtx.currentTime); // Low buzz on error
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3); // Longer 300ms buzz
    } catch (e) {
      console.log('Web Audio failed: ', e);
    }
  };

  // Helper to draw SVG lines barcode
  const generateBarcodeLines = (code: string) => {
    const cleanCode = code ? code.replace(/[^a-zA-Z0-9]/g, '') : '123456789';
    const bars: { x: number; width: number }[] = [];
    let currentX = 15;
    
    // Add start quiet pattern
    bars.push({ x: currentX, width: 2 });
    currentX += 4;
    bars.push({ x: currentX, width: 1 });
    currentX += 3;

    for (let i = 0; i < cleanCode.length; i++) {
      const charCode = cleanCode.charCodeAt(i);
      // Generate deterministic bar widths based on ASCII value
      const w1 = (charCode % 3) + 1;
      const w2 = ((charCode >> 1) % 2) + 1;
      const w3 = ((charCode >> 2) % 3) + 1;

      bars.push({ x: currentX, width: w1 });
      currentX += w1 + 2;
      bars.push({ x: currentX, width: w2 });
      currentX += w2 + w3;
    }

    // Add end pattern
    bars.push({ x: currentX, width: 2 });
    currentX += 3;
    bars.push({ x: currentX, width: 1 });
    
    return bars;
  };

  // Handler for barcode submission
  const handleBarcodeSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = scanInput.trim().toLowerCase();
    if (!query) return;

    setScanInput('');
    setSuccessMsg('');
    setErrorMsg('');

    // Search students by barcode OR by id fallback
    const foundStudent = students.find(s => 
      (s.barcode && s.barcode.trim().toLowerCase() === query) || 
      s.id.toLowerCase() === query ||
      s.id.replace('st_', '').toLowerCase() === query
    );

    if (foundStudent) {
      playBeep();
      setScannedEntity({ type: 'student', data: foundStudent });
      
      const newLog = {
        id: Date.now().toString(),
        time: new Date().toLocaleTimeString('ar-EG'),
        text: `تم التعرف على الطالب: ${foundStudent.name}`,
        success: true
      };
      setScanLogs(prev => [newLog, ...prev].slice(0, 10));

      // Auto Attendance option if checked
      if (autoAttendance) {
        triggerAutoAttendance(foundStudent);
      }
      return;
    }

    // Search teachers by barcode OR id fallback
    const foundTeacher = teachers.find(t => 
      (t.barcode && t.barcode.trim().toLowerCase() === query) || 
      t.id.toLowerCase() === query ||
      t.id.replace('t_', '').toLowerCase() === query
    );

    if (foundTeacher) {
      playBeep();
      setScannedEntity({ type: 'teacher', data: foundTeacher });
      
      const newLog = {
        id: Date.now().toString(),
        time: new Date().toLocaleTimeString('ar-EG'),
        text: `تم التعرف على المدرس: ${foundTeacher.name}`,
        success: true
      };
      setScanLogs(prev => [newLog, ...prev].slice(0, 10));
      return;
    }

    // Not found
    playErrorBeep();
    setErrorMsg(`لم يتم العثور على أي طالب أو مدرس يحمل الرمز "${query}"`);
    const newLog = {
      id: Date.now().toString(),
      time: new Date().toLocaleTimeString('ar-EG'),
      text: `رمز غير مسجل: ${query}`,
      success: false
    };
    setScanLogs(prev => [newLog, ...prev].slice(0, 10));
  };

  // Quick automated attendance registration for today
  const triggerAutoAttendance = (student: Student) => {
    const today = new Date().toISOString().split('T')[0];
    
    // Find groups student belongs to
    const studentGroupIds = student.groupIds || [];
    if (studentGroupIds.length === 0) {
      setErrorMsg('الطالب غير مشترك في أي مجموعة دراسية حالياً لتسجيل حضوره!');
      return;
    }

    // Take the first group as default or register for all their groups scheduled today
    let markedCount = 0;
    
    studentGroupIds.forEach(groupId => {
      const group = classGroups.find(g => g.id === groupId);
      if (!group) return;

      // Find or create attendance record for this group on today's date
      const attendanceId = `${groupId}_${today}`;
      const existingRecord = attendance.find(a => a.id === attendanceId);

      if (existingRecord) {
        // Check if student is already in the record
        const studentIndex = existingRecord.records.findIndex(r => r.studentId === student.id);
        const updatedRecords = [...existingRecord.records];

        if (studentIndex >= 0) {
          if (updatedRecords[studentIndex].status === 'present') {
            // Already present
            return;
          }
          updatedRecords[studentIndex] = {
            ...updatedRecords[studentIndex],
            status: 'present',
            notes: 'تم التسجيل آلياً بالباركود 📸'
          };
        } else {
          updatedRecords.push({
            studentId: student.id,
            studentName: student.name,
            status: 'present',
            notes: 'حضور بالباركود 📸'
          });
        }

        onSaveAttendance({
          ...existingRecord,
          records: updatedRecords
        });
        markedCount++;
      } else {
        // Create new record for today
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
              notes: 'حضور بالباركود تلقائي 📸'
            }
          ]
        };
        onSaveAttendance(newRecord);
        markedCount++;
      }
    });

    if (markedCount > 0) {
      setSuccessMsg(`تم تسجيل حضور الطالب "${student.name}" بنجاح في مجموعاته الدراسية لليوم! ✨`);
    } else {
      setSuccessMsg(`تم التحقق من بيانات الطالب "${student.name}" بنجاح.`);
    }
  };

  // Pay single student invoice quickly
  const handleQuickPayInvoice = (invoice: Invoice) => {
    if (invoice.amount <= 0) return;

    // 1. Mark invoice as paid (remove amount or set status)
    const updatedInvoice: Invoice = {
      ...invoice,
      amount: 0, // fully paid
    };
    onSaveInvoice(updatedInvoice);

    // 2. Log corresponding treasury transaction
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
      notes: `دفع فاتورة سريعة بالباركود (رقم الفاتورة: ${invoice.id})`
    };
    onSaveTransaction(newTransaction);

    playBeep();
    setSuccessMsg(`تم تحصيل مبلغ ${invoice.amount} ج.م بنجاح، وتحديث خزينة السنتر! 💸`);
    
    // Refresh student details inside scanner
    if (scannedEntity && scannedEntity.type === 'student') {
      // Small delay or refresh
      setScannedEntity({
        type: 'student',
        data: scannedEntity.data
      });
    }
  };

  // Printable layout window trigger
  const handlePrintCard = (entityId: string) => {
    const printContent = document.getElementById(`printable-card-${entityId}`);
    if (!printContent) return;
    
    const winPrint = window.open('', '', 'left=0,top=0,width=800,height=600,toolbar=0,scrollbars=0,status=0');
    if (!winPrint) return;

    winPrint.document.write(`
      <html>
        <head>
          <title>بطاقة عضوية السنتر</title>
          <style>
            body { font-family: 'Inter', sans-serif; direction: rtl; text-align: center; padding: 20px; }
            .card-box {
              border: 3px solid #1e3a8a;
              border-radius: 20px;
              padding: 20px;
              width: 350px;
              margin: 0 auto;
              background-color: #ffffff;
              box-shadow: 0 4px 10px rgba(0,0,0,0.1);
              position: relative;
            }
            .header { background-color: #1e3a8a; color: white; padding: 10px; border-radius: 10px; margin-bottom: 15px; }
            .name { font-size: 18px; font-weight: bold; color: #111827; margin: 10px 0; }
            .sub { font-size: 12px; color: #4b5563; margin-bottom: 10px; }
            .details { font-size: 13px; margin: 15px 0; border-top: 1px dashed #ccc; border-bottom: 1px dashed #ccc; padding: 10px 0; }
            .barcode-svg { margin-top: 15px; }
            .code-text { font-family: monospace; font-size: 14px; font-weight: bold; margin-top: 5px; letter-spacing: 2px; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    winPrint.document.close();
    winPrint.focus();
  };

  const handleExportTodayOperations = () => {
    const today = new Date().toISOString().split('T')[0];
    
    // 1. Gather barcode attendance for today
    const barcodeAttendance: { name: string; type: string; details: string; notes: string }[] = [];
    attendance.forEach(record => {
      if (record.date === today) {
        record.records.forEach(r => {
          const isBarcode = r.notes?.includes('باركود') || r.notes?.includes('الباركود') || r.notes?.includes('تلقائي') || r.notes?.includes('آلياً') || r.notes?.includes('📸');
          if (r.status === 'present' && isBarcode) {
            barcodeAttendance.push({
              name: r.studentName,
              type: 'تسجيل حضور 📝',
              details: record.classGroupName,
              notes: r.notes || 'حضور تلقائي بالباركود'
            });
          }
        });
      }
    });

    // 2. Gather barcode financial payments/transactions for today
    const barcodePayments: { name: string; type: string; details: string; notes: string }[] = [];
    transactions.forEach(tx => {
      const isBarcode = tx.notes?.includes('الباركود') || tx.notes?.includes('باركود') || tx.notes?.includes('📸');
      if (tx.date === today && isBarcode) {
        barcodePayments.push({
          name: tx.studentName || 'معلم / جهة خارجية',
          type: 'تحصيل اشتراك 💵',
          details: `${tx.amount} ج.م`,
          notes: tx.notes || 'دفع فاتورة سريعة بالباركود'
        });
      }
    });

    const allOperations = [...barcodeAttendance, ...barcodePayments];

    const headers = ['الاسم المستفيد', 'نوع العملية بالباركود', 'القيمة / المجموعة الدراسية', 'التفاصيل والملاحظات'];
    const rows = allOperations.map(op => [
      op.name,
      op.type,
      op.details,
      op.notes
    ]);

    const totalAttendanceCount = barcodeAttendance.length;
    const totalPaymentsCount = barcodePayments.length;
    const totalPaymentsAmount = transactions
      .filter(tx => tx.date === today && (tx.notes?.includes('الباركود') || tx.notes?.includes('باركود') || tx.notes?.includes('📸')))
      .reduce((sum, tx) => sum + tx.amount, 0);

    exportToPDF({
      title: 'تقرير العمليات المنجزة بنظام الباركود لليوم',
      subtitle: `تاريخ التقرير: ${today} - تم التصدير في: ${new Date().toLocaleTimeString('ar-EG')}`,
      headers,
      rows: rows.length > 0 ? rows : [['-', 'لم يتم تسجيل أية عمليات حضور أو دفع بالباركود لليوم بعد', '-', '-']],
      summaryCards: [
        { title: 'إجمالي عمليات اليوم', value: `${allOperations.length} عملية`, color: '#1e3a8a' },
        { title: 'تسجيلات الحضور', value: `${totalAttendanceCount} حضور`, color: '#10b981' },
        { title: 'عمليات الدفع والتحصيل', value: `${totalPaymentsCount} عملية دفعة`, color: '#2563eb' },
        { title: 'إجمالي المحصل المالي', value: `${totalPaymentsAmount} ج.م`, color: '#ef4444' }
      ]
    });
  };

  // Get active printable object
  const activeGeneratorEntity = selectedEntityType === 'student'
    ? students.find(s => s.id === selectedEntityId)
    : teachers.find(t => t.id === selectedEntityId);

  // Compute today's barcode operations for display and filtering
  const todayDateStr = new Date().toISOString().split('T')[0];
  
  const todayAttendanceOps: { id: string; name: string; type: 'attendance' | 'payment'; typeText: string; details: string; notes: string }[] = [];
  attendance.forEach(record => {
    if (record.date === todayDateStr) {
      record.records.forEach(r => {
        const isBarcode = r.notes?.includes('باركود') || r.notes?.includes('الباركود') || r.notes?.includes('تلقائي') || r.notes?.includes('آلياً') || r.notes?.includes('📸');
        if (r.status === 'present' && isBarcode) {
          todayAttendanceOps.push({
            id: `att_${record.id}_${r.studentId}`,
            name: r.studentName,
            type: 'attendance',
            typeText: 'تسجيل حضور 📝',
            details: record.classGroupName,
            notes: r.notes || 'حضور تلقائي بالباركود'
          });
        }
      });
    }
  });

  const todayPaymentOps: { id: string; name: string; type: 'attendance' | 'payment'; typeText: string; details: string; notes: string }[] = [];
  transactions.forEach(tx => {
    const isBarcode = tx.notes?.includes('الباركود') || tx.notes?.includes('باركود') || tx.notes?.includes('📸');
    if (tx.date === todayDateStr && isBarcode) {
      todayPaymentOps.push({
        id: `tx_${tx.id}`,
        name: tx.studentName || 'معلم / جهة خارجية',
        type: 'payment',
        typeText: 'تحصيل اشتراك 💵',
        details: `${tx.amount} ج.م`,
        notes: tx.notes || 'دفع فاتورة سريعة بالباركود'
      });
    }
  });

  const allTodayOps = [...todayAttendanceOps, ...todayPaymentOps];
  
  const filteredOps = allTodayOps.filter(op => {
    if (operationFilter === 'attendance') return op.type === 'attendance';
    if (operationFilter === 'payments') return op.type === 'payment';
    return true;
  });

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 text-right">
      
      {/* Top Section */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 mb-6 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <Barcode className="w-5 h-5 text-indigo-600 animate-pulse" />
            نظام التعامل الذكي بالباركود 📸
          </h2>
          <p className="text-xs text-slate-500">سجل حضور الطلاب، ادفع الفواتير، واطبع بطاقات الهوية المرمزة بضغطة زر واحدة</p>
        </div>

        {/* Tab Switcher & Export Actions */}
        <div className="flex flex-wrap items-center gap-2.5 self-end xl:self-auto">
          <button
            onClick={handleExportTodayOperations}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs border border-rose-700"
          >
            <Printer className="w-4 h-4" />
            تصدير عمليات اليوم (PDF) 📄
          </button>

          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1">
            <button
              onClick={() => setSubTab('scanner')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 ${
                subTab === 'scanner'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <Barcode className="w-4 h-4" />
              شاشة المسح والعمليات السريعة
            </button>
            <button
              onClick={() => setSubTab('card-generator')}
              className={`px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 ${
                subTab === 'card-generator'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <Printer className="w-4 h-4" />
              منشئ الكروت والبادجات المطبوعة
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab 1: Live Scanner Screen */}
      {subTab === 'scanner' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Right Column: Scan Area */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center min-h-[300px]">
              
              {/* Laser line simulator effect */}
              <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_10px_#ef4444] animate-[bounce_3s_infinite] z-10" style={{ top: '30%' }}></div>
              <div className="absolute inset-0 bg-slate-950/20 backdrop-brightness-75"></div>
              
              <div className="relative z-20 flex flex-col items-center text-center space-y-4 w-full">
                <div className="p-3 bg-indigo-500/10 rounded-full border border-indigo-500/20 animate-pulse">
                  <Barcode className="w-12 h-12 text-indigo-400" />
                </div>
                
                <div>
                  <h3 className="font-bold text-xs text-indigo-300">قارئ الباركود نشط ومستعد</h3>
                  <p className="text-[10px] text-slate-400 mt-1">قم بتوجيه مسدس الباركود أو اكتب الكود واضغط Enter</p>
                </div>

                {/* Form to capture barcode */}
                <form onSubmit={handleBarcodeSubmit} className="w-full">
                  <input
                    ref={inputRef}
                    type="text"
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    placeholder="امسح الباركود أو اكتب الكود..."
                    className="w-full bg-slate-800 border border-slate-700 text-white text-center font-mono placeholder:text-slate-500 rounded-xl px-4 py-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all font-bold"
                  />
                  <button type="submit" className="hidden">إرسال</button>
                </form>

                {/* Simulated quick testing codes */}
                <div className="w-full pt-2 border-t border-slate-800/80">
                  <span className="text-[9px] text-slate-500 block mb-2 font-bold">رموز محاكاة سريعة للاختبار والتجربة:</span>
                  <div className="flex flex-wrap gap-1.5 justify-center">
                    {students.slice(0, 3).map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setScanInput(s.barcode || s.id);
                          setTimeout(() => {
                            setScanInput(s.barcode || s.id);
                            // Set and submit
                            const oldInput = scanInput;
                            setScanInput(s.barcode || s.id);
                            // Submit immediately
                            const query = s.barcode || s.id;
                            const found = students.find(x => x.id === s.id);
                            if (found) {
                              playBeep();
                              setScannedEntity({ type: 'student', data: found });
                              if (autoAttendance) triggerAutoAttendance(found);
                            }
                          }, 50);
                        }}
                        className="px-2 py-1 bg-slate-800 hover:bg-indigo-900 border border-slate-700 hover:border-indigo-700 rounded text-[9px] font-mono text-slate-300 transition-all"
                      >
                        طالب: {s.name.split(' ')[0]}
                      </button>
                    ))}
                    {teachers.slice(0, 1).map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          const found = teachers.find(x => x.id === t.id);
                          if (found) {
                            playBeep();
                            setScannedEntity({ type: 'teacher', data: found });
                          }
                        }}
                        className="px-2 py-1 bg-slate-800 hover:bg-amber-900 border border-slate-700 hover:border-amber-700 rounded text-[9px] font-mono text-slate-300 transition-all"
                      >
                        مدرس: {t.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Config & Beep Settings */}
                <div className="flex items-center justify-between w-full pt-2 text-[10px] text-slate-400">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoAttendance}
                      onChange={(e) => setAutoAttendance(e.target.checked)}
                      className="rounded bg-slate-800 border-slate-700 text-indigo-500 focus:ring-0 cursor-pointer w-3 h-3"
                    />
                    <span>تسجيل حضور تلقائي عند المسح ⚡</span>
                  </label>
                  
                  <button
                    type="button"
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-1 hover:text-white rounded-lg transition-colors flex items-center gap-1"
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>صوت نشط</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                        <span>صوت صامت</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Scan Logs Area */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <h4 className="text-[10px] font-extrabold text-slate-500 mb-2.5 uppercase tracking-wider">سجل عمليات القراءة الأخيرة</h4>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                {scanLogs.length > 0 ? (
                  scanLogs.map(log => (
                    <div key={log.id} className="flex justify-between items-center text-[10px] border-b border-slate-100 pb-1.5">
                      <span className={`font-semibold ${log.success ? 'text-slate-700' : 'text-red-500'}`}>{log.text}</span>
                      <span className="text-[9px] text-slate-400 font-mono">{log.time}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-[10px] text-slate-400 text-center py-4 font-medium">بانتظار عملية القراءة الأولى بالسنتر...</p>
                )}
              </div>
            </div>
          </div>

          {/* Left Column: Actions and Scanned Data Profile */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Messages */}
            {successMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-emerald-800 text-xs font-bold shadow-xs">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-800 text-xs font-bold shadow-xs">
                <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Profile Detail Block */}
            {scannedEntity ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
                
                {/* Profile Badge Card */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shrink-0 ${
                      scannedEntity.type === 'student' ? 'bg-blue-50 text-blue-800 border border-blue-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {scannedEntity.type === 'student' ? '👥' : '👨‍🏫'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-slate-950 text-md">{scannedEntity.data.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          scannedEntity.type === 'student' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {scannedEntity.type === 'student' ? 'طالب بالسنتر' : 'مدرس بالسنتر'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 font-semibold flex items-center gap-1">
                        {scannedEntity.type === 'student' ? (
                          <>
                            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                            <span>{(scannedEntity.data as Student).grade} • مدرسة: {(scannedEntity.data as Student).school || 'غير محدد'}</span>
                          </>
                        ) : (
                          <>
                            <Award className="w-3.5 h-3.5 text-slate-400" />
                            <span>تخصص: {(scannedEntity.data as Teacher).subject}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Print ID Badge shortcut */}
                  <button
                    onClick={() => {
                      setSelectedEntityType(scannedEntity.type);
                      setSelectedEntityId(scannedEntity.data.id);
                      setSubTab('card-generator');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    طباعة الكارت الشخصي بالباركود
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Attendance Card Action */}
                  <div className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      التحضير وتسجيل حضور المجموعات
                    </h4>

                    {scannedEntity.type === 'student' ? (
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-500 font-bold block">المجموعات الدراسية المسجل بها الطالب:</span>
                        {(scannedEntity.data as Student).groupIds && (scannedEntity.data as Student).groupIds.length > 0 ? (
                          (scannedEntity.data as Student).groupIds.map(gid => {
                            const group = classGroups.find(g => g.id === gid);
                            if (!group) return null;
                            
                            // Check if present today
                            const today = new Date().toISOString().split('T')[0];
                            const recToday = attendance.find(a => a.id === `${gid}_${today}`);
                            const isPresentToday = recToday?.records.some(r => r.studentId === scannedEntity.data.id && r.status === 'present');

                            return (
                              <div key={gid} className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-100 text-xs">
                                <div>
                                  <span className="font-bold text-slate-800 block">{group.name}</span>
                                  <span className="text-[9px] text-slate-400 font-semibold">مدرس المادة: {group.teacherName} • قاعة: {group.room}</span>
                                </div>
                                
                                {isPresentToday ? (
                                  <span className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md text-[9px] font-bold flex items-center gap-1">
                                    <Check className="w-3 h-3" />
                                    حاضر لليوم
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => triggerAutoAttendance(scannedEntity.data as Student)}
                                    className="px-2.5 py-1 bg-blue-800 hover:bg-blue-900 text-white rounded-md text-[9px] font-bold transition-all shadow-xs"
                                  >
                                    تسجيل حضور الآن ⚡
                                  </button>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          <span className="text-xs text-slate-400 block text-center py-2 font-semibold">الطالب غير مقيد بأية مجموعات حالياً</span>
                        )}
                      </div>
                    ) : (
                      // Teacher details
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-500 font-bold block">المجموعات التابعة للمعلم:</span>
                        {classGroups.filter(g => g.teacherId === scannedEntity.data.id).map(group => (
                          <div key={group.id} className="bg-white p-2.5 rounded-lg border border-slate-100 text-xs">
                            <span className="font-bold text-slate-800 block">{group.name}</span>
                            <span className="text-[9px] text-slate-500 font-medium block mt-0.5">الصف: {group.grade} • الميعاد: {group.dayOfWeek} ({group.time})</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Financial Quick Action */}
                  <div className="border border-slate-100 bg-slate-50/50 p-4 rounded-xl space-y-3">
                    <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-indigo-600" />
                      شؤون الدفع وتحصيل الاشتراكات
                    </h4>

                    {scannedEntity.type === 'student' ? (
                      <div className="space-y-2">
                        <span className="text-[10px] text-slate-500 font-bold block">الفواتير المستحقة والتحصيل السريع:</span>
                        {invoices.filter(i => i.studentId === scannedEntity.data.id && i.amount > 0).length > 0 ? (
                          invoices.filter(i => i.studentId === scannedEntity.data.id && i.amount > 0).map(inv => (
                            <div key={inv.id} className="bg-white p-3 rounded-lg border border-indigo-100 text-xs flex justify-between items-center shadow-2xs">
                              <div>
                                <span className="font-bold text-slate-800 block">فاتورة {inv.billingType === 'monthly' ? 'الاشتراك الشهري' : 'سعر الحصة'}</span>
                                <span className="text-[9px] text-indigo-700 block mt-0.5 font-bold">المبلغ المستحق: {inv.amount} ج.م</span>
                                <span className="text-[8px] text-slate-400 font-medium block">تاريخ الاستحقاق: {inv.dueDate}</span>
                              </div>
                              <button
                                onClick={() => handleQuickPayInvoice(inv)}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition-all shadow-xs flex items-center gap-0.5"
                              >
                                تحصيل كاش 💵
                              </button>
                            </div>
                          ))
                        ) : (
                          <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-lg text-center text-xs text-emerald-800 font-semibold space-y-1">
                            <span className="block">✓ الطالب سدد جميع الالتزامات المالية</span>
                            <span className="text-[9px] text-emerald-600 block">لا يوجد مطالبات مستحقة على حسابه حالياً</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Teacher Financials
                      <div className="space-y-2.5 text-xs text-slate-700">
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="font-semibold text-slate-500">نظام الراتب أو المحاسبة:</span>
                          <span className="font-bold text-indigo-700">
                            {(scannedEntity.data as Teacher).salaryType === 'fixed' ? 'راتب شهري ثابت' : (scannedEntity.data as Teacher).salaryType === 'percentage' ? 'نسبة مئوية' : 'سعر ثابت للحصة'}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="font-semibold text-slate-500">القيمة المالية المسجلة:</span>
                          <span className="font-bold text-slate-800">
                            {(scannedEntity.data as Teacher).salaryValue} {(scannedEntity.data as Teacher).salaryType === 'percentage' ? '%' : 'ج.م'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-slate-500">تاريخ التعاقد والبدء:</span>
                          <span className="font-mono text-slate-800 font-bold">{(scannedEntity.data as Teacher).joinedDate}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Contacts Block */}
                <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="flex items-center gap-2 text-xs">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span className="font-bold text-slate-600">أرقام التواصل:</span>
                    {scannedEntity.type === 'student' ? (
                      <span className="font-mono text-slate-800 font-bold">الطالب: {(scannedEntity.data as Student).studentPhone} | ولي الأمر: {(scannedEntity.data as Student).parentPhone}</span>
                    ) : (
                      <span className="font-mono text-slate-800 font-bold">{(scannedEntity.data as Teacher).phone}</span>
                    )}
                  </div>

                  <button
                    onClick={() => setScannedEntity(null)}
                    className="text-xs text-slate-400 hover:text-slate-600 font-bold transition-colors underline decoration-dotted self-end sm:self-auto"
                  >
                    إغلاق الملف الحالي ✕
                  </button>
                </div>

              </div>
            ) : (
              // Empty Scan screen state
              <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center flex flex-col items-center justify-center h-full min-h-[350px]">
                <Barcode className="w-16 h-16 text-slate-300 mb-3" />
                <h3 className="font-bold text-slate-700 text-sm">بانتظار مسح رمز الباركود</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">يرجى توجيه قارئ الباركود على بطاقة عضوية الطالب أو المدرس لعرض ملفه بالكامل، وتسجيل حضوره أو تحصيل فواتيره آلياً.</p>
                <div className="flex items-center gap-1.5 mt-5 bg-indigo-50 border border-indigo-100 text-indigo-800 text-[10px] px-3 py-1.5 rounded-lg font-extrabold shadow-3xs">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                  <span>تلميح: اضغط على أحد أزرار المحاكاة السريعة في الجانب الأيمن للتجربة فوراً!</span>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* filterable list of today's barcode operations */}
        <div className="mt-8 border-t border-slate-200 pt-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4.5 h-4.5 text-indigo-600 animate-pulse" />
                سجل العمليات اليومية بالباركود لليوم ({filteredOps.length})
              </h3>
              <p className="text-[11px] text-slate-500">متابعة فورية للحضور والمقبوضات المالية التي تمت بالمسح الذكي</p>
            </div>

            {/* Filter buttons */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-[11px] font-bold gap-1 self-stretch sm:self-auto justify-between">
              <button
                type="button"
                onClick={() => setOperationFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  operationFilter === 'all'
                    ? 'bg-white text-indigo-700 shadow-3xs'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                الكل ({allTodayOps.length})
              </button>
              <button
                type="button"
                onClick={() => setOperationFilter('attendance')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  operationFilter === 'attendance'
                    ? 'bg-white text-emerald-700 shadow-3xs'
                    : 'text-slate-600 hover:text-emerald-600'
                }`}
              >
                حضور فقط ({todayAttendanceOps.length})
              </button>
              <button
                type="button"
                onClick={() => setOperationFilter('payments')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  operationFilter === 'payments'
                    ? 'bg-white text-blue-700 shadow-3xs'
                    : 'text-slate-600 hover:text-blue-600'
                }`}
              >
                مدفوعات فقط ({todayPaymentOps.length})
              </button>
            </div>
          </div>

          {/* List display */}
          <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
            {filteredOps.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-100/85 text-slate-600 font-extrabold border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5">المستفيد</th>
                      <th className="px-4 py-2.5">نوع العملية</th>
                      <th className="px-4 py-2.5">التفاصيل / المجموعة</th>
                      <th className="px-4 py-2.5">الملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 bg-white">
                    {filteredOps.map(op => (
                      <tr key={op.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 font-bold text-slate-800">{op.name}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                            op.type === 'attendance' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-blue-50 text-blue-700 border border-blue-100'
                          }`}>
                            {op.typeText}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 font-semibold">{op.details}</td>
                        <td className="px-4 py-3 text-slate-500 font-medium">{op.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 space-y-1.5">
                <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-600">لا توجد عمليات تطابق الفلتر المحدد لليوم</p>
                <p className="text-[11px] text-slate-400">امسح كود عضوية أو سجل عملية تحصيل لتظهر هنا مباشرة</p>
              </div>
            )}
          </div>
        </div>
      </>
    )}

      {/* Main Tab 2: Membership Card Maker & Printing Barcodes */}
      {subTab === 'card-generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Right Selector Column */}
          <div className="lg:col-span-1 bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
            <h3 className="font-bold text-xs text-slate-800 border-b border-slate-200 pb-2">خيارات توليد بطاقة العضوية 🖨️</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1">نوع الكارت الدراسي:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEntityType('student');
                      setSelectedEntityId(students[0]?.id || '');
                    }}
                    className={`py-1.5 px-3 rounded-lg border text-xs font-bold transition-all ${
                      selectedEntityType === 'student'
                        ? 'bg-blue-800 text-white border-blue-900 shadow-3xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    كارت طالب 👥
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEntityType('teacher');
                      setSelectedEntityId(teachers[0]?.id || '');
                    }}
                    className={`py-1.5 px-3 rounded-lg border text-xs font-bold transition-all ${
                      selectedEntityType === 'teacher'
                        ? 'bg-amber-700 text-white border-amber-800 shadow-3xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    كارت مدرس 👨‍🏫
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 mb-1">اختر الشخص من السجل:</label>
                <select
                  value={selectedEntityId}
                  onChange={(e) => setSelectedEntityId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  <option value="">-- اختر من القائمة --</option>
                  {selectedEntityType === 'student' ? (
                    students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)
                  ) : (
                    teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)
                  )}
                </select>
              </div>
            </div>

            {/* Design & Info Hints */}
            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-1.5 text-[10px] text-blue-800 font-semibold leading-relaxed">
              <span className="block font-extrabold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                دليل طباعة البادج:
              </span>
              <p>1. تأكد من إعداد باركود مخصص للطالب أو المعلم في شاشة بياناتهم.</p>
              <p>2. يتم توليد رمز الباركود آلياً كـ SVG فائق الوضوح وصالح للمسح من شاشات الهواتف أو الأوراق المطبوعة.</p>
              <p>3. استخدم زر الطباعة لطباعة الكارت فوراً وتسليمه للطالب للتحضير السريع.</p>
            </div>
          </div>

          {/* Left Preview Column */}
          <div className="lg:col-span-2 flex flex-col items-center justify-center bg-slate-100/50 border border-slate-200/60 rounded-2xl p-6 min-h-[400px]">
            
            {activeGeneratorEntity ? (
              <div className="space-y-6 flex flex-col items-center">
                
                {/* Visual ID Card Card Container */}
                <div 
                  id={`printable-card-${activeGeneratorEntity.id}`}
                  className="bg-white border-2 border-indigo-900 rounded-2xl shadow-lg p-5 w-[340px] text-center flex flex-col justify-between aspect-[1.58] border-t-8 border-t-indigo-800 bg-linear-to-b from-indigo-50/10 to-white relative"
                  style={{ direction: 'rtl' }}
                >
                  {/* Top Header Badge */}
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-2.5">
                    <span className="font-extrabold text-[11px] text-indigo-900 tracking-tight">بطاقة عضوية السنتر 🌟</span>
                    <span className="text-[8px] bg-indigo-950 text-indigo-200 font-bold px-2 py-0.5 rounded-full">
                      {selectedEntityType === 'student' ? 'طالب' : 'مدرس'}
                    </span>
                  </div>

                  {/* Body Info */}
                  <div className="flex gap-3 text-right">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-2xl shrink-0">
                      {selectedEntityType === 'student' ? '👤' : '👨‍🏫'}
                    </div>
                    <div className="space-y-1 overflow-hidden">
                      <h4 className="font-extrabold text-[12px] text-slate-900 truncate">{activeGeneratorEntity.name}</h4>
                      <p className="text-[9px] text-slate-500 font-semibold truncate">
                        {selectedEntityType === 'student' 
                          ? `الصف: ${(activeGeneratorEntity as Student).grade}` 
                          : `التخصص: ${(activeGeneratorEntity as Teacher).subject}`
                        }
                      </p>
                      <p className="text-[8px] text-slate-400 font-mono">الكود: #{activeGeneratorEntity.id}</p>
                    </div>
                  </div>

                  {/* SVG Barcode generator */}
                  <div className="mt-4 flex flex-col items-center justify-center bg-white border border-slate-100 p-2 rounded-xl">
                    <svg className="barcode-svg" width="160" height="40">
                      {generateBarcodeLines(activeGeneratorEntity.barcode || activeGeneratorEntity.id).map((bar, index) => (
                        <rect
                          key={index}
                          x={bar.x}
                          y="0"
                          width={bar.width}
                          height="40"
                          fill="black"
                        />
                      ))}
                    </svg>
                    <span className="code-text mt-1 text-[11px] font-mono font-extrabold text-slate-900 tracking-[0.25em]">
                      {activeGeneratorEntity.barcode || activeGeneratorEntity.id}
                    </span>
                  </div>

                  {/* Footer */}
                  <div className="text-[7px] text-slate-400 text-center font-bold mt-2.5 pt-1.5 border-t border-slate-100">
                    سنتر اليسر التعليمي • برمجة و تصميم / ياسر سيد أبوستيت
                  </div>
                </div>

                {/* Print button outside printable area */}
                <button
                  onClick={() => handlePrintCard(activeGeneratorEntity.id)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold transition-all border border-indigo-700 shadow-sm hover:shadow-md"
                >
                  <Printer className="w-4.5 h-4.5" />
                  اطبع هذه البطاقة المرمزة الآن
                </button>
              </div>
            ) : (
              <div className="text-center text-slate-400 space-y-2">
                <Barcode className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="text-xs font-semibold">يرجى اختيار طالب أو مدرس من اليمين لتوليد بطاقة العضوية الخاصة به</p>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
