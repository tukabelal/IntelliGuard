"""Password hashing and token handling."""

from __future__ import annotations

import pytest

from app.security import (
    TokenError,
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_round_trip():
    stored = hash_password("correct horse battery staple")
    assert stored != "correct horse battery staple"
    assert verify_password("correct horse battery staple", stored)
    assert not verify_password("wrong password", stored)


def test_passwords_longer_than_72_bytes_are_truncated_consistently():
    password = "a" * 100
    stored = hash_password(password)
    assert verify_password("a" * 72, stored)
    assert verify_password(password, stored)


def test_malformed_hash_is_a_failed_check_not_a_crash():
    assert verify_password("anything", "not-a-bcrypt-hash") is False


def test_token_round_trip():
    token = create_access_token(user_id=7, role="admin")
    payload = decode_access_token(token)
    assert payload["user_id"] == 7
    assert payload["role"] == "admin"


def test_tampered_token_is_rejected():
    token = create_access_token(user_id=1, role="viewer")
    with pytest.raises(TokenError):
        decode_access_token(token[:-2] + "xx")
