import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { API_BASE_URL } from "../API/axiosConfig";
import {
  Home,
  UserCircle2,
  BookOpen,
  PenTool,
  Calendar,
  GraduationCap,
  User,
  Mail,
  Phone,
  BookMarked,
  MapPin,
  Lock,
  Hash,
  Users,
  LogOut,
  CheckCircle2,
  XCircle,
  Send,
  Wallet,
} from "lucide-react";

/* ============================================================
   منصة "تعلّم" — تفاصيل اشتراك المعلم (مربوطة بـ الباك إند و سوبابيز)
   ============================================================ */

const palette = {
  navyDeep: "#151E3D",
  navy: "#1D2A52",
  navyLight: "#2B3B6B",
  gold: "#C79A3E",
  goldSoft: "#E7C877",
  paperFrom: "#EEF2FA",
  paperTo: "#C6D3EC",
  sidebarBg: "#EAF1FC",
  ink: "#1A2036",
  inkSoft: "#5B6784",
  success: "#3C8C63",
  successSoft: "#E4F3EA",
  danger: "#BF4B4B",
  dangerSoft: "#FBEBEB",
  sendYellow: "#F5B754",
  iconOnDark: "#F5F7FC",
};

const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const EMPTY_TEACHER_PROFILE = {
  name: "", email: "", phone: "", subject: "", address: "",
  teacherId: "", assistantId: "", password: "",
};

const EMPTY_SUBSCRIPTION = {
  price: "", startDate: "", endDate: "",
};

/* ------------------------------------------------------------
   إعدادات الاتصال بالـ API
   ------------------------------------------------------------ */
const TEST_TEACHER_ID = "22222222-2222-2222-2222-222222222222";

// دالة مساعدة لإرسال التعديلات للباك إند
async function updateBackend(payload) {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/teachers/${TEST_TEACHER_ID}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "69420",
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.error("فشل في حفظ البيانات");
    }
  } catch (error) {
    console.error("خطأ في الاتصال بالسيرفر:", error);
  }
}

