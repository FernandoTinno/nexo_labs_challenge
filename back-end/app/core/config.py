import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    """Configurações da aplicação Balcão 360."""
    app_name: str = "Balcão 360 API"
    
    db_password: str = os.getenv("DB_PASSWORD", "postgres")
    database_url: str = f"postgresql://postgres:{db_password}@localhost:5432/balcao360_db"
    
    secret_key: str = os.getenv("SECRET_KEY", "chave-secreta-muito-segura-aqui")
    algorithm: str = os.getenv("ALGORITHM", "HS256")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60))

settings = Settings()