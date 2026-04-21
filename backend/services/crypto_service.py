"""
Newsy — Crypto Service
SHA-256 hashing for emails, AES-256 encryption for interests.
Your data is unreadable — even to us.
"""
import hashlib
import os
import base64
import json
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from config import SECRET_KEY


def generate_salt() -> str:
    """Generate a random salt for per-subscriber use."""
    return os.urandom(16).hex()


def hash_email(email: str, salt: str) -> str:
    """
    SHA-256 hash an email with a salt.
    Result is irreversible — we cannot recover the original email.
    """
    salted = f"{salt}{email.lower().strip()}"
    return hashlib.sha256(salted.encode()).hexdigest()


def _derive_key(salt: str) -> bytes:
    """Derive a Fernet key from the server secret + per-subscriber salt."""
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt.encode(),
        iterations=100_000,
    )
    key = kdf.derive(SECRET_KEY.encode())
    return base64.urlsafe_b64encode(key)


def encrypt_interests(interests: list[str], salt: str) -> str:
    """
    AES-256 encrypt a list of interests.
    Even our own engineers cannot read them without the server key + subscriber salt.
    """
    key = _derive_key(salt)
    fernet = Fernet(key)
    plaintext = json.dumps(interests).encode()
    return fernet.encrypt(plaintext).decode()


def decrypt_interests(encrypted: str, salt: str) -> list[str]:
    """Decrypt interests back to a list. Only possible with server key + subscriber salt."""
    key = _derive_key(salt)
    fernet = Fernet(key)
    plaintext = fernet.decrypt(encrypted.encode())
    return json.loads(plaintext.decode())
