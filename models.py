"""
models.py
=========
SQLAlchemy ORM models for the "Ta'alam" (تعلّم) platform.

Stack:
    - Database : PostgreSQL
    - ORM      : SQLAlchemy (2.0-style declarative base)
    - Framework: FastAPI

Primary keys are UUIDs (native PostgreSQL UUID type) rather than
sequential integers, per the finalized architecture decision (security +
seamless correlation with the external grading microservice).

Cascade philosophy used throughout this file:
    - Truly "owned" child data (a teacher's subscription, a subscription's
      monthly payment rows, an exam's questions, a question's options, an
      attempt's answers, a lecture's view records, etc.) uses
      `cascade="all, delete-orphan"` on the parent relationship AND
      `ondelete="CASCADE"` on the FK, so deleting the parent in the ORM
      *or* directly in the database both correctly remove children.
    - Reference/lookup data that multiple records point to (Subject, Grade)
      is NOT cascade-deleted; FKs to it use `ondelete="RESTRICT"` so a
      subject/grade in active use cannot be silently deleted out from
      under existing students/lectures/exams.
    - `student_profiles.teacher_id` is intentionally `ondelete="RESTRICT"`
      (not CASCADE): deleting a teacher should never silently delete
      student accounts. The application layer must reassign or archive
      that teacher's students first.
"""

import enum
import uuid
from datetime import datetime, date

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


def _uuid_pk() -> Mapped[uuid.UUID]:
    """Standard UUID primary key column, generated application-side."""
    return mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )


# ============================================================
# Enums
# ============================================================

class UserRole(str, enum.Enum):
    STUDENT = "student"
    TEACHER = "teacher"
    ADMIN = "admin"


class PaymentStatus(str, enum.Enum):
    NONE = "none"
    PAID = "paid"
    UNPAID = "unpaid"


# ============================================================
# 1. Identity & Authentication
# ============================================================

class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = _uuid_pk()
    role: Mapped[UserRole] = mapped_column(SAEnum(UserRole, name="user_role"), nullable=False)
    
    # حقل التحكم في التفعيل (للمعلم أو الطالب)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    email: Mapped[str] = mapped_column(String(150), unique=True, nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(20), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    # One-to-one extensions (only one of these two will ever be populated per user)
    student_profile: Mapped["StudentProfile | None"] = relationship(
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    teacher_profile: Mapped["TeacherProfile | None"] = relationship(
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email!r} role={self.role} is_active={self.is_active}>"


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    id_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)  # "الرقم التعريفي"

    # A student belongs to exactly ONE teacher (business rule confirmed final).
    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("teacher_profiles.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    subject_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("subjects.id", ondelete="RESTRICT"), nullable=False
    )
    grade_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("grades.id", ondelete="RESTRICT"), nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="student_profile")
    teacher: Mapped["TeacherProfile"] = relationship(back_populates="students")
    subject: Mapped["Subject"] = relationship(back_populates="students")
    grade: Mapped["Grade"] = relationship(back_populates="students")

    lecture_views: Mapped[list["LectureView"]] = relationship(
        back_populates="student", cascade="all, delete-orphan", passive_deletes=True
    )
    exam_attempts: Mapped[list["ExamAttempt"]] = relationship(
        back_populates="student", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<StudentProfile id={self.id} id_number={self.id_number!r}>"


class TeacherProfile(Base):
    __tablename__ = "teacher_profiles"

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    teacher_id_number: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)  # "الرقم التعريفي للمعلم"
    assistant_id_number: Mapped[str | None] = mapped_column(String(30), nullable=True)  # "الرقم التعريفي للمساعد"
    address: Mapped[str] = mapped_column(String(255), nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    user: Mapped["User"] = relationship(back_populates="teacher_profile")

    students: Mapped[list["StudentProfile"]] = relationship(back_populates="teacher")

    subjects: Mapped[list["Subject"]] = relationship(
        secondary="teacher_subjects", back_populates="teachers"
    )
    grades: Mapped[list["Grade"]] = relationship(
        secondary="teacher_grades", back_populates="teachers"
    )

    # Strict 1:1 — enforced by the UNIQUE constraint on subscriptions.teacher_id
    subscription: Mapped["Subscription | None"] = relationship(
        back_populates="teacher",
        uselist=False,
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    lectures: Mapped[list["Lecture"]] = relationship(
        back_populates="teacher", cascade="all, delete-orphan", passive_deletes=True
    )
    exams: Mapped[list["Exam"]] = relationship(
        back_populates="teacher", cascade="all, delete-orphan", passive_deletes=True
    )
    summaries: Mapped[list["Summary"]] = relationship(
        back_populates="teacher", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<TeacherProfile id={self.id} teacher_id_number={self.teacher_id_number!r}>"


# ============================================================
# 2. Subject / Grade Taxonomy
# ============================================================

class Subject(Base):
    __tablename__ = "subjects"

    id: Mapped[uuid.UUID] = _uuid_pk()
    name: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)

    teachers: Mapped[list["TeacherProfile"]] = relationship(
        secondary="teacher_subjects", back_populates="subjects"
    )
    students: Mapped[list["StudentProfile"]] = relationship(back_populates="subject")

    def __repr__(self) -> str:
        return f"<Subject id={self.id} name={self.name!r}>"


class Grade(Base):
    __tablename__ = "grades"

    id: Mapped[uuid.UUID] = _uuid_pk()
    name: Mapped[str] = mapped_column(String(60), unique=True, nullable=False)

    teachers: Mapped[list["TeacherProfile"]] = relationship(
        secondary="teacher_grades", back_populates="grades"
    )
    students: Mapped[list["StudentProfile"]] = relationship(back_populates="grade")

    def __repr__(self) -> str:
        return f"<Grade id={self.id} name={self.name!r}>"


class TeacherSubject(Base):
    """Pure association table: which subjects a teacher offers."""

    __tablename__ = "teacher_subjects"

    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("teacher_profiles.id", ondelete="CASCADE"), primary_key=True
    )
    subject_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("subjects.id", ondelete="CASCADE"), primary_key=True
    )


