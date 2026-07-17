import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { registerStudent } from "../API/axiosConfig";
import {
  User,
  Mail,
  Hash,
  Phone,
  Book,
  GraduationCap,
  Lock,
  Eye,
  EyeOff,
  BookOpen,
  PenTool,
  Calendar,
  NotebookPen,
} from "lucide-react";

/* ============================================================
   منصة "تعلّم" — إنشاء حساب طالب جديد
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

// نمط التحقق من صيغة البريد الإلكتروني
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ------------------------------------------------------------
   دوال فارغة لعمليات الـ API — جاهزة للربط المباشر بالباك إند
   ------------------------------------------------------------ */

// جلب قائمة المعلمين المتاحين — تُستدعى عند تحميل الصفحة
async function fetchTeachers() {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch("/api/teachers");
  // return await res.json(); // متوقع: [{ id: "...", name: "..." }, ...]
  return [];
}

// جلب المواد والصفوف الخاصة بمعلم معيّن — تُستدعى عند اختيار المعلم
async function fetchTeacherDetails(teacherId) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch(`/api/teachers/${teacherId}/details`);
  // return await res.json(); // متوقع: { subjects: [...], grades: [...] }
  return { subjects: [], grades: [] };
}

/* ------------------------------------------------------------
   دالة فارغة لعملية الـ API — جاهزة للربط بلوحة تحكم الإدارة
   ------------------------------------------------------------ */
