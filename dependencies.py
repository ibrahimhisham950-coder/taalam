import uuid
from typing import Annotated
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from database import SessionLocal
import models
import security

# إعداد البوابة التي ستستقبل التوكن من الـ Header (الـ Frontend سيرسله هنا)
# مسار "login" هو المسار الذي سننشئه لاحقاً لتسجيل الدخول وإصدار التوكن
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_db():
    """
    تفتح اتصالاً مع قاعدة البيانات لكل طلب (Request) قادم للسيرفر،
    وتغلق الاتصال فور الانتهاء لتوفير الموارد.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# اختصار برمجي (Type Alias) لتسهيل حقن الداتا بيز في المسارات لاحقاً
db_dependency = Annotated[Session, Depends(get_db)]

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    تتحقق من صحة التوكن المرفق مع الطلب، تستخرج معرف المستخدم،
    وتجلبه من قاعدة البيانات. إذا كان التوكن تالفاً أو المستخدم غير موجود، ترفض الطلب.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="⚠️ لم نتمكن من التحقق من هويتك، يرجى تسجيل الدخول مجدداً.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # 1. فك تشفير التوكن والتحقق من صحته
    payload = security.decode_access_token(token)
    if payload is None:
        raise credentials_exception
        
    # 2. استخراج المعرف (ID) من التوكن (نفترض أننا خزنّاه تحت اسم 'sub')
    user_id_str: str | None = payload.get("sub")
    if user_id_str is None:
        raise credentials_exception
        
    # 3. تحويل النص إلى UUID والبحث عن المستخدم في قاعدة البيانات
    try:
        user_id = uuid.UUID(user_id_str)
    except ValueError:
        raise credentials_exception

    user = db.query(models.User).filter(models.User.id == user_id).first()
    
    if user is None:
        raise credentials_exception
        
    return user