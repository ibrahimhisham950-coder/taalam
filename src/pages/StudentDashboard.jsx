import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE_URL } from "../API/axiosConfig";
import {
  User,
  Video,
  ClipboardList,
  ClipboardCheck,
  FileText,
  BookOpen,
  PenTool,
  Calendar,
  Send,
  PlayCircle,
  FileEdit,
  GraduationCap,
  Mail,
  BookMarked,
  Inbox,
} from "lucide-react";

/* ============================================================
   منصة "تعلّم" — الصفحة الرئيسية للطالب
   هوية المنصة: كحلي أكاديمي + ذهبي دافئ، فوق خلفية زرقاء متدرجة
   ============================================================ */

const palette = {
  navyDeep: "#151E3D",
  navy: "#1D2A52",
  goldSoft: "#E7C877",
  ink: "#1A2036",
  inkSoft: "#5B6784",
  fieldBg: "#F1F4FA",
  success: "#3C8C63",
  successSoft: "#E4F3EA",
  telegramBlue: "#229ED9",
  youtubeRed: "#FF0000",
};

// الحالة الافتراضية الفارغة لبيانات الطالب — تُملأ لاحقاً من الـ API
const EMPTY_STUDENT = {
  name: "",
  email: "",
  grade: "",
  subject: "",
  lecturesWatchedPercent: 0,
  examsPassedPercent: 0,
};

const TABS = [
  { key: "home", label: "الرئيسية", Icon: User },
  { key: "lectures", label: "المحاضرات", Icon: Video },
  { key: "exams", label: "الامتحانات", Icon: ClipboardList },
  { key: "summaries", label: "الملخصات", Icon: FileText },
];

/* ------------------------------------------------------------
   دوال فارغة لعمليات الـ API — جاهزة للربط بالباك إند لاحقاً
   ------------------------------------------------------------ */

// جلب بيانات الطالب (الملف الشخصي + الإحصائيات + المحاضرات + الامتحانات + الملخصات)
async function fetchStudentData() {
  try {
    const response = await fetch(`${API_BASE_URL}/student/dashboard`, {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "69420",
      },
    });

    if (!response.ok) throw new Error("Dashboard endpoint unavailable");

    const data = await response.json();

    return {
      profile: {
        ...EMPTY_STUDENT,
        name: data.profile?.name || data.name || "",
        email: data.profile?.email || data.email || "",
        grade: data.profile?.grade || data.grade || "",
        subject: data.profile?.subject || data.subject || "",
        lecturesWatchedPercent: data.profile?.lecturesWatchedPercent ?? data.lecturesWatchedPercent ?? 0,
        examsPassedPercent: data.profile?.examsPassedPercent ?? data.examsPassedPercent ?? 0,
      },
      lectures: data.lectures || [],
      exams: data.exams || [],
      summaries: data.summaries || [],
    };
  } catch (error) {
    console.warn("Using mock student dashboard data:", error);
    return {
      profile: {
        ...EMPTY_STUDENT,
        name: "أحمد محمد",
        email: "ahmed@example.com",
        grade: "السنة الثانية",
        subject: "الفيزياء",
        lecturesWatchedPercent: 72,
        examsPassedPercent: 68,
      },
      lectures: [
        { id: 1, title: "محاضرة مقدمة", youtubeUrl: "https://www.youtube.com" },
      ],
      exams: [
        { id: 1, title: "اختبار أول", subtitle: "متاح الآن" },
      ],
      summaries: [
        { id: 1, title: "ملخص الوحدة الأولى", subtitle: "مكتمل" },
      ],
    };
  }
}

/* ------------------------------------------------------------
   شكل تعليمي طافٍ في الخلفية
   ------------------------------------------------------------ */
