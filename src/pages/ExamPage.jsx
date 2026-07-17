import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Clock, BookOpen, PenTool, Calendar, Check, Loader2, Inbox } from "lucide-react";

/* ============================================================
   منصة "تعلّم" — مشغّل الامتحان (عرض امتحان)
   نفس هوية المنصة: كحلي أكاديمي + ذهبي دافئ
   نسخة نظيفة بالكامل من أي بيانات وهمية — جاهزة للربط بالـ API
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
  danger: "#BF4B4B",
};

/* ------------------------------------------------------------
   دوال فارغة لعمليات الـ API — جاهزة للربط المباشر بالباك إند
   ------------------------------------------------------------ */

// جلب أسئلة الامتحان ومدة العد التنازلي
async function fetchExamQuestions(examId) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch(`/api/exams/${examId}/questions`);
  // return await res.json();
  // متوقع: { questions: [{ id, text, imageUrl, options }, ...], durationSeconds: 1800 }
  // ملاحظة: imageUrl حقل اختياري — قد يحتوي السؤال على نص فقط، صورة فقط، أو كليهما معاً
  return {
    questions: [],
    durationSeconds: 0,
  };
}

// إرسال إجابات الطالب عند إنهاء الامتحان
async function submitExam(examId, answers) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // await fetch(`/api/exams/${examId}/submit`, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify({ answers }),
  // });
  console.log("submitExam called with:", examId, answers);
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

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/* ------------------------------------------------------------
   حالة تحميل / فراغ أنيقة داخل البطاقة الرئيسية
   ------------------------------------------------------------ */