// 1. جلب بيانات المعلم عند تحميل الصفحة
async function fetchTeacherSubscriptionData() {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/teachers/${TEST_TEACHER_ID}`, {
      headers: {
        "ngrok-skip-browser-warning": "69420",
      },
    });
    if (!res.ok) throw new Error("لم يتم العثور على المعلم");
    
    const data = await res.json();
    return {
      profile: {
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        subject: data.subject || "الفيزياء", 
        address: data.address || "",
        teacherId: data.id || "",
        assistantId: "A-1001", // يمكن جلبها من الباك إند لاحقاً
        password: "••••••••",
      },
      subscription: {
        price: data.price ? String(data.price) : "",
        startDate: data.subscription_start || "",
        endDate: data.subscription_end || "",
      },
      isPaid: data.is_active || false,
      notes: data.notes || "",
      monthsStatus: Array(12).fill("none"), // سيتم ربطها بجدول الدفع لاحقاً
    };
  } catch (error) {
    console.error(error);
    return {
      profile: EMPTY_TEACHER_PROFILE,
      subscription: EMPTY_SUBSCRIPTION,
      isPaid: false,
      notes: "",
      monthsStatus: Array(12).fill("none"),
    };
  }
}

// 2. تحديث التواريخ والسعر
async function updateTeacherSubscription(subscriptionData) {
  await updateBackend({
    price: subscriptionData.price,
    subscription_start: subscriptionData.startDate || null,
    subscription_end: subscriptionData.endDate || null,
  });
}

// 3. تحديث حالة الدفع (تفعيل)
async function togglePaymentStatus(newStatus) {
  await updateBackend({ is_active: newStatus });
}

// 4. حفظ الملاحظات
async function saveNotes(notesText) {
  await updateBackend({ notes: notesText });
}


/* ------------------------------------------------------------
   مكونات التصميم
   ------------------------------------------------------------ */
function FloatingShape({ Icon, top, left, right, size = 56, duration = 9, delay = 0, opacity = 0.14, rotate = 0 }) {
  return (
    <motion.div
      className="absolute pointer-events-none hidden sm:block"
      style={{ top, left, right, color: palette.navy, opacity }}
      animate={{ y: [0, -18, 0], rotate: [rotate, rotate + 6, rotate] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <Icon size={size} strokeWidth={1.2} />
    </motion.div>
  );
}

function EmptyValuePlaceholder() {
  return <span className="inline-block h-2.5 w-20 rounded-full bg-gray-200" />;
}

function InfoField({ Icon, label, value, index, type = "text", isLoading = false }) {
  const hasValue = Boolean(value && value.trim());
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.3 + index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl bg-white px-4 py-3 shadow-sm"
      style={{ border: "1px solid #DCE6F7" }}
    >
      <div className="flex items-center gap-2 mb-1">
        <Icon size={14} style={{ color: palette.navy }} />
        <span className="text-[11px]" style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}>
          {label}
        </span>
      </div>
      <div className="min-h-5 flex items-center">
        {isLoading ? (
          <span className="inline-block h-3.5 w-24 rounded-full bg-gray-200 animate-pulse" />
        ) : hasValue ? (
          <p className="text-sm font-semibold truncate" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
            {type === "password" ? "••••••••" : value}
          </p>
        ) : (
          <EmptyValuePlaceholder />
        )}
      </div>
    </motion.div>
  );
}

function SubscriptionCard({ label, value, onChange, onCommit, type = "text", index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15 + index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="flex-1 rounded-3xl p-5 shadow-lg"
      style={{
        background: `linear-gradient(145deg, ${palette.navy}, ${palette.navyDeep})`,
        boxShadow: "0 20px 40px -20px rgba(21,30,61,0.5)",
      }}
    >
      <p className="text-xs mb-2" style={{ color: "#A9B3D6", fontFamily: "Tajawal, sans-serif" }}>
        {label}
      </p>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onCommit}
        placeholder={type === "text" ? "—" : undefined}
        className="w-full bg-transparent outline-none font-bold text-lg placeholder:text-white/30"
        style={{ color: palette.goldSoft, fontFamily: "Cairo, sans-serif", colorScheme: "dark" }}
      />
    </motion.div>
  );
}

/* ------------------------------------------------------------
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function TeacherSubscriptionDetails() {
  const [teacherProfile, setTeacherProfile] = useState(EMPTY_TEACHER_PROFILE);
  const [subscription, setSubscription] = useState(EMPTY_SUBSCRIPTION);
  const [isPaid, setIsPaid] = useState(false);
  const [notes, setNotes] = useState("");
  const [monthsStatus, setMonthsStatus] = useState(Array(12).fill("none"));
  const [isLoading, setIsLoading] = useState(true);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    (async () => {
      const data = await fetchTeacherSubscriptionData();
      setTeacherProfile(data.profile);
      setSubscription(data.subscription);
      setIsPaid(data.isPaid);
      setNotes(data.notes);
      setMonthsStatus(data.monthsStatus);
      setIsLoading(false);
    })();
  }, []);

  const handleSubscriptionChange = (field, value) => {
    setSubscription((prev) => ({ ...prev, [field]: value }));
  };

  const commitSubscription = () => {
    updateTeacherSubscription(subscription);
  };

  const getMonthIndexFromDate = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split("-");
    if (parts.length < 2) return null;
    const monthNum = parseInt(parts[1], 10);
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) return null;
    return monthNum - 1;
  };

  const handleTogglePaid = (paid) => {
    setIsPaid(paid);
    togglePaymentStatus(paid);

    const monthIndex = getMonthIndexFromDate(subscription.startDate);
    if (monthIndex !== null) {
      const status = paid ? "paid" : "unpaid";
      setMonthsStatus((prev) => {
        const updated = [...prev];
        updated[monthIndex] = status;
        return updated;
      });
    }
  };

  const handleNotesBlur = () => {
    saveNotes(notes);
  };

  const handleSendNotification = () => {
    setIsSent(true);
    setTimeout(() => setIsSent(false), 2000);
  };

  const cycleMonthStatus = (index) => {
    setMonthsStatus((prev) => {
      const order = ["none", "paid", "unpaid"];
      const next = order[(order.indexOf(prev[index]) + 1) % order.length];
      const updated = [...prev];
      updated[index] = next;
      return updated;
    });
  };

  const monthCellStyle = (status) => {
    if (status === "paid") return { background: palette.successSoft, border: `1px solid ${palette.success}` };
    if (status === "unpaid") return { background: palette.dangerSoft, border: `1px solid ${palette.danger}` };
    return { background: "#fff", border: "1px solid #DCE6F7" };
  };

  const firstName = teacherProfile.name && teacherProfile.name.trim() ? teacherProfile.name.split(" ")[0] : "*****";

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full relative overflow-hidden"
      style={{
        background: `linear-gradient(160deg, ${palette.paperFrom}, ${palette.paperTo})`,
        fontFamily: "Tajawal, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&family=Tajawal:wght@400;500;700&display=swap');
      `}</style>

      <FloatingShape Icon={BookOpen} top="8%" left="4%" size={60} duration={10} delay={0} />
      <FloatingShape Icon={PenTool} top="55%" left="6%" size={40} duration={8} delay={1} rotate={-15} />
      <FloatingShape Icon={Calendar} top="75%" left="20%" size={46} duration={11} delay={0.5} />
      <FloatingShape Icon={GraduationCap} top="30%" left="12%" size={36} duration={12} delay={0.8} opacity={0.1} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row-reverse gap-6 items-start">
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full lg:w-72 shrink-0 rounded-3xl p-5 shadow-md"
            style={{ background: palette.sidebarBg, border: "1px solid #DCE6F7" }}
          >
            <div className="flex items-center gap-3 mb-5">
              <div
                className="flex items-center justify-center h-11 w-11 rounded-2xl shrink-0"
                style={{ background: palette.navy, color: palette.iconOnDark }}
              >
                <User size={20} />
              </div>
              <p className="font-bold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
                {isLoading ? (
                  <span className="inline-block h-4 w-20 rounded-full bg-gray-200 animate-pulse align-middle" />
                ) : (
                  `مستر / ${firstName}`
                )}
              </p>
            </div>

            <div className="space-y-3">
              <InfoField Icon={User} label="اسم المعلم" value={teacherProfile.name} index={0} isLoading={isLoading} />
              <InfoField Icon={Mail} label="البريد الإلكتروني" value={teacherProfile.email} index={1} isLoading={isLoading} />
              <InfoField Icon={Phone} label="رقم الهاتف" value={teacherProfile.phone} index={2} isLoading={isLoading} />
              <InfoField Icon={BookMarked} label="المادة" value={teacherProfile.subject} index={3} isLoading={isLoading} />
              <InfoField Icon={MapPin} label="العنوان" value={teacherProfile.address} index={4} isLoading={isLoading} />
              <InfoField Icon={Hash} label="الرقم التعريفي للمعلم" value={teacherProfile.teacherId} index={5} isLoading={isLoading} />
              <InfoField Icon={Users} label="الرقم التعريفي للمساعد" value={teacherProfile.assistantId} index={6} isLoading={isLoading} />
              <InfoField Icon={Lock} label="كلمة المرور" value={teacherProfile.password} type="password" index={7} isLoading={isLoading} />
            </div>

            <motion.button
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.95 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="w-full mt-5 flex items-center justify-center gap-2 rounded-2xl py-3 font-bold shadow-md"
              style={{ background: palette.navy, color: palette.iconOnDark, fontFamily: "Cairo, sans-serif" }}
            >
              <LogOut size={16} style={{ color: palette.iconOnDark }} />
              تسجيل خروج
            </motion.button>
          </motion.aside>

          <div className="flex-1 w-full min-w-0">
            <motion.header
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center justify-between mb-6"
            >
              <div className="flex items-center gap-2">
                {[{ Icon: Home, label: "الرئيسية" }, { Icon: UserCircle2, label: "الملف الشخصي" }].map(
                  ({ Icon, label }, i) => (
                    <motion.button
                      key={i}
                      whileHover={{ y: -2, backgroundColor: palette.navy, color: palette.iconOnDark }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center justify-center h-11 w-11 rounded-2xl shadow-sm"
                      style={{ background: "#fff", color: palette.navy }}
                      title={label}
                    >
                      <Icon size={19} strokeWidth={1.8} />
                    </motion.button>
                  )
                )}
              </div>

              <div className="flex items-center gap-3">
                <div>
                  <h1
                    className="text-xl font-extrabold leading-tight text-left"
                    style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
                  >
                    تعلّم
                  </h1>
                  <p className="text-xs text-left" style={{ color: palette.inkSoft }}>
                    تفاصيل اشتراك المعلم
                  </p>
                </div>
                <div
                  className="flex items-center justify-center h-12 w-12 rounded-2xl shadow-md"
                  style={{ background: palette.navy, color: palette.iconOnDark }}
                >
                  <BookOpen size={24} strokeWidth={1.8} />
                </div>
              </div>
            </motion.header>

            <div className="flex flex-col sm:flex-row gap-4 mb-5">
              <SubscriptionCard
                label="قيمة الاشتراك"
                value={subscription.price}
                onChange={(v) => handleSubscriptionChange("price", v)}
                onCommit={commitSubscription}
                index={0}
              />
              <SubscriptionCard
                label="بداية الاشتراك"
                value={subscription.startDate}
                onChange={(v) => handleSubscriptionChange("startDate", v)}
                onCommit={commitSubscription}
                type="date"
                index={1}
              />
              <SubscriptionCard
                label="نهاية الاشتراك"
                value={subscription.endDate}
                onChange={(v) => handleSubscriptionChange("endDate", v)}
                onCommit={commitSubscription}
                type="date"
                index={2}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center gap-3 mb-5 rounded-3xl bg-white/60 p-3"
            >
              <button
                onClick={() => handleTogglePaid(true)}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3 font-bold text-sm transition-all"
                style={
                  isPaid
                    ? { background: palette.navy, color: palette.iconOnDark, boxShadow: "0 10px 24px -12px rgba(21,30,61,0.6)" }
                    : { background: "#fff", color: palette.inkSoft, border: "1px solid #DCE6F7" }
                }
              >
                <CheckCircle2 size={17} style={{ color: isPaid ? palette.iconOnDark : palette.inkSoft }} />
                تم الدفع
              </button>
              <button
                onClick={() => handleTogglePaid(false)}
                className="flex-1 flex items-center justify-center gap-2 rounded-2xl py-3 font-bold text-sm transition-all"
                style={
                  !isPaid
                    ? { background: palette.danger, color: "#fff", boxShadow: "0 10px 24px -12px rgba(191,75,75,0.5)" }
                    : { background: "#fff", color: palette.inkSoft, border: "1px solid #DCE6F7" }
                }
              >
                <XCircle size={17} style={{ color: !isPaid ? "#fff" : palette.inkSoft }} />
                لم يتم الدفع
              </button>

              <motion.button
                onClick={handleSendNotification}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="relative flex-1 flex items-center justify-center gap-2 rounded-2xl py-3 font-bold text-sm overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: `1px solid rgba(245,183,84,0.45)`,
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                }}
              >
                <motion.span
                  className="absolute inset-0"
                  style={{ background: palette.navy }}
                  initial={{ x: "-100%" }}
                  animate={{ x: isSent ? "0%" : "-100%" }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                />
                <span className="relative z-10 flex items-center gap-2" style={{ color: palette.sendYellow }}>
                  {isSent ? <CheckCircle2 size={17} /> : <Send size={17} />}
                  {isSent ? "تم الإرسال" : "إرسال"}
                </span>
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="mb-5"
            >
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleNotesBlur}
                placeholder="أضف ملاحظات......"
                rows={6}
                className="w-full rounded-3xl bg-white shadow-sm p-5 outline-none resize-none text-sm"
                style={{ border: "1px solid #DCE6F7", color: palette.ink, fontFamily: "Tajawal, sans-serif" }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="rounded-3xl bg-white/70 p-4 shadow-sm"
              style={{ border: "1px solid #DCE6F7" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <Wallet size={16} style={{ color: palette.navy }} />
                <p className="text-sm font-bold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
                  سجل الدفع الشهري
                </p>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2">
                {MONTHS.map((month, i) => (
                  <motion.div
                    key={month}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.65 + i * 0.03 }}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span
                      className="text-[11px] font-semibold px-2 py-1.5 rounded-xl w-full text-center"
                      style={{ background: palette.navy, color: palette.iconOnDark, fontFamily: "Cairo, sans-serif" }}
                    >
                      {month}
                    </span>
                    <button
                      onClick={() => cycleMonthStatus(i)}
                      className="h-9 w-full rounded-xl transition-colors"
                      style={monthCellStyle(monthsStatus[i])}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}