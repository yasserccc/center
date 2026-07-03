import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  query,
  where,
  getDoc,
  onSnapshot
} from 'firebase/firestore';
import config from '../../firebase-applet-config.json';
import { 
  Student, 
  Teacher, 
  ClassGroup, 
  Session, 
  AttendanceRecord, 
  Transaction, 
  Invoice, 
  Question, 
  Quiz, 
  QuizSubmission, 
  Homework, 
  HomeworkSubmission, 
  Notification,
  TeacherEvaluation,
  AppSettings,
  Grade
} from '../types';

// Initialize Firebase
const firebaseConfig = {
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  projectId: config.projectId,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  appId: config.appId
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, config.firestoreDatabaseId || undefined);

// LocalStorage key names
const KEYS = {
  STUDENTS: 'edu_center_students',
  TEACHERS: 'edu_center_teachers',
  TEACHER_EVALUATIONS: 'edu_center_evaluations',
  CLASS_GROUPS: 'edu_center_class_groups',
  SESSIONS: 'edu_center_sessions',
  ATTENDANCE: 'edu_center_attendance',
  TRANSACTIONS: 'edu_center_transactions',
  INVOICES: 'edu_center_invoices',
  QUESTIONS: 'edu_center_questions',
  QUIZZES: 'edu_center_quizzes',
  QUIZ_SUBMISSIONS: 'edu_center_quiz_submissions',
  HOMEWORK: 'edu_center_homework',
  HOMEWORK_SUBMISSIONS: 'edu_center_homework_submissions',
  NOTIFICATIONS: 'edu_center_notifications',
  SETTINGS: 'edu_center_settings',
  GRADES: 'edu_center_grades'
};

const DEFAULT_SETTINGS: AppSettings[] = [
  {
    id: 'general',
    centerName: 'سنتر اليسر التعليمي',
    adminUsername: 'admin',
    adminPassword: 'admin',
    supervisorUsername: 'super',
    supervisorPassword: 'super',
    teacherUsername: 'teacher',
    teacherPassword: 'teacher',
    studentUsername: 'student',
    studentPassword: 'student',
    parentUsername: 'parent',
    parentPassword: 'parent'
  }
];

const DEFAULT_GRADES: Grade[] = [
  { id: 'gr1', name: 'الصف الأول الثانوي', notes: 'المرحلة الثانوية - الصف الأول' },
  { id: 'gr2', name: 'الصف الثاني الثانوي', notes: 'المرحلة الثانوية - الصف الثاني' },
  { id: 'gr3', name: 'الصف الثالث الثانوي', notes: 'المرحلة الثانوية - الصف الثالث' }
];

// Seed Data
const DEFAULT_STUDENTS: Student[] = [
  { id: 'st1', name: 'أحمد محمود العشري', grade: 'الصف الثالث الثانوي', school: 'المدرسة السعيدية الثانوية', studentPhone: '01012345678', parentPhone: '01212345678', groupIds: ['g1', 'g3'], joinedDate: '2026-02-01', status: 'active' },
  { id: 'st2', name: 'سارة عبد الرحمن الشامي', grade: 'الصف الثالث الثانوي', school: 'الأورمان الثانوية بنات', studentPhone: '01123456789', parentPhone: '01523456789', groupIds: ['g1', 'g3'], joinedDate: '2026-02-10', status: 'active' },
  { id: 'st3', name: 'يوسف هاني كمال', grade: 'الصف الثاني الثانوي', school: 'المنصورة الثانوية بنين', studentPhone: '01098765432', parentPhone: '01298765432', groupIds: ['g2'], joinedDate: '2026-03-01', status: 'active' },
  { id: 'st4', name: 'منى جمال السيد', grade: 'الصف الأول الثانوي', school: 'النيل الحديثة للغات', studentPhone: '01198765432', parentPhone: '01598765432', groupIds: [], joinedDate: '2026-03-05', status: 'active' },
  { id: 'st5', name: 'خالد وليد النجار', grade: 'الصف الثالث الثانوي', school: 'السعيدية العسكرية', studentPhone: '01022233344', parentPhone: '01222233344', groupIds: ['g1'], joinedDate: '2026-02-15', status: 'active' }
];

const DEFAULT_TEACHERS: Teacher[] = [
  { id: 't1', name: 'أ. أحمد زويل (مكرر)', subject: 'الفيزياء', phone: '01033344455', email: 'zewail@center.com', salaryType: 'percentage', salaryValue: 75, joinedDate: '2026-01-01', rating: 4.8 },
  { id: 't2', name: 'أ. نادية الشافعي', subject: 'الكيمياء', phone: '01133344455', email: 'nadia@center.com', salaryType: 'per_session', salaryValue: 200, joinedDate: '2026-01-10', rating: 4.5 },
  { id: 't3', name: 'أ. محمود عبد الباسط', subject: 'الرياضيات', phone: '01233344455', email: 'mahmoud@center.com', salaryType: 'fixed', salaryValue: 5000, joinedDate: '2026-01-15', rating: 4.9 },
  { id: 't4', name: 'أ. طارق شوقي', subject: 'اللغة العربية', phone: '01533344455', email: 'shouki@center.com', salaryType: 'percentage', salaryValue: 70, joinedDate: '2026-02-01', rating: 4.7 }
];

