from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import ValidationError

import models, schemas, security
from dependencies import get_db

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

# شيلنا response_model عشان نقدر نرجع تفاصيل مخصصة زي teacher_profile_id
@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """مسار إنشاء حساب جديد"""
    existing_user = db.query(models.User).filter(models.User.email == user.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="⚠️ هذا الإيميل مسجل لدينا بالفعل، جرب تسجيل الدخول."
        )
    
    # تشفير الباسورد
    hashed_pwd = security.hash_password(user.password)
    
    # 1. إنشاء الحساب الأساسي بالاسم المطابق لـ models.py
    new_user = models.User(
        email=user.email,
        full_name=user.full_name,
        phone=user.phone,              
        password_hash=hashed_pwd,      
        role=user.role,
        is_active=True # تفعيل الحساب مباشرة
    )
    
    db.add(new_user)
    db.flush() # بنعمل فلاش عشان نطلع الـ ID بتاع اليوزر قبل الـ Commit النهائي
    
    response_data = {
        "message": "تم إنشاء الحساب بنجاح!",
        "user_id": str(new_user.id),
        "full_name": new_user.full_name
    }

    # 2. لو اللي بيسجل ده "مدرس"، نكريتله البروفايل والاشتراك أوتوماتيك
    if user.role == "TEACHER":
        new_profile = models.TeacherProfile(
            user_id=new_user.id,
            address="لم يتم إدخال عنوان", # قيمة افتراضية لحد ما يعدلها من الواجهة
            teacher_id_number=f"T-{user.phone[-4:]}", # كود مؤقت من آخر 4 أرقام في تليفونه
            assistant_id_number="A-1001"
        )
        db.add(new_profile)
        db.flush() # نطلع الـ ID بتاع البروفايل

        # 3. نكريتله سجل اشتراك فاضي
        new_subscription = models.Subscription(
            teacher_id=new_profile.id,
            price=0.0,
            is_paid=False
        )
        db.add(new_subscription)
        
        # نضيف الـ ID بتاع البروفايل في الرد عشان الفرونت إند يلقطه ويفتح صفحته
        response_data["teacher_profile_id"] = str(new_profile.id)
    
    # 4. نحفظ السلسلة دي كلها في سوبابيز بضغطة واحدة
    db.commit()
    db.refresh(new_user)
    
    return response_data

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """مسار تسجيل الدخول"""
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    
    if not user or not security.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="⚠️ الإيميل أو كلمة المرور غير صحيحة",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = security.create_access_token(
        data={"sub": str(user.id), "role": user.role}
    )
    
    return {"access_token": access_token, "token_type": "bearer"}