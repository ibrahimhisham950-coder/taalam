# ==========================================
# Stage 1: Builder (مرحلة التجهيز والبناء)
# ==========================================
# نستخدم نسخة بايثون خفيفة جداً لتسريع التحميل
FROM python:3.10-slim AS builder

# تحديد مسار العمل داخل الحاوية
WORKDIR /app

# تسطيب أدوات النظام الأساسية المطلوبة لترجمة مكتبات بايثون (مثل psycopg2)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# إنشاء بيئة وهمية (Virtual Environment) داخل الحاوية
RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# نسخ ملف المكتبات (سنقوم بإنشائه في الخطوة القادمة) وتسطيبها
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ==========================================
# Stage 2: Production (مرحلة الإنتاج النهائية)
# ==========================================
FROM python:3.10-slim

WORKDIR /app

# تسطيب أدوات التشغيل الأساسية فقط (لتقليل مساحة الحاوية النهائية)
RUN apt-get update && apt-get install -y \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# نسخ البيئة الوهمية (المكتبات) الجاهزة من المرحلة الأولى
COPY --from=builder /opt/venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

# نسخ كل أكواد المشروع إلى داخل الحاوية
COPY . .

# فتح البورت 8000 لكي يتمكن السيرفر من التواصل مع العالم الخارجي
EXPOSE 8000

# الأمر النهائي لتشغيل السيرفر تلقائياً عند فتح الحاوية
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]