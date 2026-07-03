import React, { useState, useEffect } from 'react';
import { UserRole, Student, Teacher, AppSettings } from '../types';
import { Shield, User, Users, GraduationCap, Award, Barcode } from 'lucide-react';

interface RoleSwitcherProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  students: Student[];
  teachers: Teacher[];
  activeStudentId: string;
  onChangeStudent: (id: string) => void;
  activeTeacherId: string;
  onChangeTeacher: (id: string) => void;
  settings: AppSettings;
  onOpenBarcodeScanner: () => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({
  currentRole,
  onChangeRole,
  students,
  teachers,
  activeStudentId,
  onChangeStudent,
  activeTeacherId,
  onChangeTeacher,
  settings,
  onOpenBarcodeScanner,
}) => {
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);
  const [enteredPassword, setEnteredPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [verifiedRoles, setVerifiedRoles] = useState<string[]>([currentRole]);

  // Keep initial currentRole pre-verified
  useEffect(() => {
    if (currentRole && !verifiedRoles.includes(currentRole)) {
      setVerifiedRoles(prev => [...prev, currentRole]);
    }
  }, [currentRole]);

  const roles: { val: UserRole; label: string; icon: any; color: string }[] = [
    { val: 'admin', label: 'مدير النظام', icon: Shield, color: 'bg-blue-950 text-indigo-400 border border-blue-900 shadow-sm' },
    { val: 'supervisor', label: 'مشرف السنتر', icon: Users, color: 'bg-blue-800 text-white border border-blue-900 shadow-sm' },
    { val: 'teacher', label: 'مدرس', icon: GraduationCap, color: 'bg-indigo-600 text-indigo-950 border border-indigo-700 shadow-sm' },
    { val: 'student', label: 'طالب', icon: User, color: 'bg-blue-600 text-white border border-blue-700 shadow-sm' },
    { val: 'parent', label: 'ولي أمر', icon: Award, color: 'bg-indigo-850 text-indigo-50 border border-indigo-900 shadow-sm' },
  ];

  const getExpectedPassword = (role: UserRole): string => {
    switch (role) {
      case 'admin': return settings.adminPassword || 'admin';
      case 'supervisor': return settings.supervisorPassword || 'super';
      case 'teacher': return settings.teacherPassword || 'teacher';
      case 'student': return settings.studentPassword || 'student';
      case 'parent': return settings.parentPassword || 'parent';
      default: return 'admin';
    }
  };

  const handleRoleClick = (role: UserRole) => {
    if (role === currentRole) return;
    if (verifiedRoles.includes(role)) {
      onChangeRole(role);
    } else {
      setPendingRole(role);
      setEnteredPassword('');
      setErrorMessage('');
    }
  };

  const centerName = settings?.centerName || 'سنتر اليسر التعليمي';

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-3.5 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Side: App Logo & Role Heading */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-800 flex items-center justify-center text-white font-black text-xl shadow-md border border-blue-900">
              {centerName.charAt(0)}
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-950 tracking-tight">{centerName}</h1>
              <p className="text-[11px] text-slate-500">نظام ذكي متكامل للمتابعة السحابية الشاملة وإدارة السناتر</p>
            </div>
          </div>
          
          {/* Mobile Barcode Scanner Icon */}
          <button
            type="button"
            onClick={onOpenBarcodeScanner}
            title="مسح باركود سريع"
            className="md:hidden p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
          >
            <Barcode className="w-5 h-5 animate-pulse" />
            <span className="text-[10px] font-bold">مسح سريع</span>
          </button>
        </div>

        {/* Right Side: Role Selector */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Desktop Barcode Scanner Button */}
          <button
            type="button"
            onClick={onOpenBarcodeScanner}
            className="hidden md:flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:scale-102 border border-indigo-700 cursor-pointer"
          >
            <Barcode className="w-4 h-4 animate-pulse" />
            <span>مسح باركود سريع 📸</span>
          </button>

          <span className="text-xs font-semibold text-slate-400">تصفح كـ:</span>
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 overflow-x-auto max-w-full">
            {roles.map((r) => {
              const Icon = r.icon;
              const isSelected = currentRole === r.val;
              return (
                <button
                  key={r.val}
                  onClick={() => handleRoleClick(r.val)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
                    isSelected
                      ? `${r.color} shadow-sm scale-102 font-bold`
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* Impersonation selection if Teacher, Student, or Parent */}
          {currentRole === 'teacher' && teachers.length > 0 && (
            <div className="flex items-center gap-1 bg-indigo-50 border border-indigo-200 px-2 py-1 rounded-lg">
              <label className="text-[11px] font-bold text-indigo-700 shrink-0">المدرس النشط:</label>
              <select
                value={activeTeacherId}
                onChange={(e) => onChangeTeacher(e.target.value)}
                className="text-xs font-semibold text-indigo-800 bg-transparent focus:outline-hidden cursor-pointer"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.subject})
                  </option>
                ))}
              </select>
            </div>
          )}

          {(currentRole === 'student' || currentRole === 'parent') && students.length > 0 && (
            <div className="flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg">
              <label className="text-[11px] font-bold text-emerald-700 shrink-0">
                {currentRole === 'student' ? 'الطالب النشط:' : 'ابن ولي الأمر:'}
              </label>
              <select
                value={activeStudentId}
                onChange={(e) => onChangeStudent(e.target.value)}
                className="text-xs font-semibold text-emerald-800 bg-transparent focus:outline-hidden cursor-pointer"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.grade})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Password verification Modal */}
      {pendingRole && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-200">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center mx-auto border border-blue-100">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">تسجيل الدخول مطلوب 🔒</h3>
                <p className="text-xs text-slate-500 mt-1">
                  الرجاء إدخال كلمة المرور للتحول إلى دور: <span className="font-bold text-blue-800">{roles.find(r => r.val === pendingRole)?.label}</span>
                </p>
              </div>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const expected = getExpectedPassword(pendingRole);
                let isValid = false;

                if (enteredPassword === expected) {
                  isValid = true;
                } else if (pendingRole === 'teacher') {
                  const matchingTeacher = teachers.find(t => t.password === enteredPassword);
                  if (matchingTeacher) {
                    onChangeTeacher(matchingTeacher.id);
                    isValid = true;
                  }
                } else if (pendingRole === 'student') {
                  const matchingStudent = students.find(s => s.password === enteredPassword);
                  if (matchingStudent) {
                    onChangeStudent(matchingStudent.id);
                    isValid = true;
                  }
                } else if (pendingRole === 'parent') {
                  const matchingStudent = students.find(s => s.parentPassword === enteredPassword);
                  if (matchingStudent) {
                    onChangeStudent(matchingStudent.id);
                    isValid = true;
                  }
                }

                if (isValid) {
                  setVerifiedRoles(prev => [...prev, pendingRole]);
                  onChangeRole(pendingRole);
                  setPendingRole(null);
                  setEnteredPassword('');
                  setErrorMessage('');
                } else {
                  setErrorMessage('كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى.');
                }
              }} className="space-y-3 pt-2 text-right">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">كلمة المرور 🔑</label>
                  <input
                    type="password"
                    autoFocus
                    required
                    value={enteredPassword}
                    onChange={(e) => setEnteredPassword(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden text-center font-mono tracking-widest"
                    placeholder="••••••••"
                  />
                </div>

                {errorMessage && (
                  <p className="text-[10px] text-red-600 font-bold text-center">{errorMessage}</p>
                )}

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                  <p className="text-[9px] text-slate-500">
                    ملاحظة تجريبية: كلمة المرور العامة لهذا الدور هي <span className="font-bold text-indigo-600 font-mono select-all">{getExpectedPassword(pendingRole)}</span>
                    {(pendingRole === 'teacher' || pendingRole === 'student' || pendingRole === 'parent') && (
                      <span className="block mt-1 text-slate-400 font-bold">أو يمكنك استخدام كلمة المرور الخاصة بالعضو المسجل</span>
                    )}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingRole(null);
                      setEnteredPassword('');
                      setErrorMessage('');
                    }}
                    className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold transition-all"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    دخول
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