class TeacherGrade(Base):
    """Pure association table: which grades a teacher teaches."""

    __tablename__ = "teacher_grades"

    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("teacher_profiles.id", ondelete="CASCADE"), primary_key=True
    )
    grade_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("grades.id", ondelete="CASCADE"), primary_key=True
    )


# ============================================================
# 3. Subscriptions & Payments (strict 1:1 teacher <-> subscription)
# ============================================================

class Subscription(Base):
    __tablename__ = "subscriptions"

    id: Mapped[uuid.UUID] = _uuid_pk()

    # UNIQUE + NOT NULL enforces the 1:1 relationship with teacher_profiles.
    # No history table: this single row is overwritten/reset on yearly rollover
    # at the application layer, it is never versioned or archived in schema.
    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("teacher_profiles.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False, default=0)
    start_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    groups_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_paid: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    teacher: Mapped["TeacherProfile"] = relationship(back_populates="subscription")

    payments: Mapped[list["SubscriptionPayment"]] = relationship(
        back_populates="subscription", cascade="all, delete-orphan", passive_deletes=True
    )
    notifications: Mapped[list["TeacherNotification"]] = relationship(
        back_populates="subscription", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<Subscription id={self.id} teacher_id={self.teacher_id} is_paid={self.is_paid}>"


class SubscriptionPayment(Base):
    """
    One row per calendar month for a given subscription's current year
    (the 12-cell "سجل الدفع الشهري" grid). On yearly rollover the
    application deletes/resets these 12 rows for the new year rather than
    the schema retaining prior years.
    """

    __tablename__ = "subscription_payments"
    __table_args__ = (
        UniqueConstraint("subscription_id", "year", "month_number", name="uq_subscription_year_month"),
        CheckConstraint("month_number >= 1 AND month_number <= 12", name="ck_month_number_range"),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    subscription_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("subscriptions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    year: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    month_number: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    status: Mapped[PaymentStatus] = mapped_column(
        SAEnum(PaymentStatus, name="payment_status"), nullable=False, default=PaymentStatus.NONE
    )
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    subscription: Mapped["Subscription"] = relationship(back_populates="payments")

    def __repr__(self) -> str:
        return f"<SubscriptionPayment {self.year}-{self.month_number:02d} status={self.status}>"


class TeacherNotification(Base):
    """Log of notifications sent to a teacher re: their subscription status."""

    __tablename__ = "teacher_notifications"

    id: Mapped[uuid.UUID] = _uuid_pk()
    subscription_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("subscriptions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    sent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)

    subscription: Mapped["Subscription"] = relationship(back_populates="notifications")

    def __repr__(self) -> str:
        return f"<TeacherNotification id={self.id} sent_at={self.sent_at}>"


# ============================================================
# 4. Content: Lectures & Summaries
# ============================================================

class Lecture(Base):
    __tablename__ = "lectures"

    id: Mapped[uuid.UUID] = _uuid_pk()
    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("teacher_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    youtube_url: Mapped[str] = mapped_column(String(500), nullable=False)

    subject_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True
    )
    grade_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("grades.id", ondelete="SET NULL"), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    teacher: Mapped["TeacherProfile"] = relationship(back_populates="lectures")
    subject: Mapped["Subject | None"] = relationship()
    grade: Mapped["Grade | None"] = relationship()

    views: Mapped[list["LectureView"]] = relationship(
        back_populates="lecture", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<Lecture id={self.id} title={self.title!r}>"


class LectureView(Base):
    """Per-student watch record — source of 'نسبة مشاهدة المحاضرات'."""

    __tablename__ = "lecture_views"
    __table_args__ = (
        UniqueConstraint("student_id", "lecture_id", name="uq_student_lecture_view"),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    student_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("student_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    lecture_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("lectures.id", ondelete="CASCADE"), nullable=False, index=True
    )
    watched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)

    student: Mapped["StudentProfile"] = relationship(back_populates="lecture_views")
    lecture: Mapped["Lecture"] = relationship(back_populates="views")

    def __repr__(self) -> str:
        return f"<LectureView student_id={self.student_id} lecture_id={self.lecture_id}>"


class Summary(Base):
    __tablename__ = "summaries"

    id: Mapped[uuid.UUID] = _uuid_pk()
    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("teacher_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    file_url: Mapped[str] = mapped_column(String(500), nullable=False)
    total_pages: Mapped[int | None] = mapped_column(Integer, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    teacher: Mapped["TeacherProfile"] = relationship(back_populates="summaries")

    def __repr__(self) -> str:
        return f"<Summary id={self.id} title={self.title!r}>"


# ============================================================
# 5. Exam Engine
# ============================================================

class Exam(Base):
    __tablename__ = "exams"

    id: Mapped[uuid.UUID] = _uuid_pk()
    teacher_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("teacher_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    duration_seconds: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    subject_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True
    )
    grade_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("grades.id", ondelete="SET NULL"), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    teacher: Mapped["TeacherProfile"] = relationship(back_populates="exams")
    subject: Mapped["Subject | None"] = relationship()
    grade: Mapped["Grade | None"] = relationship()

    questions: Mapped[list["ExamQuestion"]] = relationship(
        back_populates="exam",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="ExamQuestion.order_index",
    )
    attempts: Mapped[list["ExamAttempt"]] = relationship(
        back_populates="exam", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<Exam id={self.id} title={self.title!r}>"


class ExamQuestion(Base):
    """
    text and image_url are both nullable: a question may have text only,
    an image only, or both (per ExamPlayer's image-support update).
    """

    __tablename__ = "exam_questions"

    id: Mapped[uuid.UUID] = _uuid_pk()
    exam_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    text: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    exam: Mapped["Exam"] = relationship(back_populates="questions")

    options: Mapped[list["ExamQuestionOption"]] = relationship(
        back_populates="question",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="ExamQuestionOption.order_index",
    )

    def __repr__(self) -> str:
        return f"<ExamQuestion id={self.id} exam_id={self.exam_id} order={self.order_index}>"


class ExamQuestionOption(Base):
    __tablename__ = "exam_question_options"

    id: Mapped[uuid.UUID] = _uuid_pk()
    question_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("exam_questions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    option_text: Mapped[str] = mapped_column(String(300), nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    order_index: Mapped[int] = mapped_column(SmallInteger, nullable=False, default=0)

    question: Mapped["ExamQuestion"] = relationship(back_populates="options")

    def __repr__(self) -> str:
        return f"<ExamQuestionOption id={self.id} question_id={self.question_id}>"


class ExamAttempt(Base):
    """
    One student's single attempt at one exam. UNIQUE(exam_id, student_id)
    enforces the "one attempt only" business rule.

    score / is_passed are left NULL-able and are expected to be written
    back by the external grading microservice (via webhook or shared
    queue) rather than computed in this service.
    """

    __tablename__ = "exam_attempts"
    __table_args__ = (
        UniqueConstraint("exam_id", "student_id", name="uq_exam_attempt_once_per_student"),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    exam_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True
    )
    student_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("student_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    score: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    is_passed: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    exam: Mapped["Exam"] = relationship(back_populates="attempts")
    student: Mapped["StudentProfile"] = relationship(back_populates="exam_attempts")

    answers: Mapped[list["ExamAttemptAnswer"]] = relationship(
        back_populates="attempt", cascade="all, delete-orphan", passive_deletes=True
    )

    def __repr__(self) -> str:
        return f"<ExamAttempt id={self.id} exam_id={self.exam_id} student_id={self.student_id}>"


class ExamAttemptAnswer(Base):
    __tablename__ = "exam_attempt_answers"
    __table_args__ = (
        UniqueConstraint("attempt_id", "question_id", name="uq_answer_once_per_question"),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    attempt_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("exam_attempts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    question_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("exam_questions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    selected_option_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("exam_question_options.id", ondelete="SET NULL"), nullable=True
    )

    attempt: Mapped["ExamAttempt"] = relationship(back_populates="answers")
    question: Mapped["ExamQuestion"] = relationship()
    selected_option: Mapped["ExamQuestionOption | None"] = relationship()

    def __repr__(self) -> str:
        return f"<ExamAttemptAnswer attempt_id={self.attempt_id} question_id={self.question_id}>"