const DEFAULT_TEACHER_EVALUATIONS: TeacherEvaluation[] = [
  { id: 'ev1', teacherId: 't1', studentName: 'أحمد محمود العشري', rating: 5, comment: 'شرح رائع ويبسط المعلومة جداً ومخلص في عمله.', date: '2026-06-15' },
  { id: 'ev2', teacherId: 't1', studentName: 'سارة عبد الرحمن الشامي', rating: 4, comment: 'مدرس متميز ولكن الحصة ممتلئة جداً والضغط كبير.', date: '2026-06-20' },
  { id: 'ev3', teacherId: 't3', studentName: 'أحمد محمود العشري', rating: 5, comment: 'أفضل مدرس رياضيات بلا منازع، المراجعة والتمارين ممتازة.', date: '2026-06-22' }
];

const DEFAULT_CLASS_GROUPS: ClassGroup[] = [
  { id: 'g1', name: 'مجموعة أ - فيزياء للثانوية العامة', subject: 'الفيزياء', teacherId: 't1', teacherName: 'أ. أحمد زويل (مكرر)', grade: 'الصف الثالث الثانوي', dayOfWeek: 'السبت', time: '10:00 ص', room: 'قاعة ابن سينا', price: 150, paymentType: 'per_session' },
  { id: 'g2', name: 'مجموعة ب - كيمياء ثانية ثانوي', subject: 'الكيمياء', teacherId: 't2', teacherName: 'أ. نادية الشافعي', grade: 'الصف الثاني الثانوي', dayOfWeek: 'الأحد', time: '12:00 م', room: 'قاعة فارابي', price: 400, paymentType: 'monthly' },
  { id: 'g3', name: 'مجموعة ج - رياضيات للثانوية العامة', subject: 'الرياضيات', teacherId: 't3', teacherName: 'أ. محمود عبد الباسط', grade: 'الصف الثالث الثانوي', dayOfWeek: 'الإثنين', time: '02:00 م', room: 'قاعة ابن رشد', price: 120, paymentType: 'per_session' }
];

const DEFAULT_SESSIONS: Session[] = [
  { id: 's1', classGroupId: 'g1', classGroupName: 'مجموعة أ - فيزياء للثانوية العامة', teacherId: 't1', teacherName: 'أ. أحمد زويل (مكرر)', subject: 'الفيزياء', date: '2026-07-04', time: '10:00 ص', room: 'قاعة ابن سينا', status: 'scheduled', type: 'regular' },
  { id: 's2', classGroupId: 'g2', classGroupName: 'مجموعة ب - كيمياء ثانية ثانوي', teacherId: 't2', teacherName: 'أ. نادية الشافعي', subject: 'الكيمياء', date: '2026-07-05', time: '12:00 م', room: 'قاعة فارابي', status: 'scheduled', type: 'regular' },
  { id: 's3', classGroupId: 'g3', classGroupName: 'مجموعة ج - رياضيات للثانوية العامة', teacherId: 't3', teacherName: 'أ. محمود عبد الباسط', subject: 'الرياضيات', date: '2026-07-06', time: '02:00 م', room: 'قاعة ابن رشد', status: 'scheduled', type: 'regular' },
  { id: 's4', classGroupId: 'g1', classGroupName: 'مجموعة أ - فيزياء للثانوية العامة', teacherId: 't1', teacherName: 'أ. أحمد زويل (مكرر)', subject: 'الفيزياء', date: '2026-07-01', time: '04:00 م', room: 'قاعة ابن سينا', status: 'completed', type: 'extra' }
];

const DEFAULT_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'g1_2026-07-01',
    classGroupId: 'g1',
    classGroupName: 'مجموعة أ - فيزياء للثانوية العامة',
    date: '2026-07-01',
    records: [
      { studentId: 'st1', studentName: 'أحمد محمود العشري', status: 'present' },
      { studentId: 'st2', studentName: 'سارة عبد الرحمن الشامي', status: 'present' },
      { studentId: 'st5', studentName: 'خالد وليد النجار', status: 'absent', notes: 'مريض وتم إبلاغ ولي الأمر' }
    ]
  }
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: 'tr1', type: 'income', category: 'student_payment', amount: 150, date: '2026-07-01', studentId: 'st1', studentName: 'أحمد محمود العشري', paymentMethod: 'cash', status: 'completed', notes: 'سداد حصة الفيزياء' },
  { id: 'tr2', type: 'income', category: 'student_payment', amount: 150, date: '2026-07-01', studentId: 'st2', studentName: 'سارة عبد الرحمن الشامي', paymentMethod: 'cash', status: 'completed', notes: 'سداد حصة الفيزياء' },
  { id: 'tr3', type: 'income', category: 'student_payment', amount: 400, date: '2026-07-02', studentId: 'st3', studentName: 'يوسف هاني كمال', paymentMethod: 'e_wallet', status: 'completed', notes: 'اشتراك شهر كيمياء' },
  { id: 'tr4', type: 'expense', category: 'rent', amount: 2000, date: '2026-06-30', paymentMethod: 'bank_transfer', status: 'completed', notes: 'إيجار مقر السنتر الرئيسي' },
  { id: 'tr5', type: 'expense', category: 'teacher_payment', amount: 1200, date: '2026-06-30', teacherId: 't3', teacherName: 'أ. محمود عبد الباسط', paymentMethod: 'cash', status: 'completed', notes: 'مستحقات حصص الرياضيات لشهر يونيو' }
];

