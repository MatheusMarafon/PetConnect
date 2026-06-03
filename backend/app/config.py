import os

class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://petconnect_user:petconnect_password@localhost:5433/petconnect_db")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "secret_key_de_teste")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

settings = Settings()