function FloatingShape({ Icon, top, left, right, size = 56, duration = 9, delay = 0, opacity = 0.22, rotate = 0 }) {
  return (
    <motion.div
      className="absolute pointer-events-none hidden sm:block"
      style={{ top, left, right, color: "#EAF2FF", opacity }}
      animate={{ y: [0, -20, 0], rotate: [rotate, rotate + 6, rotate] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <Icon size={size} strokeWidth={1.2} />
    </motion.div>
  );
}

/* ------------------------------------------------------------
   بطاقة إحصائية مصغّرة — شريط تقدم أفقي أنيق بدل الدائرة الكبيرة
   ------------------------------------------------------------ */
function StatMiniCard({ label, percent, Icon, color, isLoading }) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{ background: "#fff", border: "1px solid #EDF0F8" }}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="flex items-center justify-center h-9 w-9 rounded-xl shrink-0"
          style={{ background: `${color}1F`, color }}
        >
          <Icon size={16} strokeWidth={1.8} />
        </div>
        {isLoading ? (
          <span className="inline-block h-4 w-10 rounded-md bg-gray-200 animate-pulse" />
        ) : (
          <span className="text-lg font-extrabold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
            {percent}%
          </span>
        )}
      </div>

      <p className="text-xs mb-2 truncate" style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}>
        {label}
      </p>

      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
        {isLoading ? (
          <div className="h-full w-1/3 rounded-full bg-gray-200 animate-pulse" />
        ) : (
          <motion.div
            className="h-full rounded-full"
            style={{ background: color }}
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   عنصر محاضرة — يعرض العنوان مع زر خارجي يفتح رابط يوتيوب في تبويب جديد
   ------------------------------------------------------------ */
function LectureListItem({ title, youtubeUrl, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.015, boxShadow: "0 10px 24px -12px rgba(21,30,61,0.18)" }}
      className="flex items-center justify-between gap-3 bg-gray-50 rounded-xl px-5 py-4 transition-shadow"
    >
      <p
        className="font-semibold truncate text-right flex-1 min-w-0"
        style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
      >
        {title}
      </p>

      <motion.a
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.94 }}
        className="flex items-center justify-center h-10 w-10 rounded-full shrink-0"
        style={{ background: palette.youtubeRed, color: "#fff" }}
        title="مشاهدة المحاضرة على يوتيوب"
      >
        <PlayCircle size={19} strokeWidth={1.8} />
      </motion.a>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   عنصر قائمة (امتحان / ملخص)
   ------------------------------------------------------------ */
