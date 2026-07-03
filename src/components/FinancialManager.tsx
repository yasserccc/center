import React, { useState } from 'react';
import { Transaction, Invoice, Student, Teacher } from '../types';
import { DollarSign, Plus, ArrowUpRight, ArrowDownRight, Wallet, Receipt, FileText, CheckCircle, CreditCard, Printer } from 'lucide-react';
import { exportToPDF } from '../utils/pdfExport';

interface FinancialManagerProps {
  transactions: Transaction[];
  invoices: Invoice[];
  students: Student[];
  teachers: Teacher[];
  onSaveTransaction: (trans: Transaction) => void;
  onSaveInvoice: (invoice: Invoice) => void;
  onDeleteTransaction?: (id: string) => void;
  onDeleteInvoice?: (id: string) => void;
  isReadOnly?: boolean;
}

export const FinancialManager: React.FC<FinancialManagerProps> = ({
  transactions,
  invoices,
  students,
  teachers,
  onSaveTransaction,
  onSaveInvoice,
  onDeleteTransaction,
  onDeleteInvoice,
  isReadOnly = false,
}) => {
  const [activeTab, setActiveTab] = useState<'transactions' | 'invoices'>('transactions');
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isInvModalOpen, setIsInvModalOpen] = useState(false);

  // Transaction Form fields
  const [txType, setTxType] = useState<'income' | 'expense'>('income');
  const [txCategory, setTxCategory] = useState<'student_payment' | 'teacher_payment' | 'rent' | 'utilities' | 'marketing' | 'supplies' | 'other'>('student_payment');
  const [txAmount, setTxAmount] = useState(150);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [txMethod, setTxMethod] = useState<'cash' | 'bank_transfer' | 'e_wallet'>('cash');
  const [txNotes, setTxNotes] = useState('');

  // Invoice Form fields
  const [invStudentId, setInvStudentId] = useState('');
  const [invAmount, setInvAmount] = useState(150);
  const [invType, setInvType] = useState<'monthly' | 'per_session'>('per_session');
  const [invClassGroupName, setInvClassGroupName] = useState('');

  // Financial aggregations
  const totalIncome = transactions
    .filter(t => t.type === 'income' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpense;

  const handleExportTransactionsPDF = () => {
    const headers = ['رقم المعاملة', 'نوع الحركة', 'الفئة والبيان', 'المبلغ المطلوب', 'طريقة السداد', 'التاريخ والوصف'];
    const rows = transactions.map(tx => {
      const typeStr = tx.type === 'income' ? 'وارد خزانة' : 'صادر خزانة';
      let descStr = '';
      if (tx.category === 'student_payment') descStr = `تحصيل من الطالب: ${tx.studentName}`;
      else if (tx.category === 'teacher_payment') descStr = `دفع للمدرس: ${tx.teacherName}`;
      else if (tx.category === 'rent') descStr = 'سداد إيجار';
      else if (tx.category === 'utilities') descStr = 'سداد فواتير عامة';
      else if (tx.category === 'marketing') descStr = 'تسويق وإعلانات';
      else if (tx.category === 'supplies') descStr = 'أوراق ومستلزمات مكتبية';
      else descStr = 'أخرى';

      const methodStr = tx.paymentMethod === 'cash' ? '💵 كاش' : tx.paymentMethod === 'bank_transfer' ? '🏦 تحويل بنكي' : '📱 محفظة إلكترونية';

      return [
        `#${tx.id}`,
        typeStr,
        descStr,
        `${tx.amount} ج.م`,
        methodStr,
        `${tx.date} (${tx.notes || 'بدون وصف'})`
      ];
    });

    exportToPDF({
      title: 'تقرير حركة الخزينة والتحصيلات والمصاريف المفلترة',
      headers,
      rows,
      summaryCards: [
        { title: 'إجمالي الوارد (المقبوضات)', value: `${totalIncome} ج.م`, color: '#10b981' },
        { title: 'إجمالي الصادر (المصروفات)', value: `${totalExpense} ج.م`, color: '#ef4444' },
        { title: 'صافي أرباح الخزينة الحالي', value: `${netProfit} ج.م`, color: '#3b82f6' }
      ]
    });
  };

  const handleExportInvoicesPDF = () => {
    const headers = ['رقم المطالبة', 'اسم الطالب', 'البيان والحصة', 'طريقة الاحتساب', 'مبلغ الفاتورة', 'حالة الدفع', 'تاريخ الإصدار'];
    const rows = invoices.map(inv => {
      const typeStr = inv.billingType === 'monthly' ? 'شهري ثابت' : 'بالحصة';
      const statusStr = inv.status === 'paid' ? 'تم السداد (✓)' : 'معلقة (●)';
      return [
        `#${inv.id}`,
        inv.studentName,
        inv.classGroupName,
        typeStr,
        `${inv.amount} ج.م`,
        statusStr,
        inv.date
      ];
    });

    const totalInvoicesAmount = invoices.reduce((sum, i) => sum + i.amount, 0);
    const paidInvoicesAmount = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0);
    const unpaidInvoicesAmount = invoices.filter(i => i.status === 'unpaid').reduce((sum, i) => sum + i.amount, 0);

    exportToPDF({
      title: 'تقرير المطالبات المالية والفواتير الصادرة للطلاب',
      headers,
      rows,
      summaryCards: [
        { title: 'إجمالي المطالبات الصادرة', value: `${totalInvoicesAmount} ج.م`, color: '#1e3a8a' },
        { title: 'الفواتير المحصلة', value: `${paidInvoicesAmount} ج.م`, color: '#10b981' },
        { title: 'المستحقات المعلقة', value: `${unpaidInvoicesAmount} ج.م`, color: '#f59e0b' }
      ]
    });
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (txAmount <= 0) return;

    let studentName = '';
    if (txType === 'income' && selectedStudentId) {
      studentName = students.find(s => s.id === selectedStudentId)?.name || '';
    }

    let teacherName = '';
    if (txType === 'expense' && selectedTeacherId) {
      teacherName = teachers.find(t => t.id === selectedTeacherId)?.name || '';
    }

    const txData: Transaction = {
      id: 'tr_' + Date.now(),
      type: txType,
      category: txCategory,
      amount: Number(txAmount),
      date: new Date().toISOString().split('T')[0],
      studentId: txType === 'income' ? selectedStudentId || undefined : undefined,
      studentName: txType === 'income' ? studentName || undefined : undefined,
      teacherId: txType === 'expense' ? selectedTeacherId || undefined : undefined,
      teacherName: txType === 'expense' ? teacherName || undefined : undefined,
      paymentMethod: txMethod,
      status: 'completed',
      notes: txNotes
    };

    onSaveTransaction(txData);
    setIsTxModalOpen(false);

    // If student payment, mark related unpaid invoices as paid automatically!
    if (txType === 'income' && selectedStudentId) {
      const unpaidInv = invoices.find(inv => inv.studentId === selectedStudentId && inv.status === 'unpaid');
      if (unpaidInv) {
        onSaveInvoice({
          ...unpaidInv,
          status: 'paid',
          paidAmount: unpaidInv.amount
        });
      }
    }
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invStudentId || invAmount <= 0) return;

    const student = students.find(s => s.id === invStudentId);
    if (!student) return;

    const invData: Invoice = {
      id: 'inv_' + Date.now(),
      studentId: invStudentId,
      studentName: student.name,
      amount: Number(invAmount),
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days due
      billingType: invType,
      status: 'unpaid',
      paidAmount: 0,
      classGroupName: invClassGroupName || 'حصة عامة بالسنتر'
    };

    onSaveInvoice(invData);
    setIsInvModalOpen(false);
  };

  const handleQuickPayInvoice = (invoice: Invoice) => {
    // Mark invoice paid
    const updatedInvoice: Invoice = {
      ...invoice,
      status: 'paid',
      paidAmount: invoice.amount
    };
    onSaveInvoice(updatedInvoice);

    // Create completed Transaction entry
    const transData: Transaction = {
      id: 'tr_' + Date.now(),
      type: 'income',
      category: 'student_payment',
      amount: invoice.amount,
      date: new Date().toISOString().split('T')[0],
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      paymentMethod: 'cash',
      status: 'completed',
      invoiceId: invoice.id,
      notes: `تحصيل سريع للفاتورة #${invoice.id} (${invoice.classGroupName})`
    };
    onSaveTransaction(transData);
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold opacity-90 block mb-1">إجمالي الإيرادات والتحصيلات</span>
            <span className="text-2xl font-bold font-mono">{totalIncome} ج.م</span>
            <span className="text-[10px] block mt-1 opacity-85">شاملة الاشتراكات الشهرية ودفعات الحصص</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <ArrowUpRight className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold opacity-90 block mb-1">إجمالي المصروفات ورواتب المدرسين</span>
            <span className="text-2xl font-bold font-mono">{totalExpense} ج.م</span>
            <span className="text-[10px] block mt-1 opacity-85">شاملة رواتب المدرسين، الإيجار والخدمات العامة</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <ArrowDownRight className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl p-5 text-white shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold opacity-90 block mb-1">صافي أرباح السنتر التعليمي</span>
            <span className="text-2xl font-bold font-mono">{netProfit} ج.م</span>
            <span className="text-[10px] block mt-1 opacity-85">بعد تصفية كافة الالتزامات والمستحقات</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 mb-6 gap-6">
          <button
            onClick={() => { setActiveTab('transactions'); }}
            className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
              activeTab === 'transactions'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Receipt className="w-4 h-4" />
            حركة الخزينة والتحصيلات والمصاريف
          </button>

          <button
            onClick={() => { setActiveTab('invoices'); }}
            className={`pb-3 font-bold text-xs transition-all flex items-center gap-1.5 border-b-2 ${
              activeTab === 'invoices'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <FileText className="w-4 h-4" />
            الفواتير الصادرة والمطالبات المالية
          </button>
        </div>

        {activeTab === 'transactions' ? (
          <div>
            {/* Transactions Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">المعاملات المالية لحسابات الخزينة</h3>
                <p className="text-[11px] text-slate-500">تسجيل ومتابعة التحصيلات النقدية والتحويلات البنكية والمصروفات الإدارية</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportTransactionsPDF}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition-all border border-rose-200"
                >
                  <Printer className="w-3.5 h-3.5" />
                  تصدير الخزينة كـ PDF 📄
                </button>
                {!isReadOnly && (
                  <button
                    onClick={() => {
                      setTxType('income');
                      setTxCategory('student_payment');
                      setIsTxModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-all shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    تسجيل حركة وارد/صادر جديد
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">رقم المعاملة</th>
                    <th className="px-6 py-3 font-semibold">نوع الحركة</th>
                    <th className="px-6 py-3 font-semibold">الفئة والبيان</th>
                    <th className="px-6 py-3 font-semibold">المبلغ بالجنيه</th>
                    <th className="px-6 py-3 font-semibold">طريقة السداد</th>
                    <th className="px-6 py-3 font-semibold">التاريخ والوصف</th>
                    {!isReadOnly && onDeleteTransaction && <th className="px-6 py-3 font-semibold text-center">الإجراءات</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-slate-500 font-medium">#{tx.id}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                          tx.type === 'income' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {tx.type === 'income' ? 'وارد خزانة' : 'صادر خزانة'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">
                          {tx.category === 'student_payment' && `تحصيل من الطالب: ${tx.studentName}`}
                          {tx.category === 'teacher_payment' && `دفع للمدرس: ${tx.teacherName}`}
                          {tx.category === 'rent' && 'سداد إيجار'}
                          {tx.category === 'utilities' && 'سداد فواتير عامة'}
                          {tx.category === 'marketing' && 'تسويق وإعلانات'}
                          {tx.category === 'supplies' && 'أوراق ومستلزمات مكتبية'}
                          {tx.category === 'other' && 'أخرى'}
                        </div>
                        <div className="text-[10px] text-slate-400">حساب السنتر الرئيسي</div>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">
                        {tx.type === 'income' ? '+' : '-'}{tx.amount} ج.م
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-600 font-medium">
                          {tx.paymentMethod === 'cash' && '💵 كاش'}
                          {tx.paymentMethod === 'bank_transfer' && '🏦 تحويل بنكي'}
                          {tx.paymentMethod === 'e_wallet' && '📱 محفظة إلكترونية'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-slate-600 font-medium">{tx.date}</div>
                        <div className="text-[10px] text-slate-400 italic">"{tx.notes || 'لا يوجد وصف'}"</div>
                      </td>
                      {!isReadOnly && onDeleteTransaction && (
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => onDeleteTransaction(tx.id)}
                            className="px-2.5 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-md text-[10px] font-bold transition-all"
                          >
                            حذف 🗑️
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div>
            {/* Invoices Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-sm">مطالبات وفواتير الطلاب الشهرية</h3>
                <p className="text-[11px] text-slate-500">إصدار مطالبات الاشتراكات الشهرية والحصص ومتابعة المستحقات المعلقة</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportInvoicesPDF}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition-all border border-rose-200"
                >
                  <Printer className="w-3.5 h-3.5" />
                  تصدير الفواتير كـ PDF 📄
                </button>
                {!isReadOnly && (
                  <button
                    onClick={() => {
                      setInvStudentId(students[0]?.id || '');
                      setInvAmount(150);
                      setIsInvModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-800 hover:bg-blue-900 text-white rounded-lg text-xs font-semibold transition-all shadow-xs border border-blue-950"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إصدار فاتورة لطالب
                  </button>
                )}
              </div>
            </div>

            {/* List */}
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">رقم المطالبة</th>
                    <th className="px-6 py-3 font-semibold">اسم الطالب</th>
                    <th className="px-6 py-3 font-semibold">البيان والحصة</th>
                    <th className="px-6 py-3 font-semibold">طريقة الاحتساب</th>
                    <th className="px-6 py-3 font-semibold">مبلغ الفاتورة</th>
                    <th className="px-6 py-3 font-semibold">حالة الدفع</th>
                    <th className="px-6 py-3 font-semibold text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-slate-500 font-medium">#{inv.id}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{inv.studentName}</td>
                      <td className="px-6 py-4">
                        <div className="text-slate-700 font-semibold">{inv.classGroupName}</div>
                        <div className="text-[10px] text-slate-400">تاريخ الإصدار: {inv.date}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 bg-slate-150 text-slate-600 rounded text-[10px]">
                          {inv.billingType === 'monthly' ? 'اشتراك شهري ثنائي' : 'حساب لكل حصة'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">{inv.amount} ج.م</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {inv.status === 'paid' ? '✓ مدفوعة كاملاً' : '● معلقة (بانتظار السداد)'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 flex-wrap">
                          {inv.status === 'unpaid' && !isReadOnly && (
                            <button
                              onClick={() => handleQuickPayInvoice(inv)}
                              className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-md text-[10px] font-bold transition-all shadow-2xs shrink-0"
                            >
                              تسجيل تحصيل سريع
                            </button>
                          )}
                          {inv.status === 'paid' && (
                            <span className="text-slate-400 text-[10px] shrink-0">مسددة بالخزينة</span>
                          )}
                          {(() => {
                            const student = students.find(s => s.id === inv.studentId);
                            const phone = student?.parentPhone || student?.studentPhone || '';
                            const cleanPhoneStr = (p: string) => {
                              let cleaned = p.replace(/\D/g, '');
                              if (cleaned.startsWith('0') && cleaned.length === 11) {
                                cleaned = '20' + cleaned.substring(1);
                              }
                              return cleaned;
                            };
                            const text = `السلام عليكم ورحمة الله وبركاته، نود إخطاركم بتفاصيل المطالبة المالية الصادرة من سنتر اليسر التعليمي:
- رقم المطالبة: #${inv.id}
- اسم الطالب: ${inv.studentName}
- البيان: ${inv.classGroupName}
- تاريخ الإصدار: ${inv.date}
- المبلغ المطلوب: ${inv.amount} ج.م
- حالة الدفع: ${inv.status === 'paid' ? 'تم الدفع بنجاح (✓)' : 'معلقة وبانتظار السداد (●)'}
شاكرين حسن تعاونكم معنا.`;
                            const waUrl = `https://wa.me/${cleanPhoneStr(phone)}?text=${encodeURIComponent(text)}`;
                            return (
                              <>
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[10px] font-bold transition-all shadow-2xs shrink-0"
                                  title="مشاركة تفاصيل الفاتورة عبر واتساب"
                                >
                                  <span>واتساب 💬</span>
                                </a>
                                {!isReadOnly && onDeleteInvoice && (
                                  <button
                                    onClick={() => onDeleteInvoice(inv.id)}
                                    className="px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded-md text-[10px] font-bold transition-all shrink-0"
                                    title="حذف الفاتورة"
                                  >
                                    حذف 🗑️
                                  </button>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Modal */}
      {isTxModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">تسجيل معاملة مالية جديدة بالخزينة</h3>
            </div>

            <form onSubmit={handleCreateTransaction} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setTxType('income'); setTxCategory('student_payment'); }}
                  className={`py-1 rounded-lg text-xs font-bold transition-all ${
                    txType === 'income' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  تحصيل (وارد خزينة)
                </button>
                <button
                  type="button"
                  onClick={() => { setTxType('expense'); setTxCategory('teacher_payment'); }}
                  className={`py-1 rounded-lg text-xs font-bold transition-all ${
                    txType === 'expense' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  صرف (صادر خزينة)
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">المبلغ بالجنيه المصري *</label>
                <input
                  type="number"
                  required
                  value={txAmount}
                  onChange={(e) => setTxAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">الفئة التصنيفية المعاملة *</label>
                <select
                  value={txCategory}
                  onChange={(e: any) => setTxCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500"
                >
                  {txType === 'income' ? (
                    <option value="student_payment">تحصيل دفعات واشتراكات الطلاب</option>
                  ) : (
                    <>
                      <option value="teacher_payment">دفع رواتب وعمولات المدرسين</option>
                      <option value="rent">دفع إيجار المقر</option>
                      <option value="utilities">فواتير (كهرباء، مياه، إنترنت)</option>
                      <option value="marketing">إعلانات وتسويق</option>
                      <option value="supplies">مطبوعات ووسائل تعليمية</option>
                      <option value="other">مصاريف أخرى متنوعة</option>
                    </>
                  )}
                </select>
              </div>

              {txType === 'income' && txCategory === 'student_payment' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">اسم الطالب الدافع *</label>
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="">اختر الطالب الدافع</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                  </select>
                </div>
              )}

              {txType === 'expense' && txCategory === 'teacher_payment' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المدرس المستلم *</label>
                  <select
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="">اختر المدرس المستلم</option>
                    {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">طريقة السداد / التحصيل *</label>
                <select
                  value={txMethod}
                  onChange={(e: any) => setTxMethod(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="cash">💵 دفع نقدي (كاش)</option>
                  <option value="bank_transfer">🏦 تحويل بنكي</option>
                  <option value="e_wallet">📱 فودافون كاش ومحافظ ذكية</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ملاحظات توضيحية إضافية</label>
                <textarea
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs h-16"
                  placeholder="رقم العملية، اسم المحول، إلخ..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTxModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg text-xs font-semibold hover:bg-blue-900 shadow-xs border border-blue-950"
                >
                  تأكيد المعاملة المالية
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {isInvModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-sm w-full overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
              <h3 className="font-bold text-slate-800 text-sm">إصدار فاتورة جديدة لطالب</h3>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">الطالب المستحق الفاتورة *</label>
                <select
                  value={invStudentId}
                  onChange={(e) => setInvStudentId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  required
                >
                  <option value="">اختر الطالب</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.grade})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">مبلغ الفاتورة الكلي (ج.م) *</label>
                <input
                  type="number"
                  required
                  value={invAmount}
                  onChange={(e) => setInvAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">نوع المحاسبة</label>
                  <select
                    value={invType}
                    onChange={(e: any) => setInvType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="per_session">بالحصة</option>
                    <option value="monthly">اشتراك شهري</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">اسم المجموعة/الحصة</label>
                  <input
                    type="text"
                    required
                    value={invClassGroupName}
                    onChange={(e) => setInvClassGroupName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs"
                    placeholder="مثال: مجموعة أ - فيزياء"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsInvModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-800 text-white rounded-lg text-xs font-semibold hover:bg-blue-900 shadow-xs border border-blue-950"
                >
                  إصدار الفاتورة والمطالبة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
