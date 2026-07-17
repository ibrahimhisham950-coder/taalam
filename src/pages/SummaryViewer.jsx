import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Download, BookOpen, PenTool, Calendar, FileX } from "lucide-react";

/* ============================================================
   منصة "تعلّم" — عارض الملخصات (مستندات / PDF)
   نفس هوية المنصة: كحلي أكاديمي + ذهبي دافئ
   ============================================================ */

const palette = {
  navyDeep: "#151E3D",
  navy: "#1D2A52",
  goldSoft: "#E7C877",
  ink: "#1A2036",
  inkSoft: "#5B6784",
  fieldBg: "#F1F4FA",
};

/* ------------------------------------------------------------
   دوال فارغة لعمليات الـ API — جاهزة للربط المباشر بالباك إند
   ------------------------------------------------------------ */

// جلب مستند الملخص (رابط الملف / عدد الصفحات) — يُستدعى عند تحميل الصفحة
async function fetchSummaryDocument(summaryId) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch(`/api/summaries/${summaryId}`);
  // return await res.json(); // متوقع: { fileUrl: "...", totalPages: 5 }
  return null;
}

// تحميل نسخة من الملف
function handleDownload(summary) {
  // TODO: استبدال هذا بطلب API فعلي أو تحميل مباشر، مثال:
  // window.open(summary?.fileUrl, "_blank");
  console.log("handleDownload called for summary:", summary);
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
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function SummaryViewer({ summary, onBack }) {
  const [isLoading, setIsLoading] = useState(true);
  const [docData, setDocData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // جلب مستند الملخص عند تحميل الصفحة — نقطة الربط الفعلية مع الباك إند
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setCurrentPage(1);

    (async () => {
      const data = await fetchSummaryDocument(summary?.id);
      if (!isMounted) return;
      setDocData(data);
      // محاكاة زمن استجابة الشبكة لعرض حالة التحميل (Skeleton) بشكل واقعي
      // TODO: إزالة هذا التأخير الوهمي عند الربط بالـ API الحقيقي
      setTimeout(() => setIsLoading(false), 900);
    })();

    return () => {
      isMounted = false;
    };
  }, [summary?.id]);

  const totalPages = docData?.totalPages || 1;
  const hasFile = Boolean(docData?.fileUrl);

  const goToPreviousPage = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goToNextPage = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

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

          {/* عنوان الملخص - وسط */}
          <h1
            className="flex-1 text-center text-sm sm:text-base font-extrabold truncate px-2"
            style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
          >
            {summary?.title ?? ""}
          </h1>

          {/* شعار المنصة - يسار */}
          <div
            className="flex items-center justify-center h-10 w-10 rounded-xl shrink-0"
            style={{ background: palette.navy, color: palette.goldSoft }}
          >
            <BookOpen size={19} strokeWidth={1.8} />
          </div>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white rounded-3xl shadow-xl p-6 sm:p-8"
        >
          {/* منطقة عرض المستند */}
          <div className="relative w-full" style={{ aspectRatio: "3 / 4" }}>
            {isLoading ? (
              <div className="absolute inset-0 rounded-2xl bg-gray-200 animate-pulse" />
            ) : (
              <div className="absolute inset-0 rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center">
                {hasFile ? (
                  <iframe
                    src={`${docData.fileUrl}#page=${currentPage}`}
                    title={summary?.title ?? "مستند"}
                    className="w-full h-full border-0"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-center px-6">
                    <div
                      className="flex items-center justify-center h-14 w-14 rounded-2xl"
                      style={{ background: palette.fieldBg, color: palette.navy }}
                    >
                      <FileX size={24} strokeWidth={1.6} />
                    </div>
                    <p className="font-bold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
                      لا يوجد ملف متاح لهذا الملخص حالياً
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* سهم الصفحة السابقة - يمين */}
            <motion.button
              onClick={goToPreviousPage}
              disabled={isLoading || !hasFile || currentPage === 1}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center h-11 w-11 rounded-full bg-white shadow-md transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ color: palette.navy }}
              title="الصفحة السابقة"
            >
              <ChevronRight size={20} strokeWidth={2} />
            </motion.button>

            {/* سهم الصفحة التالية - يسار */}
            <motion.button
              onClick={goToNextPage}
              disabled={isLoading || !hasFile || currentPage === totalPages}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center h-11 w-11 rounded-full bg-white shadow-md transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ color: palette.navy }}
              title="الصفحة التالية"
            >
              <ChevronLeft size={20} strokeWidth={2} />
            </motion.button>

            {/* زر التحميل */}
            <motion.button
              onClick={() => handleDownload(summary)}
              disabled={isLoading || !hasFile}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2.5 rounded-full shadow-lg font-bold text-sm transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: palette.navy, color: palette.goldSoft, fontFamily: "Cairo, sans-serif" }}
              title="تحميل الملف"
            >
              <Download size={16} strokeWidth={2} />
              تحميل
            </motion.button>
          </div>

          {/* رقم الصفحة */}
          {!isLoading && hasFile && (
            <p
              className="text-center text-xs font-semibold mt-4"
              style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}
            >
              صفحة {currentPage} من {totalPages}
            </p>
          )}
        </motion.div>
      </main>
    </div>
  );
}