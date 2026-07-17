import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# تحميل المتغيرات البيئية من ملف .env اللي أنشأناه في الخطوة السابقة
load_dotenv()

# جلب رابط قاعدة البيانات بشكل آمن ومخفي
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("⚠️ DATABASE_URL is not set in the environment variables. Please check your .env file.")

# إعداد محرك قاعدة البيانات مع الـ Connection Pooling (سر تحمل الضغط العالي)
engine = create_engine(
    DATABASE_URL,
    pool_size=20,          # عدد خطوط الاتصال المفتوحة والجاهزة دائماً
    max_overflow=10,       # خطوط اتصال إضافية للطوارئ في أوقات الذروة (مثل أوقات الامتحانات)
    pool_pre_ping=True,    # فحص صحة الاتصال قبل إرسال أي استعلام لتجنب الأخطاء
    pool_recycle=1800,     # إعادة تدوير خطوط الاتصال كل 30 دقيقة لتجنب إغلاقها من السيرفر
)

# إنشاء مصنع الجلسات (Session Factory)
# autocommit=False: لضمان عدم حفظ أي بيانات إلا بعد التأكد من صحتها (لحماية الداتا)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# الفئة الأساسية (Base Class) التي سترث منها جميع الجداول في ملف models.py
Base = declarative_base()
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()