async function handleRegister(e, formData) {
  e.preventDefault();

  const payload = {
    full_name: formData.fullName,
    email: formData.email,
    phone: formData.phone,
    password: formData.password,
    address: formData.address || "",
    grade: formData.grade || "",
    subject: formData.subject || "",
  };

  try {
    await registerStudent(payload);
    alert("✅ تم إنشاء حساب الطالب بنجاح.");
  } catch (error) {
    console.error("Student registration failed:", error);
    alert("❌ تعذر إنشاء الحساب. يرجى التأكد من صحة البيانات أو الاتصال بالخادم.");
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
   حقل إدخال موحّد (نص / إيميل / رقم)
   ------------------------------------------------------------ */
function FormField({ label, name, type, value, onChange, Icon, className = "", inputMode }) {
  return (
    <div className={className}>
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
          <Icon size={17} strokeWidth={1.8} />
        </div>
        <input
          id={name}
          name={name}
          type={type}
          inputMode={inputMode}
          value={value}
          onChange={onChange}
          className="w-full rounded-2xl py-3 pr-11 pl-4 text-sm outline-none transition-all"
          style={{ background: palette.fieldBg, color: palette.ink, fontFamily: "Tajawal, sans-serif", border: "1px solid transparent" }}
          onFocus={(e) => (e.target.style.border = `1px solid ${palette.navy}`)}
          onBlur={(e) => (e.target.style.border = "1px solid transparent")}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   حقل اختيار (Select) موحّد
   ------------------------------------------------------------ */
function SelectField({ label, name, value, onChange, Icon, options, placeholder, className = "", disabled = false }) {
  // يدعم كلاً من مصفوفة نصوص بسيطة (["...", "..."]) أو كائنات { value, label } القادمة من الـ API
  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  return (
    <div className={className}>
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
          style={{ color: disabled ? palette.inkSoft : palette.navy }}
        >
          <Icon size={17} strokeWidth={1.8} />
        </div>
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="w-full rounded-2xl py-3 pr-11 pl-4 text-sm outline-none appearance-none transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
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
            {placeholder}
          </option>
          {normalizedOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   حقل كلمة مرور مع زر إظهار/إخفاء
   ------------------------------------------------------------ */
function PasswordField({ label, name, value, onChange, visible, onToggleVisibility, className = "" }) {
  return (
    <div className={className}>
      <label
        htmlFor={name}
        className="block text-xs font-semibold mb-1.5"
        style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
      >
        {label}
      </label>
      <div className="relative">
        {/* أيقونة القفل - يمين */}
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
          className="w-full rounded-2xl py-3 pr-11 pl-11 text-sm outline-none transition-all"
          style={{ background: palette.fieldBg, color: palette.ink, fontFamily: "Tajawal, sans-serif", border: "1px solid transparent" }}
          onFocus={(e) => (e.target.style.border = `1px solid ${palette.navy}`)}
          onBlur={(e) => (e.target.style.border = "1px solid transparent")}
        />

        {/* زر إظهار/إخفاء - يسار */}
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
    </div>
  );
}

/* ------------------------------------------------------------
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function StudentRegistrationPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    idNumber: "",
    phone: "",
    teacher: "",
    subject: "",
    grade: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailError, setEmailError] = useState("");

  // قوائم المعلمين والمواد والصفوف — تبدأ فارغة تماماً وتُملأ فقط عبر الـ API
  const [teachersList, setTeachersList] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [gradesList, setGradesList] = useState([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // جلب قائمة المعلمين عند تحميل الصفحة — نقطة الربط الفعلية مع الباك إند
  useEffect(() => {
    (async () => {
      const teachers = await fetchTeachers();
      setTeachersList(teachers);
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // الرقم التعريفي ورقم التليفون: أرقام فقط، أي حرف أو رمز يُحذف فوراً
    if (name === "idNumber" || name === "phone") {
      setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, "") }));
      return;
    }

    // عند تغيير المعلم: تحديث القيمة، تصفير المادة والصف، ثم جلب التفاصيل الخاصة بهذا المعلم
    if (name === "teacher") {
      setFormData((prev) => ({ ...prev, teacher: value, subject: "", grade: "" }));
      setSubjectsList([]);
      setGradesList([]);

      if (value) {
        setIsLoadingDetails(true);
        (async () => {
          const details = await fetchTeacherDetails(value);
          setSubjectsList(details.subjects || []);
          setGradesList(details.grades || []);
          setIsLoadingDetails(false);
        })();
      }
      return;
    }

    // البريد الإلكتروني: تحقق فوري من الصيغة أثناء الكتابة
    if (name === "email") {
      setFormData((prev) => ({ ...prev, email: value }));
      if (!value.trim() || EMAIL_REGEX.test(value)) {
        setEmailError("");
      } else {
        setEmailError("يرجى إدخال بريد إلكتروني صحيح");
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    // منع الإرسال إذا كان البريد الإلكتروني غير صالح
    if (!EMAIL_REGEX.test(formData.email)) {
      setEmailError("يرجى إدخال بريد إلكتروني صحيح");
      alert("يرجى إدخال بريد إلكتروني صحيح قبل إتمام التسجيل");
      return;
    }

    handleRegister(e, formData);
  };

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

      {/* عناصر تعليمية طافية في الخلفية */}
      <FloatingShape Icon={NotebookPen} top="12%" left="8%" size={58} duration={9} delay={0} rotate={-8} />
      <FloatingShape Icon={Calendar} top="14%" right="9%" size={64} duration={10} delay={0.6} rotate={6} />
      <FloatingShape Icon={PenTool} top="45%" left="4%" size={42} duration={8} delay={1.2} rotate={-20} opacity={0.18} />
      <FloatingShape Icon={BookOpen} top="78%" left="14%" size={90} duration={12} delay={0.3} opacity={0.2} />
      <FloatingShape Icon={GraduationCap} top="55%" right="6%" size={50} duration={11} delay={0.9} opacity={0.18} />
      <FloatingShape Icon={BookOpen} top="82%" right="12%" size={56} duration={9.5} delay={1.5} rotate={10} opacity={0.2} />

      {/* بطاقة التسجيل */}
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-xl bg-white rounded-3xl shadow-xl px-7 py-8 sm:px-9 sm:py-9"
      >
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="text-xl font-extrabold text-center mb-7"
          style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
        >
          انشاء حساب طالب جديد
        </motion.h1>

        <form onSubmit={onSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="sm:col-span-2"
            >
              <FormField label="الاسم" name="name" type="text" value={formData.name} onChange={handleChange} Icon={User} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.21 }}
              className="sm:col-span-2"
            >
              <SelectField
                label="المعلم"
                name="teacher"
                value={formData.teacher}
                onChange={handleChange}
                Icon={GraduationCap}
                options={teachersList.map((t) => ({ value: t.id, label: t.name }))}
                placeholder="اختر المعلم"
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.27 }}>
              <FormField
                label="رقم التليفون"
                name="phone"
                type="tel"
                inputMode="numeric"
                value={formData.phone}
                onChange={handleChange}
                Icon={Phone}
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.33 }}>
              <SelectField
                label="المادة"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                Icon={Book}
                options={subjectsList}
                placeholder={
                  !formData.teacher ? "اختر المعلم أولاً" : isLoadingDetails ? "جاري التحميل..." : "اختر المادة"
                }
                disabled={!formData.teacher || isLoadingDetails}
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.39 }}>
              <FormField label="الايميل" name="email" type="email" value={formData.email} onChange={handleChange} Icon={Mail} />
              <AnimatePresence>
                {emailError && (
                  <motion.p
                    initial={{ opacity: 0, y: -4, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-xs mt-1.5 overflow-hidden"
                    style={{ color: "#BF4B4B", fontFamily: "Tajawal, sans-serif" }}
                  >
                    {emailError}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.45 }}>
              <FormField
                label="الرقم التعريفي"
                name="idNumber"
                type="text"
                inputMode="numeric"
                value={formData.idNumber}
                onChange={handleChange}
                Icon={Hash}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.51 }}
              className="sm:col-span-2"
            >
              <SelectField
                label="الصف"
                name="grade"
                value={formData.grade}
                onChange={handleChange}
                Icon={GraduationCap}
                options={gradesList}
                placeholder={
                  !formData.teacher ? "اختر المعلم أولاً" : isLoadingDetails ? "جاري التحميل..." : "اختر الصف"
                }
                disabled={!formData.teacher || isLoadingDetails}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.57 }}
              className="sm:col-span-2"
            >
              <PasswordField
                label="كلمة المرور"
                name="password"
                value={formData.password}
                onChange={handleChange}
                visible={showPassword}
                onToggleVisibility={() => setShowPassword((v) => !v)}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.63 }}
              className="sm:col-span-2"
            >
              <PasswordField
                label="تأكيد كلمة المرور"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                visible={showConfirmPassword}
                onToggleVisibility={() => setShowConfirmPassword((v) => !v)}
              />
            </motion.div>
          </div>

          <motion.button
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.7 }}
            whileHover={{ scale: 1.02, backgroundColor: palette.navyDeep }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="w-full mt-6 py-3.5 rounded-full font-bold text-sm shadow-md transition-colors"
            style={{ background: palette.navy, color: palette.iconOnDark, fontFamily: "Cairo, sans-serif" }}
          >
            تقديم طلب
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}