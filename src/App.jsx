import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { authLogin, getCurrentUserProfile } from './API/axiosConfig';
import { ProtectedRoute, useAuth } from './context/AuthContext';

// 1. استدعاء الصفحات الأصلية بتاعتك
import StudentDashboard from './pages/StudentDashboard';
import StudentRegistration from './pages/StudentRegistration';
import TeacherRegistration from './pages/TeacherRegistration';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDetails from './pages/TeacherDetails';

/* ============================================================
   2. صفحة تسجيل الدخول المؤقتة 
   ============================================================ */
const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email.trim() || !form.password.trim()) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const loginResponse = await authLogin({
        username: form.email.trim(),
        password: form.password,
      });

      const accessToken = loginResponse.data.access_token || loginResponse.data.token;
      let userResponse = null;

      try {
        userResponse = await getCurrentUserProfile();
      } catch (profileError) {
        console.warn('Profile fetch failed, continuing with login payload:', profileError);
      }

      const user = {
        ...(userResponse?.data || loginResponse.data?.user || {}),
        role: (userResponse?.data?.role || loginResponse.data?.role || 'student').toLowerCase(),
        accessToken,
      };

      login(user, accessToken);

      if (user.role === 'admin' || user.role === 'teacher') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (err) {
      const detail = err?.response?.data?.detail || err?.response?.data?.message || 'تعذر تسجيل الدخول. يرجى التحقق من البيانات أو الخادم.';
      setError(detail);
      console.error('Login failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4" dir="rtl">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">تسجيل الدخول</h2>
        <p className="text-sm text-slate-500 mb-6">أدخل بريدك الإلكتروني وكلمة المرور للدخول إلى البوابة.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="email">البريد الإلكتروني</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              placeholder="example@email.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="password">كلمة المرور</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600"
              placeholder="••••••••"
            />
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>
      </div>
    </div>
  );
};

const PendingApprovalPage = () => (
  <div className="text-center mt-20 font-bold text-xl text-yellow-600" dir="rtl">
    حسابك قيد المراجعة من الإدارة، يرجى الانتظار حتى يتم تفعيل اشتراكك! ⏳
  </div>
);

const UnauthorizedPage = () => (
  <div className="text-center mt-20 font-bold text-xl text-red-600" dir="rtl">
    عذراً، ليس لديك صلاحية لدخول هذه الصفحة! 🛑
  </div>
);

/* ============================================================
   3. المكوّن الرئيسي للمسارات
   ============================================================ */
function App() {
  return (
    <Router>
      <Routes>
        {/* المسارات المفتوحة للكل */}
        <Route path="/register/student" element={<StudentRegistration />} />
        <Route path="/register/teacher" element={<TeacherRegistration />} />
        
        {/* المسارات المؤقتة */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/pending-approval" element={<PendingApprovalPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin', 'teacher']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/teacher-details/:id"
          element={
            <ProtectedRoute allowedRoles={['admin', 'teacher']}>
              <TeacherDetails />
            </ProtectedRoute>
          }
        />

        {/* مسار احتياطي لأي رابط غلط */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;