const DEFAULT_INVOICES: Invoice[] = [
  { id: 'inv1', studentId: 'st1', studentName: 'أحمد محمود العشري', amount: 150, date: '2026-07-01', dueDate: '2026-07-01', billingType: 'per_session', status: 'paid', paidAmount: 150, classGroupName: 'مجموعة أ - فيزياء للثانوية العامة' },
  { id: 'inv2', studentId: 'st2', studentName: 'سارة عبد الرحمن الشامي', amount: 150, date: '2026-07-01', dueDate: '2026-07-01', billingType: 'per_session', status: 'paid', paidAmount: 150, classGroupName: 'مجموعة أ - فيزياء للثانوية العامة' },
  { id: 'inv3', studentId: 'st5', studentName: 'خالد وليد النجار', amount: 150, date: '2026-07-01', dueDate: '2026-07-01', billingType: 'per_session', status: 'unpaid', paidAmount: 0, classGroupName: 'مجموعة أ - فيزياء للثانوية العامة' },
  { id: 'inv4', studentId: 'st3', studentName: 'يوسف هاني كمال', amount: 400, date: '2026-07-02', dueDate: '2026-07-05', billingType: 'monthly', status: 'paid', paidAmount: 400, classGroupName: 'مجموعة ب - كيمياء ثانية ثانوي' }
];

