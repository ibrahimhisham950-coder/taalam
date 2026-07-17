import React, { useState } from "react";
import { motion } from "framer-motion";
import { registerTeacher } from "../API/axiosConfig";
import {
  User,
  Phone,
  Mail,
  Book,
  MapPin,
  Lock,
  Hash,
  Users,
  Eye,
  EyeOff,
  BookOpen,
  PenTool,
  Calendar,
  GraduationCap,
  NotebookPen,
} from "lucide-react";

/* ============================================================
   منصة "تعلّم" — إنشاء حساب معلم جديد
   نفس هوية المنصة: كحلي أكاديمي + ذهبي دافئ
   ============================================================ */

const palette = {
  navyDeep: "#151E3D",
  navy: "#1D2A52",
  goldSoft: "#E7C877",
  paperFrom: "#DCE9FA",
  paperTo: "#9FB8DE",
  fieldBg: "#F1F4FA",
  ink: "#1A2036",
  inkSoft: "#5B6784",
  iconOnDark: "#F5F7FC",
};

const SUBJECT_OPTIONS = [
  "عربي", "English", "French", "درسات", "علوم", "فيزيا",
  "كمياء", "احياء", "تاريخ", "جغرفيا", "رياضيات", "Math",
];

/* ------------------------------------------------------------
   دالة الاتصال الفعلية بالباك إند والتحقق من البيانات
   ------------------------------------------------------------ */
async function handleRegister(e, formData) {
  e.preventDefault();

  if (formData.password !== formData.confirmPassword) {
    alert("⚠️ عذراً، كلمة المرور وتأكيد كلمة المرور غير متطابقين. يرجى التأكد منهم!");
    return;
  }

  const payload = {
    full_name: formData.fullName,
    email: formData.email,
    phone: formData.phone,
    password: formData.password,
    role: "TEACHER",
    address: formData.address || "لم يتم إدخال عنوان",
  };

  try {
    try {
      const response = await registerTeacher(payload);
      console.log("تم الحفظ في الداتا بيز بنجاح:", response.data);
      alert("✅ تم تسجيل المعلم بنجاح! البيانات وصلت للسيرفر.");
    } catch (error) {
      const errorData = error.response?.data;
      console.error("السيرفر رفض الطلب:", errorData);
      alert("❌ حدث خطأ أثناء التسجيل: " + (errorData?.detail || errorData?.message || JSON.stringify(errorData || {})));
    }
  } catch (error) {
    console.error("مشكلة في الاتصال بالسيرفر:", error);
    alert("❌ تعذر الاتصال بالسيرفر. تأكد من عمل السيرفر والنفق.");
  }
}

/* ------------------------------------------------------------
   شكل تعليمي طافٍ في الخلفية
   ------------------------------------------------------------ */
function FloatingShape({ Icon, top, left, right, size = 56, duration = 9, delay = 0, opacity = 0.22, rotate = 0 }) {
  return (
    <motion.div
      className="absolute pointer-events-none hidden sm:block"
      style={{ top, left, right, color: palette.navy, opacity }}
      animate={{ y: [0, -20, 0], rotate: [rotate, rotate + 6, rotate] }}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <Icon size={size} strokeWidth={1.2} />
    </motion.div>
  );
}

/* ------------------------------------------------------------
   حقل إدخال موحّد
   ------------------------------------------------------------ */