function ExamStatusState({ loading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center text-center py-16 px-6"
    >
      <div
        className="flex items-center justify-center h-14 w-14 rounded-2xl mb-4"
        style={{ background: palette.fieldBg, color: palette.navy }}
      >
        {loading ? (
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
            <Loader2 size={24} strokeWidth={1.8} />
          </motion.div>
        ) : (
          <Inbox size={24} strokeWidth={1.6} />
        )}
      </div>
      <p className="font-bold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
        {loading ? "جاري تحميل بيانات الامتحان..." : "لا توجد أسئلة متاحة لهذا الامتحان حالياً"}
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function ExamPlayer({ exam, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);

  // جلب أسئلة الامتحان ومدة العد التنازلي عند تحميل الصفحة — نقطة الربط الفعلية مع الباك إند
  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await fetchExamQuestions(exam?.id);
      setQuestions(data.questions);
      setSecondsLeft(data.durationSeconds);
      setLoading(false);
    })();
  }, [exam?.id]);

  // العد التنازلي للوقت المتبقي — يعمل فقط عند وجود وقت فعلي قادم من الـ API
  useEffect(() => {
    if (loading || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [loading, secondsLeft > 0]);

  const total = questions.length;
  const hasQuestions = total > 0;
  const currentQuestion = hasQuestions ? questions[currentIndex] : null;
  const isLastQuestion = currentIndex === total - 1;
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;

  const selectOption = (optionIndex) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const goPrevious = () => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    setCurrentIndex((i) => Math.min(total - 1, i + 1));
  };

  const handleFinishExam = () => {
    submitExam(exam?.id, answers);
    onBack();
  };

  return (
    <div dir="rtl" className="min-h-screen w-full relative overflow-hidden bg-linear-to-br from-blue-400 to-blue-600">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&family=Tajawal:wght@400;500;700&display=swap');
      `}</style>

      {/* عناصر تعليمية طافية في الخلفية */}
      <FloatingShape Icon={BookOpen} top="14%" left="6%" size={64} duration={10} delay={0} />
      <FloatingShape Icon={PenTool} top="22%" right="10%" size={46} duration={8} delay={1} rotate={-15} />
      <FloatingShape Icon={Calendar} top="70%" left="10%" size={50} duration={11} delay={0.5} />

      {/* الشريط العلوي */}
      <header className="sticky top-0 z-20 bg-white shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3 px-4 sm:px-8 py-3">
          {/* زر رجوع - يمين */}
          <motion.button
            onClick={onBack}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-sm shrink-0 transition-colors"
            style={{ background: palette.fieldBg, color: palette.navy, fontFamily: "Cairo, sans-serif" }}
          >
            رجوع
            <ArrowRight size={16} strokeWidth={2} />
          </motion.button>

          {/* عنوان الامتحان - وسط */}
          <h1
            className="flex-1 text-center text-sm sm:text-base font-extrabold truncate px-2"
            style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
          >
            {exam?.title || "الامتحان"}
          </h1>

          {/* المؤقت - يسار */}
          <div
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm shrink-0"
            style={{
              background: secondsLeft > 0 && secondsLeft <= 60 ? palette.danger : palette.navy,
              color: palette.goldSoft,
              fontFamily: "Cairo, sans-serif",
            }}
          >
            <Clock size={16} strokeWidth={2} />
            {formatTime(secondsLeft)}
          </div>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={hasQuestions ? currentQuestion.id : "status"}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-3xl shadow-xl p-6 sm:p-8"
          >
            {!hasQuestions ? (
              <ExamStatusState loading={loading} />
            ) : (
              <>
                {/* رأس البطاقة: رقم السؤال */}
                <div className="flex items-center justify-between mb-6">
                  <span
                    className="text-sm font-bold px-3 py-1.5 rounded-full"
                    style={{ background: palette.fieldBg, color: palette.navy, fontFamily: "Cairo, sans-serif" }}
                  >
                    السؤال {currentIndex + 1} من {total}
                  </span>
                </div>

                {/* صورة السؤال (إن وُجدت) */}
                {currentQuestion.imageUrl && (
                  <img
                    src={currentQuestion.imageUrl}
                    alt={`سؤال ${currentIndex + 1}`}
                    className="w-full max-h-72 object-contain rounded-xl mb-6 mx-auto"
                  />
                )}

                {/* نص السؤال (إن وُجد) */}
                {currentQuestion.text && (
                  <div
                    className="rounded-2xl p-5 mb-6"
                    style={{ background: palette.fieldBg }}
                  >
                    <p
                      className="text-base font-semibold text-right leading-relaxed"
                      style={{ color: palette.ink, fontFamily: "Tajawal, sans-serif" }}
                    >
                      {currentQuestion.text}
                    </p>
                  </div>
                )}

                {/* الخيارات */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                  {currentQuestion.options.map((option, i) => {
                    const isSelected = selectedOption === i;
                    return (
                      <motion.button
                        key={i}
                        onClick={() => selectOption(i)}
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center justify-between gap-2 rounded-2xl px-4 py-3.5 text-sm font-semibold text-right transition-all"
                        style={{
                          background: isSelected ? "#EAF1FC" : "#fff",
                          border: `2px solid ${isSelected ? palette.navy : "#EDF0F8"}`,
                          color: isSelected ? palette.navy : palette.ink,
                          fontFamily: "Tajawal, sans-serif",
                        }}
                      >
                        <span className="flex-1">{option}</span>
                        {isSelected && (
                          <span
                            className="flex items-center justify-center h-5 w-5 rounded-full shrink-0"
                            style={{ background: palette.navy, color: palette.goldSoft }}
                          >
                            <Check size={12} strokeWidth={2.5} />
                          </span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* أزرار التنقل */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={goPrevious}
                    disabled={currentIndex === 0}
                    className="flex-1 py-3 rounded-full font-bold text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: palette.fieldBg, color: palette.navy, fontFamily: "Cairo, sans-serif" }}
                  >
                    السابق
                  </button>

                  {isLastQuestion ? (
                    <motion.button
                      onClick={handleFinishExam}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex-1 py-3 rounded-full font-bold text-sm shadow-md transition-colors"
                      style={{ background: palette.success, color: "#fff", fontFamily: "Cairo, sans-serif" }}
                    >
                      إنهاء الامتحان
                    </motion.button>
                  ) : (
                    <motion.button
                      onClick={goNext}
                      whileHover={{ scale: 1.02, backgroundColor: palette.navyDeep }}
                      whileTap={{ scale: 0.97 }}
                      className="flex-1 py-3 rounded-full font-bold text-sm shadow-md transition-colors"
                      style={{ background: palette.navy, color: palette.goldSoft, fontFamily: "Cairo, sans-serif" }}
                    >
                      التالي
                    </motion.button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}