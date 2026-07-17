import uuid
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field

# ==========================================
# 🛡️ التوكن وتسجيل الدخول (Authentication)
# ==========================================
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    id: str | None = None

# ==========================================
# 👤 حسابات المنصة (الطلاب والمدرسين)
# ==========================================
# الفئة الأساسية (Base) التي تحتوي على البيانات المشتركة
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone: str   # 👈 ضفنا السطر ده
    role: str = Field(..., description="يجب أن يكون 'student' أو 'teacher' أو 'admin'")
# فئة إنشاء الحساب (ترث من الأساسية وتضيف الباسورد)
class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="كلمة المرور يجب ألا تقل عن 8 أحرف")

# فئة الرد (كيف ستعود البيانات للواجهة الأمامية بأمان بدون إرسال الباسورد)
class UserResponse(UserBase):
    id: uuid.UUID
    is_active: bool = False
    created_at: datetime

    # هذه الإعدادات تخبر Pydantic بكيفية قراءة البيانات من SQLAlchemy بنجاح
    class Config:
        from_attributes = True
        from pydantic import BaseModel
from typing import Optional

from pydantic import BaseModel
from typing import Optional
from datetime import date  # 👈 استدعينا مكتبة التاريخ

class TeacherSubscriptionUpdate(BaseModel):
    is_active: Optional[bool] = None
    price: Optional[str] = None
    subscription_start: Optional[date] = None  # 👈 غيرناها لـ date
    subscription_end: Optional[date] = None    # 👈 غيرناها لـ date
    notes: Optional[str] = None