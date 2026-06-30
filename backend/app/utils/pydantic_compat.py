from __future__ import annotations

from typing import Any


def to_dict(value: Any) -> Any:
    """Convert Pydantic models to dictionaries across Pydantic v1/v2."""
    if value is None:
        return None
    if hasattr(value, "model_dump"):
        return value.model_dump()
    if hasattr(value, "dict"):
        return value.dict()
    if isinstance(value, list):
        return [to_dict(item) for item in value]
    if isinstance(value, dict):
        return {key: to_dict(item) for key, item in value.items()}
    return value
