"""Free question tracking that limits how many questions a visitor can ask without their own API key."""

import os
from contextlib import contextmanager
from ipaddress import IPv6Address, ip_address, ip_network

from fastapi import HTTPException, status
from sqlalchemy import update
from sqlalchemy.dialects.postgresql import insert

from app.api.database import SessionLocal
from app.api.models import FreeQuestionUsage



free_question_setting = os.getenv("FREE_QUESTION_LIMIT", "3")
FREE_QUESTION_LIMIT = int(free_question_setting)


def get_visitor(ip: str) -> str:
    """Identify a visitor by their internet address, which they can't reset by clearing cookies.

    One IPv6 connection comes with a huge block of addresses, so the whole block counts as one visitor.
    """
    address = ip_address(ip)
    if isinstance(address, IPv6Address):
        if address.ipv4_mapped:
            return str(address.ipv4_mapped)
        return str(ip_network((address.packed, 64), strict=False))
    return str(address)


def count_remaining(visitor: str) -> int:
    """Count the free questions a visitor has left."""
    with SessionLocal() as session:
        usage = session.get(FreeQuestionUsage, visitor)

    used = usage.used if usage else 0
    return max(FREE_QUESTION_LIMIT - used, 0)


@contextmanager
def free_question(visitor: str):
    """Use up one free question, and give it back if answering fails.

    The check and the count happen in a single database step before answering,
    so sending many questions at once can't go past the limit.
    """
    add_one = (
        insert(FreeQuestionUsage)
        .values(visitor=visitor, used=1)
        .on_conflict_do_update(
            index_elements=[FreeQuestionUsage.visitor],
            set_={"used": FreeQuestionUsage.used + 1},
            where=FreeQuestionUsage.used < FREE_QUESTION_LIMIT,
        )
        .returning(FreeQuestionUsage.used)
    )
    with SessionLocal.begin() as session:
        used = session.scalar(add_one)

    if used is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"You've used your {FREE_QUESTION_LIMIT} free questions. Add your own API key to continue.",
        )

    try:
        yield
    except Exception:
        give_back = (
            update(FreeQuestionUsage)
            .where(FreeQuestionUsage.visitor == visitor)
            .values(used=FreeQuestionUsage.used - 1)
        )
        with SessionLocal.begin() as session:
            session.execute(give_back)
        raise
