import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";
import { API_BASE_URL, createStudentAdmin } from "../API/axiosConfig";
import {
  Home,
  UserCircle2,
  Search,
  Plus,
  Trash2,
  Users,
  UserX,
  UserCheck,
  BookOpen,
  PenTool,
  Calendar,
  ChevronLeft,
  GraduationCap,
  Inbox,
  X,
  User,
  Mail,
  Phone,
  MapPin,
  Hash,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

/* ============================================================
   منصة "تعلّم" — لوحة تحكم الإدارة
   نظام الألوان: كحلي أكاديمي عميق + ذهبي دافئ كلون توقيع
   الخطوط: Cairo (عناوين) / Tajawal (نصوص وبيانات)
   ============================================================ */

const palette = {
  navyDeep: "#151E3D",
  navy: "#1D2A52",
  navyLight: "#2B3B6B",
  gold: "#C79A3E",
  goldSoft: "#E7C877",
  paperFrom: "#EEF2FA",
  paperTo: "#C6D3EC",
  ink: "#1A2036",
  inkSoft: "#5B6784",
  success: "#3C8C63",
  successSoft: "#E4F3EA",
  danger: "#BF4B4B",
  dangerSoft: "#FBEBEB",
  fieldBg: "#F1F4FA",
  iconOnDark: "#F5F7FC",
};

const EMPTY_TEACHER_FORM = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  teacherId: "",
  assistantId: "",
  subject: "",
  password: "",
  confirmPassword: "",
};

/* ------------------------------------------------------------
   دوال فارغة لعمليات الـ API — جاهزة للربط بالباك إند لاحقاً
   ------------------------------------------------------------ */

// إضافة معلم جديد عبر نافذة اللوحة المنبثقة
async function handleAddTeacher(e, formData, onSuccess) {
  // منع تحديث الصفحة لو كان مربوط بفورم
  if (e) e.preventDefault(); 
  
  console.log("جاري إرسال البيانات لسيرفر أحمد...");

  try {
    const payload = {
      full_name: formData.fullName,     
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: "TEACHER",                  
      address: formData.address || "لم يتم إدخال عنوان",
    };

    const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "69420",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (response.ok) {
      alert("✅ تم إضافة المدرس بنجاح والداتا راحت لأحمد!");
      
      // تشغيل دالة النجاح لو موجودة عندك
      if (onSuccess) onSuccess(); 
      
      // التوجيه لصفحة التفاصيل
      if (data.teacher_profile_id) {
         window.location.href = `/admin/teacher-details/${data.teacher_profile_id}`;
      }
    } else {
      alert("❌ فشل الإضافة: " + (data.detail || "تأكد من صحة البيانات"));
    }
  } catch (error) {
    console.error("حدث خطأ في الاتصال:", error);
    alert("❌ مشكلة في الاتصال.. اتأكد إن أحمد فاتح النفق عنده.");
  }
}

// جلب قائمة المواد المتاحة لحقل "المادة" داخل نافذة إضافة معلم
async function fetchSubjectOptions() {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch("/api/admin/subjects");
  // return await res.json(); // متوقع: ["...", "..."]
  return [];
}

