import os
import time
from celery import Celery
from dotenv import load_dotenv

# تحميل المتغيرات البيئية
load_dotenv()

# جلب رابط Redis من ملف .env
REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")

# تهيئة تطبيق Celery وتوصيله بـ Redis كـ Broker و Backend
celery_app = Celery(
    "taalam_worker",
    broker=REDIS_URL,
    backend=REDIS_URL
)

# إعدادات متقدمة للـ Enterprise لضمان سرعة وأمان نقل البيانات
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    task_track_started=True,
)

# ==========================================
# 🚀 Background Tasks (المهام الخلفية)
# ==========================================

@celery_app.task(bind=True, max_retries=3)
def send_notification_email(self, user_email: str, message: str):
    """
    مهمة خلفية (Background Task) لإرسال إيميل أو إشعار.
    لن تعطل السيرفر الأساسي أبداً.
    """
    try:
        # محاكاة لعملية تأخذ وقتاً (مثل الاتصال بخادم SMTP)
        time.sleep(2) 
        
        # هنا سيتم كتابة كود إرسال الإيميل الفعلي لاحقاً
        print(f"✅ [Celery Task] Email sent to {user_email}: {message}")
        
        return {"status": "success", "email": user_email}
        
    except Exception as exc:
        # في حالة فشل الإرسال (مثلاً مشكلة في النت)، أعد المحاولة بعد 5 ثوانٍ
        raise self.retry(exc=exc, countdown=5)

@celery_app.task
def process_exam_results(exam_id: str):
    """
    مهمة خلفية لحساب درجات مئات الطلاب في امتحان معين وتحديث قاعدة البيانات،
    مما يوفر أداءً فائقاً للسيرفر.
    """
    time.sleep(3) # محاكاة لوقت المعالجة
    print(f"📊 [Celery Task] Finished processing results for Exam: {exam_id}")
    return {"status": "processed", "exam_id": exam_id}