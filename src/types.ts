export interface Student {
  id: string;
  name: string;
  grade: string; // e.g. "الصف الأول الثانوي"
  school: string;
  studentPhone: string;
  parentPhone: string;
  groupIds: string[]; // references to Class/Group IDs
  notes?: string;
  joinedDate: string;
  status: 'active' | 'suspended';
  barcode?: string;
  scans?: { id: string; date: string; time: string; notes?: string }[];
  password?: string;
  parentPassword?: string;
}

export interface Teacher {
  id: string;
  name: string;
  subject: string; // التخصص
  phone: string;
  email: string;
  salaryType: 'fixed' | 'percentage' | 'per_session';
  salaryValue: number; // الراتب الثابت، أو نسبة العمولة (مثل 70%)، أو سعر الحصة
  joinedDate: string;
  rating: number; // 1-5 stars
  barcode?: string;
  password?: string;
}

export interface TeacherEvaluation {
  id: string;
  teacherId: string;
  studentName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface ClassGroup {
  id: string;
  name: string; // اسم المجموعة، مثلاً "مجموعة أ - ميكانيكا"
  subject: string;
  teacherId: string;
  teacherName: string;
  grade: string; // الصف الدراسي
  dayOfWeek: string; // مثلاً "السبت"
  daysOfWeek?: string[]; // أيام الأسبوع المحددة للمجموعة
  time: string; // مثلاً "12:30 م"
  room: string; // القاعة
  price: number; // سعر الحصة أو الشهر
  paymentType: 'monthly' | 'per_session';
}

export interface Session {
  id: string;
  classGroupId: string;
  classGroupName: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  date: string; // YYYY-MM-DD
  time: string;
  room: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  type: 'regular' | 'extra'; // حصة عادية أو إضافية
}

export interface AttendanceRecord {
  id: string; // classGroupId_date
  classGroupId: string;
  classGroupName: string;
  date: string; // YYYY-MM-DD
  records: {
    studentId: string;
    studentName: string;
    status: 'present' | 'absent' | 'excused';
    notes?: string;
  }[];
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: 'student_payment' | 'teacher_payment' | 'rent' | 'utilities' | 'marketing' | 'supplies' | 'other';
  amount: number;
  date: string; // YYYY-MM-DD
  studentId?: string;
  studentName?: string;
  teacherId?: string;
  teacherName?: string;
  paymentMethod: 'cash' | 'bank_transfer' | 'e_wallet';
  status: 'completed' | 'pending';
  invoiceId?: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  date: string;
  dueDate: string;
  billingType: 'monthly' | 'per_session';
  status: 'paid' | 'unpaid' | 'partially_paid';
  paidAmount: number;
  classGroupName: string;
}

export interface Question {
  id: string;
  subject: string;
  grade: string;
  questionText: string;
  options: string[];
  correctAnswer: number; // index (0-3)
  points: number;
}

export interface Quiz {
  id: string;
  title: string;
  subject: string;
  grade: string;
  teacherId: string;
  teacherName: string;
  questions: Question[];
  durationMinutes: number;
  createdAt: string;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  quizTitle: string;
  studentId: string;
  studentName: string;
  score: number;
  totalPoints: number;
  answers: { [questionId: string]: number }; // questionId -> selectedOptionIndex
  date: string;
}

export interface Homework {
  id: string;
  title: string;
  subject: string;
  grade: string;
  classGroupId: string;
  classGroupName: string;
  teacherId: string;
  teacherName: string;
  description: string;
  dueDate: string;
  createdAt: string;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  homeworkTitle: string;
  studentId: string;
  studentName: string;
  textAnswer?: string;
  submittedAt: string;
  status: 'pending' | 'graded';
  grade?: number; // out of 100
  teacherComment?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  recipientRole: 'all' | 'admin' | 'supervisor' | 'teacher' | 'student' | 'parent';
  date: string;
  senderName: string;
  whatsappTemplate?: string; // templates for WhatsApp mock integration
}

export type UserRole = 'admin' | 'supervisor' | 'teacher' | 'student' | 'parent';

export interface AppSettings {
  id: string;
  centerName: string;
  adminUsername?: string;
  adminPassword?: string;
  supervisorUsername?: string;
  supervisorPassword?: string;
  teacherUsername?: string;
  teacherPassword?: string;
  studentUsername?: string;
  studentPassword?: string;
  parentUsername?: string;
  parentPassword?: string;
  // Dashboard customization flags
  showTotalStudents?: boolean;
  showTotalTeachers?: boolean;
  showTotalExams?: boolean;
  showAttendanceRate?: boolean;
  showFinancialsChart?: boolean;
  showAttendanceChart?: boolean;
  showTopTeachers?: boolean;
  showStudentProgress?: boolean;
}

export interface Grade {
  id: string;
  name: string;
  notes?: string;
}

