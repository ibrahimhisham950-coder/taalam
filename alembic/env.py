import os
import sys
from logging.config import fileConfig
from sqlalchemy import engine_from_config
from sqlalchemy import pool
from alembic import context
from dotenv import load_dotenv

# إضافة مسار المشروع عشان Alembic يقدر يشوف ملف models.py
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

# تحميل المتغيرات البيئية (عشان نقرا رابط الداتا بيز السري)
load_dotenv()

# قراءة إعدادات Alembic من ملف alembic.ini
config = context.config

# إجبار Alembic على استخدام الرابط المخفي بدل من الرابط المكتوب في alembic.ini
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise ValueError("⚠️ DATABASE_URL is missing in .env file")
config.set_main_option("sqlalchemy.url", DATABASE_URL.replace("%", "%%"))

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# استدعاء الجداول بتاعتنا من ملف models
import models
target_metadata = models.Base.metadata

def run_migrations_offline() -> None:
    """تشغيل التحديثات في وضع الـ Offline (نادر الاستخدام)"""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    """تشغيل التحديثات في وضع الـ Online (وهذا ما نستخدمه دائماً)"""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )
        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
    # إعدادات التشفير والأمان
SECRET_KEY="09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7"
ALGORITHM="HS256"
ACCESS_TOKEN_EXPIRE_MINUTES=30