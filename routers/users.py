from fastapi import APIRouter, Depends
import models, schemas
from dependencies import get_current_user

# إعداد الراوتر الخاص بالمستخدمين
router = APIRouter(
    prefix="/users",
    tags=["Users Profile"]
)

@router.get("/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(get_current_user)):
    """
    مسار جلب بيانات البروفايل الخاص بالمستخدم الحالي.
    محمي بالكامل: لا يمكن لأي شخص الوصول له بدون توكن صالح.
    الـ 'Depends(get_current_user)' تقوم بفك تشفير التوكن تلقائياً وجلب بيانات المستخدم من الداتا بيز.
    """
    return current_user

# يمكنك لاحقاً إضافة مسارات أخرى هنا، مثل:
# @router.put("/me") لتعديل البيانات الشخصية
# @router.get("/{user_id}") لجلب بيانات مستخدم آخر (للأدمن فقط)