// جلب إحصائيات لوحة التحكم
async function fetchDashboardStats() {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/dashboard/stats`, {
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "69420",
      },
    });

    if (!response.ok) throw new Error("Admin dashboard stats unavailable");

    const data = await response.json();
    return {
      totalCount: data.totalCount ?? data.total_count ?? 0,
      inactiveSubscriptions: data.inactiveSubscriptions ?? data.inactive_subscriptions ?? 0,
      activeSubscriptions: data.activeSubscriptions ?? data.active_subscriptions ?? 0,
    };
  } catch (error) {
    console.warn("Using mock admin dashboard stats:", error);
    return {
      totalCount: 24,
      inactiveSubscriptions: 6,
      activeSubscriptions: 18,
    };
  }
}

// جلب قائمة بيانات الاشتراكات
async function fetchDataList() {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch("/api/admin/records");
  // return await res.json();
  return [];
}

// البحث ضمن قائمة البيانات
async function handleSearch(query) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // const res = await fetch(`/api/admin/records?search=${encodeURIComponent(query)}`);
  // return await res.json();
  console.log("handleSearch called with query:", query);
  return null;
}

// حذف سجل
async function deleteRecord(id) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // await fetch(`/api/admin/records/${id}`, { method: "DELETE" });
  console.log("deleteRecord called with id:", id);
  return { success: true, id };
}

// تبديل حالة الاشتراك (تم / لم يتم)
async function toggleSubscriptionStatus(id) {
  // TODO: استبدال هذا بطلب API فعلي، مثال:
  // await fetch(`/api/admin/records/${id}/toggle-subscription`, { method: "PATCH" });
  console.log("toggleSubscriptionStatus called with id:", id);
  return { success: true, id };
}

/* ------------------------------------------------------------
   عنصر رقم متحرك (Count-up)
   ------------------------------------------------------------ */
function AnimatedNumber({ value, delay = 0 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value == null) return;
    const controls = animate(0, value, {
      duration: 1.4,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, delay]);

  return <span>{display.toLocaleString("ar-EG")}</span>;
}

/* ------------------------------------------------------------
   شكل تعليمي طافٍ في الخلفية
   ------------------------------------------------------------ */
function FloatingShape({ Icon, top, left, right, size = 56, duration = 9, delay = 0, opacity = 0.16, rotate = 0 }) {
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

/* ------------------------------------------------------------
   بطاقة إحصائية
   ------------------------------------------------------------ */
function StatCard({ title, value, Icon, accent, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.15 + index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      className="relative flex-1 rounded-3xl p-6 shadow-lg overflow-hidden"
      style={{
        background: `linear-gradient(145deg, ${palette.navy}, ${palette.navyDeep})`,
        boxShadow: "0 20px 40px -20px rgba(21,30,61,0.55)",
      }}
    >
      <div
        className="absolute top-0 right-0 h-1 w-full"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
      />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm mb-2" style={{ color: "#A9B3D6", fontFamily: "Tajawal, sans-serif" }}>
            {title}
          </p>
          <p
            className="text-3xl font-bold"
            style={{ color: "#F5F7FC", fontFamily: "Cairo, sans-serif" }}
          >
            <AnimatedNumber value={value} delay={0.3 + index * 0.1} />
          </p>
        </div>
        <div
          className="flex items-center justify-center rounded-2xl h-14 w-14 shrink-0"
          style={{ background: "rgba(255,255,255,0.07)", color: accent }}
        >
          <Icon size={26} strokeWidth={1.8} />
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   صف بيانات في القائمة
   ------------------------------------------------------------ */
function DataRow({ record, index, onToggle, onDelete }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 30, transition: { duration: 0.25 } }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.005 }}
      className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm hover:shadow-md transition-shadow"
      style={{ border: "1px solid #EDF0F8" }}
    >
      {/* الاسم والمادة */}
      <div className="md:col-span-3 flex items-center gap-3">
        <div
          className="flex items-center justify-center h-11 w-11 rounded-xl shrink-0"
          style={{ background: palette.paperFrom, color: palette.navy }}
        >
          <GraduationCap size={20} strokeWidth={1.8} />
        </div>
        <div className="min-w-0">
          <p
            className="font-semibold truncate"
            style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
          >
            {record.name}
          </p>
          <p className="text-xs truncate" style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}>
            {record.subject}
          </p>
        </div>
      </div>

      {/* عدد المجاميع */}
      <div className="md:col-span-1 text-center">
        <p className="text-[11px] mb-1" style={{ color: palette.inkSoft }}>عدد المجاميع</p>
        <p className="font-bold" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
          {record.groupsCount}
        </p>
      </div>

      {/* قيمة الاشتراك */}
      <div className="md:col-span-2 text-center">
        <p className="text-[11px] mb-1" style={{ color: palette.inkSoft }}>قيمة الاشتراك</p>
        <p className="font-bold" style={{ color: palette.gold, fontFamily: "Cairo, sans-serif" }}>
          {record.price}
        </p>
      </div>

      {/* التواريخ */}
      <div className="md:col-span-2 text-center">
        <p className="text-[11px] mb-1" style={{ color: palette.inkSoft }}>بداية الاشتراك</p>
        <p className="text-sm" style={{ color: palette.ink, fontFamily: "Tajawal, sans-serif" }}>
          {record.startDate}
        </p>
      </div>
      <div className="md:col-span-2 text-center">
        <p className="text-[11px] mb-1" style={{ color: palette.inkSoft }}>نهاية الاشتراك</p>
        <p className="text-sm" style={{ color: palette.ink, fontFamily: "Tajawal, sans-serif" }}>
          {record.endDate}
        </p>
      </div>

      {/* الحالة + إجراءات */}
      <div className="md:col-span-2 flex items-center justify-start md:justify-end gap-2">
        <button
          onClick={() => onToggle(record.id)}
          className="text-xs font-bold px-3 py-2 rounded-full transition-colors"
          style={
            record.subscribed
              ? { background: palette.successSoft, color: palette.success, fontFamily: "Cairo, sans-serif" }
              : { background: palette.dangerSoft, color: palette.danger, fontFamily: "Cairo, sans-serif" }
          }
        >
          {record.subscribed ? "تم الاشتراك" : "لم يتم الاشتراك"}
        </button>

        <button
          className="flex items-center justify-center h-9 w-9 rounded-full transition-colors shrink-0"
          style={{ background: palette.paperFrom, color: palette.navy }}
          title="عرض التفاصيل"
        >
          <ChevronLeft size={16} />
        </button>

        <button
          onClick={() => onDelete(record.id)}
          className="flex items-center justify-center h-9 w-9 rounded-full transition-colors shrink-0"
          style={{ background: palette.dangerSoft, color: palette.danger }}
          title="حذف السجل"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   حقل إدخال داخل نافذة إضافة معلم
   ------------------------------------------------------------ */
function ModalField({ label, name, type, value, onChange, Icon, className = "", inputMode }) {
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
   حقل كلمة مرور داخل نافذة إضافة معلم (مع زر إظهار/إخفاء)
   ------------------------------------------------------------ */
function ModalPasswordField({ label, name, value, onChange, visible, onToggleVisibility, className = "" }) {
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
   نافذة إضافة معلم جديد (Modal)
   ------------------------------------------------------------ */
function AddTeacherModal({
  isOpen,
  onClose,
  formData,
  onFieldChange,
  onSubmit,
  subjectOptions,
  showPassword,
  onTogglePassword,
  showConfirmPassword,
  onToggleConfirmPassword,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8"
          style={{ background: "rgba(21,30,61,0.45)", backdropFilter: "blur(4px)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-xl px-6 py-7 sm:px-8 sm:py-8 max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              className="absolute top-5 left-5 flex items-center justify-center h-9 w-9 rounded-full transition-colors"
              style={{ background: palette.paperFrom, color: palette.navy }}
              title="إغلاق"
            >
              <X size={16} />
            </button>

            <h2
              className="text-xl font-extrabold text-center mb-6"
              style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
            >
              إضافة معلم جديد
            </h2>

            <form onSubmit={onSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                <ModalField
                  label="الاسم كامل"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={onFieldChange}
                  Icon={User}
                  className="sm:col-span-2"
                />

                <ModalField
                  label="رقم التليفون"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  value={formData.phone}
                  onChange={onFieldChange}
                  Icon={Phone}
                />

                <ModalField
                  label="البريد الالكتروني"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={onFieldChange}
                  Icon={Mail}
                />

                <ModalField
                  label="الرقم التعريفي للمعلم"
                  name="teacherId"
                  type="text"
                  inputMode="numeric"
                  value={formData.teacherId}
                  onChange={onFieldChange}
                  Icon={Hash}
                />

                <ModalField
                  label="الرقم التعريفي للمساعد"
                  name="assistantId"
                  type="text"
                  inputMode="numeric"
                  value={formData.assistantId}
                  onChange={onFieldChange}
                  Icon={Users}
                />

                <ModalField
                  label="العنوان"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={onFieldChange}
                  Icon={MapPin}
                  className="sm:col-span-2"
                />

                {/* حقل اختيار المادة */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="subject"
                    className="block text-xs font-semibold mb-1.5"
                    style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}
                  >
                    المادة
                  </label>
                  <div className="relative">
                    <div
                      className="absolute inset-y-0 right-0 flex items-center justify-center w-11 rounded-r-2xl pointer-events-none"
                      style={{ color: palette.navy }}
                    >
                      <BookOpen size={17} strokeWidth={1.8} />
                    </div>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={onFieldChange}
                      className="w-full rounded-2xl py-3 pr-11 pl-4 text-sm outline-none appearance-none transition-all cursor-pointer"
                      style={{
                        background: palette.fieldBg,
                        color: formData.subject ? palette.ink : palette.inkSoft,
                        fontFamily: "Tajawal, sans-serif",
                        border: "1px solid transparent",
                      }}
                      onFocus={(e) => (e.target.style.border = `1px solid ${palette.navy}`)}
                      onBlur={(e) => (e.target.style.border = "1px solid transparent")}
                    >
                      <option value="" disabled>
                        اختر المادة
                      </option>
                      {subjectOptions.map((subject) => (
                        <option key={subject} value={subject}>
                          {subject}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <ModalPasswordField
                  label="كلمة المرور"
                  name="password"
                  value={formData.password}
                  onChange={onFieldChange}
                  visible={showPassword}
                  onToggleVisibility={onTogglePassword}
                  className="sm:col-span-2"
                />

                <ModalPasswordField
                  label="تأكيد كلمة المرور"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={onFieldChange}
                  visible={showConfirmPassword}
                  onToggleVisibility={onToggleConfirmPassword}
                  className="sm:col-span-2"
                />
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-full font-bold text-sm transition-colors"
                  style={{ background: palette.paperFrom, color: palette.inkSoft, fontFamily: "Cairo, sans-serif" }}
                >
                  إلغاء
                </button>
                <motion.button
                  whileHover={{ scale: 1.02, backgroundColor: palette.navyDeep }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  className="flex-1 py-3 rounded-full font-bold text-sm shadow-md transition-colors"
                  style={{ background: palette.navy, color: palette.iconOnDark, fontFamily: "Cairo, sans-serif" }}
                >
                  إضافة
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------
   حالة القائمة الفارغة
   ------------------------------------------------------------ */
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center text-center rounded-3xl py-16 px-6 bg-white/70"
      style={{ border: "1px dashed #C9D3EA" }}
    >
      <div
        className="flex items-center justify-center h-16 w-16 rounded-2xl mb-4"
        style={{ background: palette.paperFrom, color: palette.navy }}
      >
        <Inbox size={28} strokeWidth={1.6} />
      </div>
      <p className="font-bold text-lg mb-1" style={{ color: palette.ink, fontFamily: "Cairo, sans-serif" }}>
        لا توجد بيانات حالياً
      </p>
      <p className="text-sm" style={{ color: palette.inkSoft, fontFamily: "Tajawal, sans-serif" }}>
        عند إضافة سجلات جديدة أو ربط الحساب بالخادم، ستظهر هنا مباشرة
      </p>
    </motion.div>
  );
}

/* ------------------------------------------------------------
   المكوّن الرئيسي
   ------------------------------------------------------------ */
export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCount: 0,
    inactiveSubscriptions: 0,
    activeSubscriptions: 0,
  });
  const [dataList, setDataList] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // حالة نافذة إضافة معلم جديد
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teacherFormData, setTeacherFormData] = useState(EMPTY_TEACHER_FORM);
  const [subjectOptions, setSubjectOptions] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    (async () => {
      const [statsData, listData, subjects] = await Promise.all([
        fetchDashboardStats(),
        fetchDataList(),
        fetchSubjectOptions(),
      ]);
      setStats(statsData);
      setDataList(listData);
      setSubjectOptions(subjects);
      setLoading(false);
    })();
  }, []);

  const filteredData = useMemo(() => {
    if (!query.trim()) return dataList;
    return dataList.filter(
      (r) => r.name?.includes(query) || r.subject?.includes(query)
    );
  }, [dataList, query]);

  const onSearchChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    handleSearch(value);
  };

  const onToggle = async (id) => {
    setDataList((prev) =>
      prev.map((r) => (r.id === id ? { ...r, subscribed: !r.subscribed } : r))
    );
    await toggleSubscriptionStatus(id);
  };

  const onDelete = async (id) => {
    setDataList((prev) => prev.filter((r) => r.id !== id));
    await deleteRecord(id);
  };

  const onTeacherFieldChange = (e) => {
    const { name, value } = e.target;
    // رقم التليفون والرقم التعريفي للمعلم والمساعد: أرقام فقط، أي حرف أو رمز يُحذف فوراً
    const sanitizedValue =
      name === "phone" || name === "teacherId" || name === "assistantId"
        ? value.replace(/\D/g, "")
        : value;
    setTeacherFormData((prev) => ({ ...prev, [name]: sanitizedValue }));
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTeacherFormData(EMPTY_TEACHER_FORM);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const onSubmitTeacher = (e) => {
    handleAddTeacher(e, teacherFormData, closeModal);
  };

  const createStudentFromAdmin = async (studentPayload) => {
    try {
      await createStudentAdmin(studentPayload);
      alert("✅ تم إنشاء حساب الطالب من لوحة الإدارة.");
    } catch (error) {
      console.error("Admin create student failed:", error);
      alert("❌ تعذر إنشاء حساب الطالب من لوحة الإدارة.");
    }
  };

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

      {/* عناصر تعليمية طافية في الخلفية */}
      <FloatingShape Icon={BookOpen} top="6%" left="6%" size={64} duration={10} delay={0} />
      <FloatingShape Icon={PenTool} top="16%" right="8%" size={44} duration={8} delay={1} rotate={-15} />
      <FloatingShape Icon={Calendar} top="70%" left="10%" size={50} duration={11} delay={0.5} />
      <FloatingShape Icon={BookOpen} top="80%" right="14%" size={40} duration={9} delay={1.4} rotate={10} />
      <FloatingShape Icon={GraduationCap} top="42%" left="2%" size={38} duration={12} delay={0.8} opacity={0.1} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* الرأس */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center h-12 w-12 rounded-2xl shadow-md"
              style={{ background: palette.navy, color: palette.goldSoft }}
            >
              <BookOpen size={24} strokeWidth={1.8} />
            </div>
            <div>
              <h1
                className="text-2xl font-extrabold leading-tight"
                style={{ color: palette.navyDeep, fontFamily: "Cairo, sans-serif" }}
              >
                تعلّم
              </h1>
              <p className="text-xs" style={{ color: palette.inkSoft }}>لوحة تحكم الإدارة</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[{ Icon: Home, label: "الرئيسية" }, { Icon: UserCircle2, label: "الملف الشخصي" }].map(
              ({ Icon, label }, i) => (
                <motion.button
                  key={i}
                  whileHover={{ y: -2, backgroundColor: palette.navy, color: "#fff" }}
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
        </motion.header>

        {/* بطاقات الإحصائيات */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <StatCard title="إجمالي الاشتراكات" value={stats.totalCount} Icon={Users} accent={palette.goldSoft} index={0} />
          <StatCard title="الاشتراكات غير النشطة" value={stats.inactiveSubscriptions} Icon={UserX} accent={palette.danger} index={1} />
          <StatCard title="الاشتراكات النشطة" value={stats.activeSubscriptions} Icon={UserCheck} accent={palette.success} index={2} />
        </div>

        {/* شريط الإجراءات */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="flex items-center gap-3 mb-6"
        >
          <div
            className="flex-1 flex items-center gap-2 rounded-2xl px-4 py-3 bg-white shadow-sm"
            style={{ border: "1px solid #EDF0F8" }}
          >
            <Search size={18} style={{ color: palette.inkSoft }} />
            <input
              value={query}
              onChange={onSearchChange}
              placeholder="ابحث بالاسم أو المادة..."
              className="w-full bg-transparent outline-none text-sm"
              style={{ color: palette.ink, fontFamily: "Tajawal, sans-serif" }}
            />
          </div>

          <motion.button
            onClick={() => setIsModalOpen(true)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center h-12 w-12 rounded-2xl shadow-md shrink-0"
            style={{ background: palette.navy, color: palette.goldSoft }}
            title="إضافة معلم جديد"
          >
            <Plus size={20} />
          </motion.button>
        </motion.div>

        {/* قائمة البيانات */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-16" style={{ color: palette.inkSoft }}>
              جاري تحميل البيانات...
            </div>
          ) : filteredData.length === 0 ? (
            <EmptyState />
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredData.map((record, index) => (
                <DataRow
                  key={record.id}
                  record={record}
                  index={index}
                  onToggle={onToggle}
                  onDelete={onDelete}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      <AddTeacherModal
        isOpen={isModalOpen}
        onClose={closeModal}
        formData={teacherFormData}
        onFieldChange={onTeacherFieldChange}
        onSubmit={onSubmitTeacher}
        subjectOptions={subjectOptions}
        showPassword={showPassword}
        onTogglePassword={() => setShowPassword((v) => !v)}
        showConfirmPassword={showConfirmPassword}
        onToggleConfirmPassword={() => setShowConfirmPassword((v) => !v)}
      />
    </div>
  );
}