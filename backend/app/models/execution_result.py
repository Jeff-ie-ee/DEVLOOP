
from datetime import datetime

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class ExecutionResult(Base):
    __tablename__ = "execution_results"

    __table_args__ = (
        CheckConstraint(
            "execution_time_ms >= 0",
            name="ck_execution_result_time",
        ),
        CheckConstraint(
            "memory_used_kb >= 0",
            name="ck_execution_result_memory",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    execution_run_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("execution_runs.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    stdout: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False,
    )

    stderr: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False,
    )

    exit_code: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    execution_time_ms: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    memory_used_kb: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    output_truncated: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