const DEFAULT_QUESTIONS: Question[] = [
  { id: 'q1', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', questionText: 'مقاومة موصل طوله L ومساحة مقطعه A ومقاومته النوعية ρ تساوي:', options: ['ρ * L / A', 'ρ * A / L', 'L * A / ρ', 'ρ * A * L'], correctAnswer: 0, points: 5 },
  { id: 'q2', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', questionText: 'وحدة قياس شدة التيار الكهربي هي:', options: ['فولت', 'كولوم', 'أمبير', 'أوم'], correctAnswer: 2, points: 5 },
  { id: 'q3', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', questionText: 'عند زيادة فرق الجهد بين طرفي موصل للضعف مع ثبات درجة الحرارة، فإن مقاومته:', options: ['تزداد للضعف', 'تقل للنصف', 'تظل ثابتة', 'تزداد لأربعة أمثالها'], correctAnswer: 2, points: 5 },
  { id: 'q4', subject: 'الكيمياء', grade: 'الصف الثاني الثانوي', questionText: 'مكتشف البروتونات هو العالم:', options: ['ثومسون', 'راذرفورد', 'بور', 'دالتون'], correctAnswer: 1, points: 5 }
];

const DEFAULT_QUIZZES: Quiz[] = [
  {
    id: 'qz1',
    title: 'اختبار دوري أول في الكهربية',
    subject: 'الفيزياء',
    grade: 'الصف الثالث الثانوي',
    teacherId: 't1',
    teacherName: 'أ. أحمد زويل (مكرر)',
    questions: [
      { id: 'q1', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', questionText: 'مقاومة موصل طوله L ومساحة مقطعه A ومقاومته النوعية ρ تساوي:', options: ['ρ * L / A', 'ρ * A / L', 'L * A / ρ', 'ρ * A * L'], correctAnswer: 0, points: 5 },
      { id: 'q2', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', questionText: 'وحدة قياس شدة التيار الكهربي هي:', options: ['فولت', 'كولوم', 'أمبير', 'أوم'], correctAnswer: 2, points: 5 },
      { id: 'q3', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', questionText: 'عند زيادة فرق الجهد بين طرفي موصل للضعف مع ثبات درجة الحرارة، فإن مقاومته:', options: ['تزداد للضعف', 'تقل للنصف', 'تظل ثابتة', 'تزداد لأربعة أمثالها'], correctAnswer: 2, points: 5 }
    ],
    durationMinutes: 20,
    createdAt: '2026-06-25'
  }
];

const DEFAULT_QUIZ_SUBMISSIONS: QuizSubmission[] = [
  { id: 'qs1', quizId: 'qz1', quizTitle: 'اختبار دوري أول في الكهربية', studentId: 'st1', studentName: 'أحمد محمود العشري', score: 15, totalPoints: 15, answers: { q1: 0, q2: 2, q3: 2 }, date: '2026-06-26' },
  { id: 'qs2', quizId: 'qz1', quizTitle: 'اختبار دوري أول في الكهربية', studentId: 'st2', studentName: 'سارة عبد الرحمن الشامي', score: 10, totalPoints: 15, answers: { q1: 0, q2: 2, q3: 0 }, date: '2026-06-26' }
];

const DEFAULT_HOMEWORK: Homework[] = [
  { id: 'hw1', title: 'واجب قانون أوم وقوانين كيرشوف', subject: 'الفيزياء', grade: 'الصف الثالث الثانوي', classGroupId: 'g1', classGroupName: 'مجموعة أ - فيزياء للثانوية العامة', teacherId: 't1', teacherName: 'أ. أحمد زويل (مكرر)', description: 'حل المسائل من صفحة 20 إلى 25 في كتاب التدريبات والتحقق من حسابات التيارات.', dueDate: '2026-07-03', createdAt: '2026-06-28' }
];

const DEFAULT_HOMEWORK_SUBMISSIONS: HomeworkSubmission[] = [
  { id: 'hws1', homeworkId: 'hw1', homeworkTitle: 'واجب قانون أوم وقوانين كيرشوف', studentId: 'st1', studentName: 'أحمد محمود العشري', textAnswer: 'تم حل كافة المسائل والتحقق من قانون كيرشوف الأول عند العقدة الرئيسية والتيار الكلي يساوي 3 أمبير.', submittedAt: '2026-06-29', status: 'graded', grade: 95, teacherComment: 'ممتاز وصياغة رياضية رائعة.' },
  { id: 'hws2', homeworkId: 'hw1', homeworkTitle: 'واجب قانون أوم وقوانين كيرشوف', studentId: 'st2', studentName: 'سارة عبد الرحمن الشامي', textAnswer: 'قمت بحل المسائل في الدفتر ووجدت صعوبة فقط في المسألة رقم 4 الخاصة بالجهود الكهربائية.', submittedAt: '2026-06-30', status: 'pending' }
];

const DEFAULT_NOTIFICATIONS: Notification[] = [
  { id: 'n1', title: 'تذكير بموعد حصة الفيزياء', message: 'نود تذكير أبنائنا الطلاب بموعد حصة الفيزياء غداً السبت في تمام الساعة العاشرة صباحاً بالقاعة الكبرى.', recipientRole: 'all', date: '2026-07-01', senderName: 'الإدارة' },
  { id: 'n2', title: 'تم رفع نتائج اختبار الكهربية', message: 'إلى أولياء الأمور الكرام، تم الإعلان عن نتائج اختبار الفيزياء الدوري الأول ويمكنكم مراجعتها الآن في التطبيق.', recipientRole: 'parent', date: '2026-06-27', senderName: 'مشرف السنتر', whatsappTemplate: 'عزيزي ولي الأمر، تم الإعلان عن نتيجة اختبار الفيزياء للطالب {student} حيث حصل على {score} من {total}.' }
];

// Memory database loaded with localStorage values or defaults
class RealtimeStorage {
  private inMemory: { [key: string]: any } = {};

  constructor() {
    this.initLocal();
  }

  private initLocal() {
    this.loadKey(KEYS.STUDENTS, DEFAULT_STUDENTS);
    this.loadKey(KEYS.TEACHERS, DEFAULT_TEACHERS);
    this.loadKey(KEYS.TEACHER_EVALUATIONS, DEFAULT_TEACHER_EVALUATIONS);
    this.loadKey(KEYS.CLASS_GROUPS, DEFAULT_CLASS_GROUPS);
    this.loadKey(KEYS.SESSIONS, DEFAULT_SESSIONS);
    this.loadKey(KEYS.ATTENDANCE, DEFAULT_ATTENDANCE);
    this.loadKey(KEYS.TRANSACTIONS, DEFAULT_TRANSACTIONS);
    this.loadKey(KEYS.INVOICES, DEFAULT_INVOICES);
    this.loadKey(KEYS.QUESTIONS, DEFAULT_QUESTIONS);
    this.loadKey(KEYS.QUIZZES, DEFAULT_QUIZZES);
    this.loadKey(KEYS.QUIZ_SUBMISSIONS, DEFAULT_QUIZ_SUBMISSIONS);
    this.loadKey(KEYS.HOMEWORK, DEFAULT_HOMEWORK);
    this.loadKey(KEYS.HOMEWORK_SUBMISSIONS, DEFAULT_HOMEWORK_SUBMISSIONS);
    this.loadKey(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    this.loadKey(KEYS.SETTINGS, DEFAULT_SETTINGS);
    this.loadKey(KEYS.GRADES, DEFAULT_GRADES);
  }

  private loadKey(key: string, defaultValue: any) {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        this.inMemory[key] = JSON.parse(saved);
      } else {
        this.inMemory[key] = defaultValue;
        localStorage.setItem(key, JSON.stringify(defaultValue));
      }
    } catch (e) {
      this.inMemory[key] = defaultValue;
    }
  }

  private saveKey(key: string, data: any) {
    this.inMemory[key] = data;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to local storage', e);
    }
  }

  // Generic Operations
  async getCollection<T>(key: string, firestoreCol: string): Promise<T[]> {
    // Attempt to load from Firestore, sync, and return. Fallback to localStorage.
    try {
      const querySnapshot = await getDocs(collection(db, firestoreCol));
      if (!querySnapshot.empty) {
        const list: T[] = [];
        querySnapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as unknown as T);
        });
        // Sync to local
        this.saveKey(key, list);
        return list;
      } else {
        // If empty Firestore, seed Firestore using our batch and return local
        const localData = this.inMemory[key];
        await this.seedCollection(firestoreCol, localData);
        return localData;
      }
    } catch (e) {
      console.warn(`Firestore read failed for ${firestoreCol}, using offline database:`, e);
      return this.inMemory[key] || [];
    }
  }

  subscribeCollection<T>(key: string, firestoreCol: string, callback: (data: T[]) => void): () => void {
    // Return unsubscribe function
    const colRef = collection(db, firestoreCol);
    return onSnapshot(colRef, (snapshot) => {
      const list: T[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as unknown as T);
      });
      if (list.length > 0) {
        this.saveKey(key, list);
        callback(list);
      } else {
        // If empty Firestore, seed it if we have local in-memory data
        const localData = this.inMemory[key] || [];
        if (localData.length > 0) {
          this.seedCollection(firestoreCol, localData);
        }
        callback(localData);
      }
    }, (error) => {
      console.warn(`Firestore subscription failed for ${firestoreCol}:`, error);
      callback(this.inMemory[key] || []);
    });
  }

  async seedCollection(colName: string, items: any[]) {
    try {
      for (const item of items) {
        const docRef = doc(collection(db, colName), item.id);
        await setDoc(docRef, item);
      }
    } catch (e) {
      console.error(`Failed to seed firestore collection ${colName}`, e);
    }
  }

  async saveItem(key: string, firestoreCol: string, id: string, item: any): Promise<void> {
    const list = this.inMemory[key] || [];
    const index = list.findIndex((x: any) => x.id === id);
    if (index >= 0) {
      list[index] = item;
    } else {
      list.push(item);
    }
    this.saveKey(key, list);

    // Save to Firestore
    try {
      await setDoc(doc(collection(db, firestoreCol), id), item);
    } catch (e) {
      console.warn(`Firestore offline save for ${firestoreCol}:`, e);
    }
  }

  async deleteItem(key: string, firestoreCol: string, id: string): Promise<void> {
    const list = this.inMemory[key] || [];
    const filtered = list.filter((x: any) => x.id !== id);
    this.saveKey(key, filtered);

    // Delete in Firestore
    try {
      await deleteDoc(doc(collection(db, firestoreCol), id));
    } catch (e) {
      console.warn(`Firestore offline delete for ${firestoreCol}:`, e);
    }
  }

  // Expose local backup triggers for Auto Backup feature
  backupData(): string {
    const payload = {
      timestamp: new Date().toISOString(),
      students: this.inMemory[KEYS.STUDENTS],
      teachers: this.inMemory[KEYS.TEACHERS],
      evaluations: this.inMemory[KEYS.TEACHER_EVALUATIONS],
      classGroups: this.inMemory[KEYS.CLASS_GROUPS],
      sessions: this.inMemory[KEYS.SESSIONS],
      attendance: this.inMemory[KEYS.ATTENDANCE],
      transactions: this.inMemory[KEYS.TRANSACTIONS],
      invoices: this.inMemory[KEYS.INVOICES],
      questions: this.inMemory[KEYS.QUESTIONS],
      quizzes: this.inMemory[KEYS.QUIZZES],
      quizSubmissions: this.inMemory[KEYS.QUIZ_SUBMISSIONS],
      homework: this.inMemory[KEYS.HOMEWORK],
      homeworkSubmissions: this.inMemory[KEYS.HOMEWORK_SUBMISSIONS],
      notifications: this.inMemory[KEYS.NOTIFICATIONS],
      grades: this.inMemory[KEYS.GRADES]
    };
    return JSON.stringify(payload, null, 2);
  }

  restoreBackup(backupString: string): boolean {
    try {
      const data = JSON.parse(backupString);
      if (data.students) this.saveKey(KEYS.STUDENTS, data.students);
      if (data.teachers) this.saveKey(KEYS.TEACHERS, data.teachers);
      if (data.evaluations) this.saveKey(KEYS.TEACHER_EVALUATIONS, data.evaluations);
      if (data.classGroups) this.saveKey(KEYS.CLASS_GROUPS, data.classGroups);
      if (data.sessions) this.saveKey(KEYS.SESSIONS, data.sessions);
      if (data.attendance) this.saveKey(KEYS.ATTENDANCE, data.attendance);
      if (data.transactions) this.saveKey(KEYS.TRANSACTIONS, data.transactions);
      if (data.invoices) this.saveKey(KEYS.INVOICES, data.invoices);
      if (data.questions) this.saveKey(KEYS.QUESTIONS, data.questions);
      if (data.quizzes) this.saveKey(KEYS.QUIZZES, data.quizzes);
      if (data.quizSubmissions) this.saveKey(KEYS.QUIZ_SUBMISSIONS, data.quizSubmissions);
      if (data.homework) this.saveKey(KEYS.HOMEWORK, data.homework);
      if (data.homeworkSubmissions) this.saveKey(KEYS.HOMEWORK_SUBMISSIONS, data.homeworkSubmissions);
      if (data.notifications) this.saveKey(KEYS.NOTIFICATIONS, data.notifications);
      if (data.grades) this.saveKey(KEYS.GRADES, data.grades);
      return true;
    } catch (e) {
      console.error('Restore failed', e);
      return false;
    }
  }

  async wipeAllData(): Promise<void> {
    const keysToReset = [
      { key: KEYS.STUDENTS, col: 'students' },
      { key: KEYS.TEACHERS, col: 'teachers' },
      { key: KEYS.TEACHER_EVALUATIONS, col: 'evaluations' },
      { key: KEYS.CLASS_GROUPS, col: 'class_groups' },
      { key: KEYS.SESSIONS, col: 'sessions' },
      { key: KEYS.ATTENDANCE, col: 'attendance' },
      { key: KEYS.TRANSACTIONS, col: 'transactions' },
      { key: KEYS.INVOICES, col: 'invoices' },
      { key: KEYS.QUESTIONS, col: 'questions' },
      { key: KEYS.QUIZZES, col: 'quizzes' },
      { key: KEYS.QUIZ_SUBMISSIONS, col: 'quiz_submissions' },
      { key: KEYS.HOMEWORK, col: 'homework' },
      { key: KEYS.HOMEWORK_SUBMISSIONS, col: 'homework_submissions' },
      { key: KEYS.NOTIFICATIONS, col: 'notifications' },
      { key: KEYS.GRADES, col: 'grades' }
    ];

    for (const item of keysToReset) {
      try {
        const localItems = this.inMemory[item.key] || [];
        for (const localItem of localItems) {
          if (localItem && localItem.id) {
            await deleteDoc(doc(collection(db, item.col), localItem.id));
          }
        }
      } catch (e) {
        console.warn(`Failed to delete Firestore documents for ${item.col}`, e);
      }
      this.inMemory[item.key] = [];
      localStorage.setItem(item.key, JSON.stringify([]));
    }
  }

  async resetToDefaultData(): Promise<void> {
    await this.wipeAllData();
    
    this.saveKey(KEYS.STUDENTS, DEFAULT_STUDENTS);
    this.saveKey(KEYS.TEACHERS, DEFAULT_TEACHERS);
    this.saveKey(KEYS.TEACHER_EVALUATIONS, DEFAULT_TEACHER_EVALUATIONS);
    this.saveKey(KEYS.CLASS_GROUPS, DEFAULT_CLASS_GROUPS);
    this.saveKey(KEYS.SESSIONS, DEFAULT_SESSIONS);
    this.saveKey(KEYS.ATTENDANCE, DEFAULT_ATTENDANCE);
    this.saveKey(KEYS.TRANSACTIONS, DEFAULT_TRANSACTIONS);
    this.saveKey(KEYS.INVOICES, DEFAULT_INVOICES);
    this.saveKey(KEYS.QUESTIONS, DEFAULT_QUESTIONS);
    this.saveKey(KEYS.QUIZZES, DEFAULT_QUIZZES);
    this.saveKey(KEYS.QUIZ_SUBMISSIONS, DEFAULT_QUIZ_SUBMISSIONS);
    this.saveKey(KEYS.HOMEWORK, DEFAULT_HOMEWORK);
    this.saveKey(KEYS.HOMEWORK_SUBMISSIONS, DEFAULT_HOMEWORK_SUBMISSIONS);
    this.saveKey(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    this.saveKey(KEYS.GRADES, DEFAULT_GRADES);

    // Seed Firestore
    await this.seedCollection('students', DEFAULT_STUDENTS);
    await this.seedCollection('teachers', DEFAULT_TEACHERS);
    await this.seedCollection('evaluations', DEFAULT_TEACHER_EVALUATIONS);
    await this.seedCollection('class_groups', DEFAULT_CLASS_GROUPS);
    await this.seedCollection('sessions', DEFAULT_SESSIONS);
    await this.seedCollection('attendance', DEFAULT_ATTENDANCE);
    await this.seedCollection('transactions', DEFAULT_TRANSACTIONS);
    await this.seedCollection('invoices', DEFAULT_INVOICES);
    await this.seedCollection('questions', DEFAULT_QUESTIONS);
    await this.seedCollection('quizzes', DEFAULT_QUIZZES);
    await this.seedCollection('quiz_submissions', DEFAULT_QUIZ_SUBMISSIONS);
    await this.seedCollection('homework', DEFAULT_HOMEWORK);
    await this.seedCollection('homework_submissions', DEFAULT_HOMEWORK_SUBMISSIONS);
    await this.seedCollection('notifications', DEFAULT_NOTIFICATIONS);
    await this.seedCollection('grades', DEFAULT_GRADES);
  }
}

