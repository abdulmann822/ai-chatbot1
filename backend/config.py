from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    # App
    APP_NAME: str = "AI Chatbot"
    DEBUG: bool = False

    # JWT Auth
    SECRET_KEY: str = "your-super-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database
    DATABASE_URL: str = "sqlite:///./chatbot.db"

    # Gemini API
    GEMINI_API_KEY: str = ""

    # Gemini Model
    GEMINI_MODEL: str = "gemini-2.5-flash"
    MAX_TOKENS: int = 1024

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
