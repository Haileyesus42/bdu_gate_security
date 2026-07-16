import datetime

import bcrypt
from jose import JWTError, jwt

from .config import settings

# Using bcrypt directly rather than passlib's CryptContext: passlib 1.7.x's bcrypt
# backend self-test is incompatible with bcrypt>=4.1 (passlib is unmaintained), and
# bcrypt's own API is simple enough not to need the wrapper anyway.


def hash_pin(pin: str) -> str:
    return bcrypt.hashpw(pin.encode(), bcrypt.gensalt()).decode()


def verify_pin(pin: str, pin_hash: str) -> bool:
    return bcrypt.checkpw(pin.encode(), pin_hash.encode())


def _create_token(subject: str, expires_delta: datetime.timedelta, token_type: str) -> str:
    now = datetime.datetime.now(datetime.timezone.utc)
    payload = {"sub": subject, "type": token_type, "iat": now, "exp": now + expires_delta}
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def create_access_token(gatekeeper_id: str) -> str:
    return _create_token(
        gatekeeper_id, datetime.timedelta(minutes=settings.access_token_minutes), "access"
    )


def create_refresh_token(gatekeeper_id: str) -> str:
    return _create_token(gatekeeper_id, datetime.timedelta(days=settings.refresh_token_days), "refresh")


class InvalidToken(Exception):
    pass


def decode_token(token: str, expected_type: str) -> str:
    """Returns the gatekeeper id (subject) if the token is valid and of the expected
    type ('access' or 'refresh'); raises InvalidToken otherwise."""
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
    except JWTError as exc:
        raise InvalidToken(str(exc)) from exc
    if payload.get("type") != expected_type:
        raise InvalidToken(f"expected a {expected_type} token")
    subject = payload.get("sub")
    if not subject:
        raise InvalidToken("token missing subject")
    return subject