function FormField({ label, name, type, value, onChange, Icon, index, inputMode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4"
    >
      <label
        htmlFor={name}
        className="block text-xs font-semibold mb-1.5"
        style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
      >
        {label}
      </label>
      <div className="relative">
        <div
          className="absolute inset-y-0 right-0 flex items-center justify-center w-11 rounded-r-2xl"
          style={{ color: palette.navy }}
        >
          <Icon size={17} strokeWidth={1.8} />
        </div>
        <input
          id={name}
          name={name}
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={onChange}
          className="w-full rounded-2xl py-3 pr-11 pl-4 text-sm outline-none transition-all focus:ring-2"
          style={{
            background: palette.fieldBg,
            color: palette.ink,
            fontFamily: "Tajawal, sans-serif",
            border: "1px solid transparent",
          }}
          onFocus={(e) => (e.target.style.border = `1px solid ${palette.navy}`)}
          onBlur={(e) => (e.target.style.border = "1px solid transparent")}
        />
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   حقل اختيار المادة (Select)
   ------------------------------------------------------------ */
function SubjectField({ value, onChange, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4"
    >
      <label
        htmlFor="subject"
        className="block text-xs font-semibold mb-1.5"
        style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
      >
        الماده
      </label>
      <div className="relative">
        <div
          className="absolute inset-y-0 right-0 flex items-center justify-center w-11 rounded-r-2xl pointer-events-none"
          style={{ color: palette.navy }}
        >
          <Book size={17} strokeWidth={1.8} />
        </div>
        <select
          id="subject"
          name="subject"
          value={value}
          onChange={onChange}
          className="w-full rounded-2xl py-3 pr-11 pl-4 text-sm outline-none appearance-none transition-all focus:ring-2 cursor-pointer"
          style={{
            background: palette.fieldBg,
            color: value ? palette.ink : palette.inkSoft,
            fontFamily: "Tajawal, sans-serif",
            border: "1px solid transparent",
          }}
          onFocus={(e) => (e.target.style.border = `1px solid ${palette.navy}`)}
          onBlur={(e) => (e.target.style.border = "1px solid transparent")}
        >
          <option value="" disabled>
            اختر المادة
          </option>
          {SUBJECT_OPTIONS.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   حقل كلمة مرور مع زر إظهار/إخفاء
   ------------------------------------------------------------ */
function PasswordField({ label, name, value, onChange, visible, onToggleVisibility, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="mb-4"
    >
      <label
        htmlFor={name}
        className="block text-xs font-semibold mb-1.5"
        style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
      >
        {label}
      </label>
      <div className="relative">
        <div
          className="absolute inset-y-0 right-0 flex items-center justify-center w-11 rounded-r-2xl pointer-events-none"
          style={{ color: palette.navy }}
        >
          <Lock size={17} strokeWidth={1.8} />
        </div>

        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          className="w-full rounded-2xl py-3 pr-11 pl-11 text-sm outline-none transition-all focus:ring-2"
          style={{
            background: palette.fieldBg,
            color: palette.ink,
            fontFamily: "Tajawal, sans-serif",
            border: "1px solid transparent",
          }}
          onFocus={(e) => (e.target.style.border = `1px solid ${palette.navy}`)}
          onBlur={(e) => (e.target.style.border = "1px solid transparent")}
        />

        <button
          type="button"
          onClick={onToggleVisibility}
          className="absolute inset-y-0 left-0 flex items-center justify-center w-11 transition-colors"
          style={{ color: palette.inkSoft }}
          title={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        >
          <motion.span
            key={visible ? "eye" : "eye-off"}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
          >
            {visible ? <EyeOff size={17} strokeWidth={1.8} /> : <Eye size={17} strokeWidth={1.8} />}
          </motion.span>
        </button>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function TeacherRegistrationPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    teacherId: "",
    assistantId: "",
    subject: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone" || name === "teacherId" || name === "assistantId") {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, "") }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = (e) => handleRegister(e, formData);

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full relative overflow-hidden flex items-center justify-center py-10 px-4"
      style={{
        background: `linear-gradient(160deg, ${palette.paperFrom}, ${palette.paperTo})`,
        fontFamily: "Tajawal, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&family=Tajawal:wght@400;500;700&display=swap');
      `}</style>

      <FloatingShape Icon={NotebookPen} top="12%" left="8%" size={58} duration={9} delay={0} rotate={-8} />
      <FloatingShape Icon={Calendar} top="14%" right="9%" size={64} duration={10} delay={0.6} rotate={6} />
      <FloatingShape Icon={PenTool} top="45%" left="4%" size={42} duration={8} delay={1.2} rotate={-20} opacity={0.18} />
      <FloatingShape Icon={BookOpen} top="78%" left="14%" size={90} duration={12} delay={0.3} opacity={0.2} />
      <FloatingShape Icon={GraduationCap} top="55%" right="6%" size={50} duration={11} delay={0.9} opacity={0.18} />
      <FloatingShape Icon={BookOpen} top="82%" right="12%" size={56} duration={9.5} delay={1.5} rotate={10} opacity={0.2} />

      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-xl px-7 py-8 sm:px-9 sm:py-9"
      >
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-xl font-extrabold text-center mb-7"
          style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
        >
          انشاء حساب معلم جديد
        </motion.h1>

        <form onSubmit={onSubmit}>
          <FormField
            label="الاسم كامل"
            name="fullName"
            type="text"
            value={formData.fullName}
            onChange={handleChange}
            Icon={User}
            index={0}
          />
          <FormField
            label="رقم التليفون"
            name="phone"
            type="tel"
            inputMode="numeric"
            value={formData.phone}
            onChange={handleChange}
            Icon={Phone}
            index={1}
          />
          <FormField
            label="البريد الالكتروني"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            Icon={Mail}
            index={2}
          />
          <FormField
            label="الرقم التعريفي للمعلم"
            name="teacherId"
            type="text"
            inputMode="numeric"
            value={formData.teacherId}
            onChange={handleChange}
            Icon={Hash}
            index={3}
          />
          <FormField
            label="الرقم التعريفي للمساعد"
            name="assistantId"
            type="text"
            inputMode="numeric"
            value={formData.assistantId}
            onChange={handleChange}
            Icon={Users}
            index={4}
          />
          <SubjectField value={formData.subject} onChange={handleChange} index={5} />
          <FormField
            label="العنوان"
            name="address"
            type="text"
            value={formData.address}
            onChange={handleChange}
            Icon={MapPin}
            index={6}
          />
          <PasswordField
            label="كلمة المرور"
            name="password"
            value={formData.password}
            onChange={handleChange}
            visible={showPassword}
            onToggleVisibility={() => setShowPassword((v) => !v)}
            index={7}
          />
          <PasswordField
            label="تأكيد كلمة المرور"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            visible={showConfirmPassword}
            onToggleVisibility={() => setShowConfirmPassword((v) => !v)}
            index={8}
          />

          <motion.button
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.6 }}
            whileHover={{ scale: 1.02, backgroundColor: palette.navyDeep }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full mt-3 py-3.5 rounded-full font-bold text-sm shadow-md transition-colors"
            style={{ background: palette.navy, color: palette.iconOnDark, fontFamily: "Cairo, sans-serif" }}
          >
            تسجيل
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}