export const dbStore = new RealtimeStorage();

// Specialized hooks or APIs for easier data access
export const api = {
  // Students
  getStudents: () => dbStore.getCollection<Student>(KEYS.STUDENTS, 'students'),
  saveStudent: (student: Student) => dbStore.saveItem(KEYS.STUDENTS, 'students', student.id, student),
  deleteStudent: (id: string) => dbStore.deleteItem(KEYS.STUDENTS, 'students', id),
  subscribeStudents: (cb: (data: Student[]) => void) => dbStore.subscribeCollection<Student>(KEYS.STUDENTS, 'students', cb),

  // Teachers
  getTeachers: () => dbStore.getCollection<Teacher>(KEYS.TEACHERS, 'teachers'),
  saveTeacher: (teacher: Teacher) => dbStore.saveItem(KEYS.TEACHERS, 'teachers', teacher.id, teacher),
  deleteTeacher: (id: string) => dbStore.deleteItem(KEYS.TEACHERS, 'teachers', id),
  subscribeTeachers: (cb: (data: Teacher[]) => void) => dbStore.subscribeCollection<Teacher>(KEYS.TEACHERS, 'teachers', cb),

  // Evaluations
  getEvaluations: () => dbStore.getCollection<TeacherEvaluation>(KEYS.TEACHER_EVALUATIONS, 'evaluations'),
  saveEvaluation: (ev: TeacherEvaluation) => dbStore.saveItem(KEYS.TEACHER_EVALUATIONS, 'evaluations', ev.id, ev),
  subscribeEvaluations: (cb: (data: TeacherEvaluation[]) => void) => dbStore.subscribeCollection<TeacherEvaluation>(KEYS.TEACHER_EVALUATIONS, 'evaluations', cb),

  // Class Groups
  getClassGroups: () => dbStore.getCollection<ClassGroup>(KEYS.CLASS_GROUPS, 'class_groups'),
  saveClassGroup: (group: ClassGroup) => dbStore.saveItem(KEYS.CLASS_GROUPS, 'class_groups', group.id, group),
  deleteClassGroup: (id: string) => dbStore.deleteItem(KEYS.CLASS_GROUPS, 'class_groups', id),
  subscribeClassGroups: (cb: (data: ClassGroup[]) => void) => dbStore.subscribeCollection<ClassGroup>(KEYS.CLASS_GROUPS, 'class_groups', cb),

  // Sessions
  getSessions: () => dbStore.getCollection<Session>(KEYS.SESSIONS, 'sessions'),
  saveSession: (session: Session) => dbStore.saveItem(KEYS.SESSIONS, 'sessions', session.id, session),
  deleteSession: (id: string) => dbStore.deleteItem(KEYS.SESSIONS, 'sessions', id),
  subscribeSessions: (cb: (data: Session[]) => void) => dbStore.subscribeCollection<Session>(KEYS.SESSIONS, 'sessions', cb),

  // Attendance
  getAttendance: () => dbStore.getCollection<AttendanceRecord>(KEYS.ATTENDANCE, 'attendance'),
  saveAttendance: (rec: AttendanceRecord) => dbStore.saveItem(KEYS.ATTENDANCE, 'attendance', rec.id, rec),
  deleteAttendance: (id: string) => dbStore.deleteItem(KEYS.ATTENDANCE, 'attendance', id),
  subscribeAttendance: (cb: (data: AttendanceRecord[]) => void) => dbStore.subscribeCollection<AttendanceRecord>(KEYS.ATTENDANCE, 'attendance', cb),

  // Settings
  getSettings: () => dbStore.getCollection<AppSettings>(KEYS.SETTINGS, 'settings'),
  saveSettings: (settings: AppSettings) => dbStore.saveItem(KEYS.SETTINGS, 'settings', settings.id, settings),
  subscribeSettings: (cb: (data: AppSettings[]) => void) => dbStore.subscribeCollection<AppSettings>(KEYS.SETTINGS, 'settings', cb),

  // Transactions
  getTransactions: () => dbStore.getCollection<Transaction>(KEYS.TRANSACTIONS, 'transactions'),
  saveTransaction: (trans: Transaction) => dbStore.saveItem(KEYS.TRANSACTIONS, 'transactions', trans.id, trans),
  deleteTransaction: (id: string) => dbStore.deleteItem(KEYS.TRANSACTIONS, 'transactions', id),
  subscribeTransactions: (cb: (data: Transaction[]) => void) => dbStore.subscribeCollection<Transaction>(KEYS.TRANSACTIONS, 'transactions', cb),

  // Invoices
  getInvoices: () => dbStore.getCollection<Invoice>(KEYS.INVOICES, 'invoices'),
  saveInvoice: (invoice: Invoice) => dbStore.saveItem(KEYS.INVOICES, 'invoices', invoice.id, invoice),
  deleteInvoice: (id: string) => dbStore.deleteItem(KEYS.INVOICES, 'invoices', id),
  subscribeInvoices: (cb: (data: Invoice[]) => void) => dbStore.subscribeCollection<Invoice>(KEYS.INVOICES, 'invoices', cb),

  // Questions
  getQuestions: () => dbStore.getCollection<Question>(KEYS.QUESTIONS, 'questions'),
  saveQuestion: (q: Question) => dbStore.saveItem(KEYS.QUESTIONS, 'questions', q.id, q),
  deleteQuestion: (id: string) => dbStore.deleteItem(KEYS.QUESTIONS, 'questions', id),
  subscribeQuestions: (cb: (data: Question[]) => void) => dbStore.subscribeCollection<Question>(KEYS.QUESTIONS, 'questions', cb),

  // Quizzes
  getQuizzes: () => dbStore.getCollection<Quiz>(KEYS.QUIZZES, 'quizzes'),
  saveQuiz: (quiz: Quiz) => dbStore.saveItem(KEYS.QUIZZES, 'quizzes', quiz.id, quiz),
  deleteQuiz: (id: string) => dbStore.deleteItem(KEYS.QUIZZES, 'quizzes', id),
  subscribeQuizzes: (cb: (data: Quiz[]) => void) => dbStore.subscribeCollection<Quiz>(KEYS.QUIZZES, 'quizzes', cb),

  // Quiz Submissions
  getQuizSubmissions: () => dbStore.getCollection<QuizSubmission>(KEYS.QUIZ_SUBMISSIONS, 'quiz_submissions'),
  saveQuizSubmission: (sub: QuizSubmission) => dbStore.saveItem(KEYS.QUIZ_SUBMISSIONS, 'quiz_submissions', sub.id, sub),
  subscribeQuizSubmissions: (cb: (data: QuizSubmission[]) => void) => dbStore.subscribeCollection<QuizSubmission>(KEYS.QUIZ_SUBMISSIONS, 'quiz_submissions', cb),

  // Homework
  getHomework: () => dbStore.getCollection<Homework>(KEYS.HOMEWORK, 'homework'),
  saveHomework: (hw: Homework) => dbStore.saveItem(KEYS.HOMEWORK, 'homework', hw.id, hw),
  deleteHomework: (id: string) => dbStore.deleteItem(KEYS.HOMEWORK, 'homework', id),
  subscribeHomework: (cb: (data: Homework[]) => void) => dbStore.subscribeCollection<Homework>(KEYS.HOMEWORK, 'homework', cb),

  // Homework Submissions
  getHomeworkSubmissions: () => dbStore.getCollection<HomeworkSubmission>(KEYS.HOMEWORK_SUBMISSIONS, 'homework_submissions'),
  saveHomeworkSubmission: (sub: HomeworkSubmission) => dbStore.saveItem(KEYS.HOMEWORK_SUBMISSIONS, 'homework_submissions', sub.id, sub),
  subscribeHomeworkSubmissions: (cb: (data: HomeworkSubmission[]) => void) => dbStore.subscribeCollection<HomeworkSubmission>(KEYS.HOMEWORK_SUBMISSIONS, 'homework_submissions', cb),

  // Notifications
  getNotifications: () => dbStore.getCollection<Notification>(KEYS.NOTIFICATIONS, 'notifications'),
  saveNotification: (note: Notification) => dbStore.saveItem(KEYS.NOTIFICATIONS, 'notifications', note.id, note),
  deleteNotification: (id: string) => dbStore.deleteItem(KEYS.NOTIFICATIONS, 'notifications', id),
  subscribeNotifications: (cb: (data: Notification[]) => void) => dbStore.subscribeCollection<Notification>(KEYS.NOTIFICATIONS, 'notifications', cb),

  // Grades
  getGrades: () => dbStore.getCollection<Grade>(KEYS.GRADES, 'grades'),
  saveGrade: (grade: Grade) => dbStore.saveItem(KEYS.GRADES, 'grades', grade.id, grade),
  deleteGrade: (id: string) => dbStore.deleteItem(KEYS.GRADES, 'grades', id),
  subscribeGrades: (cb: (data: Grade[]) => void) => dbStore.subscribeCollection<Grade>(KEYS.GRADES, 'grades', cb),

  // Backup & Restore
  exportBackup: () => dbStore.backupData(),
  importBackup: (backup: string) => dbStore.restoreBackup(backup),
  wipeAllData: () => dbStore.wipeAllData(),
  resetToDefaultData: () => dbStore.resetToDefaultData()
};
