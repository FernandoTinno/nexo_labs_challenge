from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from app.db.database import get_db
from app.models.models import User
from app.core.security import verify_password, create_access_token, get_password_hash
from app.schemas.schemas import ClienteRegisto
from app.core.config import settings

router = APIRouter(tags=["Authentication"])


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")


def obter_usuario_atual(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Não foi possível validar as credenciais",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    return user


@router.post("/registrar", status_code=status.HTTP_201_CREATED)
def registrar_cliente(cliente: ClienteRegisto, db: Session = Depends(get_db)):
    
    if db.query(User).filter(User.email == cliente.email).first():
        raise HTTPException(status_code=400, detail="Este email já está registado.")
        
    novo_usuario = User(
        nome=cliente.nome,
        email=cliente.email,
        telefone=cliente.telefone,
        hashed_password=get_password_hash(cliente.password),
        is_admin=False 
    )
    db.add(novo_usuario)
    db.commit()
    return {"mensagem": "Conta criada com sucesso!"}


@router.post("/login")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}