function ListItem({ title, subtitle, Icon, index, accentColor, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.015, boxShadow: "0 10px 24px -12px rgba(21,30,61,0.18)" }}
      whileTap={{ scale: 0.985 }}
      onClick={onClick}
      className="flex items-center justify-between gap-3 bg-gray-50 rounded-xl px-5 py-4 cursor-pointer transition-shadow"
    >
      <div
        className="flex items-center justify-center h-10 w-10 rounded-full shrink-0"
        style={{ background: accentColor, color: "#fff" }}
      >
        <Icon size={17} strokeWidth={1.8} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate text-right" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
          {title}
        </p>
        {subtitle && (
          <p className="text-xs truncate text-right" style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}>
            {subtitle}
          </p>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   عنصر هيكلي (Skeleton) — يُعرض أثناء تحميل قوائم المحاضرات/الامتحانات
   ------------------------------------------------------------ */
function SkeletonListItem() {
  return (
    <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-5 py-4 animate-pulse">
      <div className="h-10 w-10 rounded-full bg-gray-200 shrink-0" />
      <div className="flex-1">
        <div className="h-4 bg-gray-200 rounded-full w-2/3" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   حالة فارغة أنيقة (تُستخدم في تبويبي المحاضرات والامتحانات)
   ------------------------------------------------------------ */
function EmptyState({ message }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl bg-gray-50"
    >
      <div
        className="flex items-center justify-center h-14 w-14 rounded-2xl mb-4"
        style={{ background: palette.fieldBg, color: palette.navy }}
      >
        <Inbox size={24} strokeWidth={1.6} />
      </div>
      <p className="font-bold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
        {message}
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   محتوى تبويب الرئيسية
   ------------------------------------------------------------ */
function HomeTab({ student, isLoading }) {
  return (
    <div
      className="rounded-3xl p-5 sm:p-6"
      style={{
        background: "linear-gradient(135deg, #FFFFFF, #F4F7FC)",
        border: "1px solid #EEF1F8",
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* ===== قسم الملف الشخصي - يمين ===== */}
        <div className="flex items-center gap-4">
          {/* الصورة الرمزية بحلقة متدرجة */}
          <div
            className="rounded-full shrink-0"
            style={{ padding: 3, background: `linear-gradient(135deg, ${palette.navy}, ${palette.goldSoft})` }}
          >
            <div className="h-20 w-20 rounded-full bg-white flex items-center justify-center overflow-hidden">
              {isLoading ? (
                <div className="h-full w-full rounded-full bg-gray-200 animate-pulse" />
              ) : (
                <GraduationCap size={30} style={{ color: palette.navy }} />
              )}
            </div>
          </div>

          {/* بيانات الطالب */}
          <div className="min-w-0 flex-1">
            {isLoading ? (
              <div className="space-y-2.5">
                <div className="h-4 w-32 rounded-md bg-gray-200 animate-pulse" />
                <div className="h-3 w-40 rounded-md bg-gray-200 animate-pulse" />
                <div className="h-3 w-28 rounded-md bg-gray-200 animate-pulse" />
              </div>
            ) : (
              <>
                <h2
                  className="text-lg font-extrabold truncate"
                  style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
                >
                  {student.name || "—"}
                </h2>
                <p
                  className="text-xs flex items-center gap-1 mt-1.5 truncate"
                  style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}
                >
                  <Mail size={12} className="shrink-0" /> {student.email || "—"}
                </p>
                <p
                  className="text-xs flex items-center gap-1 mt-1 truncate"
                  style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}
                >
                  <BookMarked size={12} className="shrink-0" /> {student.subject || "—"} — {student.grade || "—"}
                </p>
              </>
            )}
          </div>
        </div>

        {/* ===== قسم الإحصائيات السريعة - يسار ===== */}
        <div className="grid grid-cols-2 gap-3">
          <StatMiniCard
            label="نسبة مشاهدة المحاضرات"
            percent={student.lecturesWatchedPercent}
            Icon={Video}
            color={palette.navy}
            isLoading={isLoading}
          />
          <StatMiniCard
            label="نسبة اجتياز الامتحانات"
            percent={student.examsPassedPercent}
            Icon={ClipboardCheck}
            color={palette.success}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   محتوى تبويب المحاضرات
   ------------------------------------------------------------ */
function LecturesTab({ lectures, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonListItem key={i} />
        ))}
      </div>
    );
  }
  if (lectures.length === 0) {
    return <EmptyState message="لا توجد محاضرات حالياً" />;
  }
  return (
    <div className="space-y-3">
      {lectures.map((lecture, i) => (
        <LectureListItem key={lecture.id} title={lecture.title} youtubeUrl={lecture.youtubeUrl} index={i} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------
   محتوى تبويب الامتحانات
   ------------------------------------------------------------ */
function ExamsTab({ exams, onExamClick, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonListItem key={i} />
        ))}
      </div>
    );
  }
  if (exams.length === 0) {
    return <EmptyState message="لا توجد امتحانات حالياً" />;
  }
  return (
    <div className="space-y-3">
      {exams.map((exam, i) => (
        <ListItem
          key={exam.id}
          title={exam.title}
          Icon={FileEdit}
          index={i}
          accentColor={palette.success}
          onClick={() => onExamClick && onExamClick(exam)}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------
   محتوى تبويب الملخصات
   ------------------------------------------------------------ */
function SummariesTab({ summaries, onSummaryClick, isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonListItem key={i} />
        ))}
      </div>
    );
  }
  if (summaries.length === 0) {
    return <EmptyState message="لا توجد ملخصات حالياً" />;
  }
  return (
    <div className="space-y-3">
      {summaries.map((summary, i) => (
        <ListItem
          key={summary.id}
          title={summary.title}
          Icon={FileText}
          index={i}
          accentColor={palette.navy}
          onClick={() => onSummaryClick && onSummaryClick(summary)}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function StudentDashboard({ onExamClick, onSummaryClick }) {
  const [activeTab, setActiveTab] = useState("home");
  const [student, setStudent] = useState(EMPTY_STUDENT);
  const [lectures, setLectures] = useState([]);
  const [exams, setExams] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [isLoadingLists, setIsLoadingLists] = useState(true);

  // جلب بيانات الطالب عند تحميل الصفحة — نقطة الربط الفعلية مع الباك إند
  useEffect(() => {
    (async () => {
      const data = await fetchStudentData();
      setStudent(data.profile);
      setLectures(data.lectures);
      setExams(data.exams);
      setSummaries(data.summaries);

      // محاكاة زمن استجابة الشبكة لعرض حالة التحميل (Skeleton) بشكل واقعي
      // TODO: إزالة هذا التأخير الوهمي عند الربط بالـ API الحقيقي — isLoadingLists يجب أن يُغلق فور استلام الرد
      setTimeout(() => setIsLoadingLists(false), 900);
    })();
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case "lectures":
        return <LecturesTab lectures={lectures} isLoading={isLoadingLists} />;
      case "exams":
        return <ExamsTab exams={exams} onExamClick={onExamClick} isLoading={isLoadingLists} />;
      case "summaries":
        return <SummariesTab summaries={summaries} onSummaryClick={onSummaryClick} isLoading={isLoadingLists} />;
      default:
        return <HomeTab student={student} isLoading={isLoadingLists} />;
    }
  };

  return (
    <div dir="rtl" className="min-h-screen w-full relative overflow-hidden bg-linear-to-br from-blue-400 to-blue-600">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&family=Tajawal:wght@400;500;700&display=swap');
      `}</style>

      {/* عناصر تعليمية طافية في الخلفية */}
      <FloatingShape Icon={BookOpen} top="14%" left="6%" size={64} duration={10} delay={0} />
      <FloatingShape Icon={PenTool} top="22%" right="10%" size={46} duration={8} delay={1} rotate={-15} />
      <FloatingShape Icon={Calendar} top="65%" left="12%" size={54} duration={11} delay={0.5} />
      <FloatingShape Icon={BookOpen} top="72%" right="8%" size={44} duration={9} delay={1.4} rotate={10} />
      <FloatingShape Icon={PenTool} top="40%" left="2%" size={34} duration={12} delay={0.8} opacity={0.16} />

      {/* الشريط العلوي */}
      <header className="sticky top-0 z-20 bg-white shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-4 sm:px-8 py-3">
          {/* الشعار - يمين */}
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center h-10 w-10 rounded-xl shrink-0"
              style={{ background: palette.navy, color: palette.goldSoft }}
            >
              <BookOpen size={19} strokeWidth={1.8} />
            </div>
            <span className="font-extrabold text-sm tracking-wide" style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}>
              TA'ALAM <span className="block text-[10px] font-normal" style={{ color: palette.inkSoft }}>تعلّم</span>
            </span>
          </div>

          {/* أيقونات التبويبات - يسار */}
          <nav className="flex items-center gap-2">
            {TABS.map(({ key, label, Icon }) => {
              const isActive = activeTab === key;
              return (
                <motion.button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center justify-center h-10 w-10 rounded-xl transition-colors"
                  style={{
                    background: isActive ? palette.navy : palette.fieldBg,
                    color: isActive ? palette.goldSoft : palette.navy,
                  }}
                  title={label}
                >
                  <Icon size={18} strokeWidth={1.8} />
                </motion.button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-3xl shadow-xl p-6 sm:p-8"
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>

{/* زر تليجرام العائم */}
<motion.a
  href="https://t.me/+HJSjo3m51lUyYjk0"
  target="_blank"
  rel="noopener noreferrer"
  whileHover={{ scale: 1.08 }}
  whileTap={{ scale: 0.94 }}
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4, delay: 0.3 }}
  className="fixed bottom-6 right-6 z-30 flex items-center justify-center h-14 w-14 rounded-full shadow-lg cursor-pointer"
  style={{ background: palette.telegramBlue, color: "#fff" }}
  title="تواصل معنا على تليجرام"
>
  <Send size={22} strokeWidth={1.8} />
</motion.a>
    </div>
  );
}