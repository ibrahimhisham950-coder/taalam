from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from sqlalchemy.orm import Session
import re  # 👈 مكتبة الفلترة اللي ضفناها عشان تشيل الحروف من الأرقام

from socket_manager import manager
from routers import auth, users

# إستدعاءات قاعدة البيانات
import models
import schemas
from database import get_db

# إعداد حماية السيرفر من هجمات الـ DDoS (Rate Limiting)
limiter = Limiter(key_func=get_remote_address)

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🚀 بدء تشغيل منصة تعلّم...")
    yield
    print("🛑 إيقاف تشغيل المنصة...")

app = FastAPI(
    title="Ta'alam Enterprise API",
    description="الباك إند الأساسي لمنصة تعلّم التعليمية",
    version="1.0.0",
    lifespan=lifespan
)

# تم دمج إعدادات الـ CORS في بلوك واحد فقط لمنع التكرار
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], # روابط الفرونت إند
    allow_credentials=True,
    allow_methods=["*"], # السماح بجميع العمليات (POST, GET, PATCH, إلخ)
    allow_headers=["*"], # السماح بجميع الـ Headers
)

# ربط الـ Rate Limiter بالتطبيق
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)  # type: ignore

# ==========================================
# 🌐 المسارات الأساسية (Endpoints)
# ==========================================

@app.get("/")
@limiter.limit("5/minute")
def read_root(request: Request):
    return {"message": "أهلاً بك في منصة تعلّم! السيرفر محمي ويعمل بكفاءة عالية 🚀"}

# ==========================================
# 👨‍🏫 مسارات الإدارة (Admin / Teachers)
# ==========================================

# 1. مسار جلب بيانات المعلم وعرضها في الواجهة
@app.get("/admin/teachers/{teacher_profile_id}")
def get_teacher_details(teacher_profile_id: str, db: Session = Depends(get_db)):
    teacher_profile = db.query(models.TeacherProfile).filter(models.TeacherProfile.id == teacher_profile_id).first()
    
    if not teacher_profile:
        raise HTTPException(status_code=404, detail="المعلم غير موجود")
    
    user = teacher_profile.user
    sub = teacher_profile.subscription

    return {
        "id": str(teacher_profile.id),
        "name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "subject": "مادة تجريبية", # سيتم ربطها بجدول المواد لاحقاً
        "address": teacher_profile.address,
        "is_active": user.is_active,
        "price": sub.price if sub else "",
        "subscription_start": sub.start_date if sub else "",
        "subscription_end": sub.end_date if sub else "",
        "notes": sub.notes if sub else ""
    }

# 2. مسار حفظ التعديلات في الداتا بيز (النسخة المدعمة اللي بتعالج الإيرور)
@app.patch("/admin/teachers/{teacher_profile_id}")
def update_teacher_subscription(
    teacher_profile_id: str, 
    data: schemas.TeacherSubscriptionUpdate, 
    db: Session = Depends(get_db)
):
    teacher_profile = db.query(models.TeacherProfile).filter(models.TeacherProfile.id == teacher_profile_id).first()
    if not teacher_profile:
        raise HTTPException(status_code=404, detail="المعلم غير موجود")

    # 1. تحديث تفعيل حساب المستخدم
    if data.is_active is not None:
        teacher_profile.user.is_active = data.is_active

    # 2. جلب الاشتراك، ولو مش موجود نجهزه للإنشاء
    sub = teacher_profile.subscription
    is_new_subscription = False
    
    if not sub:
        print("💡 لا يوجد اشتراك لهذا المعلم، جاري إنشاء سجل جديد أوتوماتيكياً...")
        sub = models.Subscription(teacher_id=teacher_profile.id)
        is_new_subscription = True

    # 3. تحديث القيم بأمان تام
    if data.price is not None:
        # 👈 الفلترة هنا: بتشيل أي حروف زي "ج" وتسيب الأرقام بس
        clean_price = re.sub(r'[^\d.]', '', data.price)
        sub.price = float(clean_price) if clean_price else 0.0
        
    if data.subscription_start is not None:
        sub.start_date = data.subscription_start
        
    if data.subscription_end is not None:
        sub.end_date = data.subscription_end
        
    if data.notes is not None:
        sub.notes = data.notes
        
    if data.is_active is not None:
        sub.is_paid = data.is_active

    # 4. الحفظ في قاعدة البيانات
    if is_new_subscription:
        db.add(sub)

    try:
        db.commit()
        print(f"✅ تم حفظ البيانات بنجاح في سوبابيز! السعر المسجل: {sub.price}")
        return {"message": "تم الحفظ بنجاح!"}
    except Exception as e:
        db.rollback()
        print(f"❌ حدث خطأ أثناء الحفظ في قاعدة البيانات: {e}")
        raise HTTPException(status_code=500, detail="مشكلة في قاعدة البيانات")

# ==========================================
# 📡 مسار الـ WebSockets (التحديثات اللحظية)
# ==========================================

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    """نقطة اتصال الواجهة (React) بالسيرفر لاستقبال الإشعارات الحية."""
    await manager.connect(websocket, user_id)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.send_personal_message(f"السيرفر استلم رسالتك: {data}", user_id)
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)

# ==========================================
# 🔌 تفعيل وربط البوابات (Include Routers)
# ==========================================
app.include_router(auth.router)
app.include_router(users.router)