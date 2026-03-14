from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.database import engine, Base
from app.api.routes import auth, products, admin, clients
import os
from fastapi.staticfiles import StaticFiles


Base.metadata.create_all(bind=engine)

from app.db.database import SessionLocal
from app.models.models import User
from app.core.security import get_password_hash

def criar_admin_padrao():
    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            admin = User(
                email="admin@balcao360.com",
                hashed_password=get_password_hash("admin123"),
                nome = "Administrador",
                is_admin = True
            )
            db.add(admin)
            db.commit()
    finally:
        db.close()

criar_admin_padrao()

app= FastAPI(
    title="Balcão 360 API - Nexo Labs",
    version="1.0.0"
)


os.makedirs("app/static/uploads", exist_ok=True)


app.mount("/static", StaticFiles(directory="app/static"), name="static")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router)
app.include_router(products.router)
app.include_router(admin.router)
app.include_router(clients.router)