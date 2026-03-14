from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import User, Endereco
from app.schemas.schemas import UsuarioResponse, EnderecoCreate, EnderecoResponse
from app.api.routes.auth import obter_usuario_atual

router = APIRouter(prefix="/clientes", tags=["Área do Cliente"])

@router.get("/me", response_model=UsuarioResponse)
def ler_meu_perfil(usuario_atual: User = Depends(obter_usuario_atual)):
    """Retorna os dados do cliente logado, incluindo os seus endereços cadastrados."""
    return usuario_atual

@router.post("/enderecos", response_model=EnderecoResponse)
def adicionar_endereco(endereco: EnderecoCreate, db: Session = Depends(get_db), usuario_atual: User = Depends(obter_usuario_atual)):
    """Adiciona um novo endereço. Limite de 3 endereços por cliente."""
    total_enderecos = db.query(Endereco).filter(Endereco.user_id == usuario_atual.id).count()
    if total_enderecos >= 3:
        raise HTTPException(status_code=400, detail="Limite máximo de 3 endereços atingido.")
        
    if endereco.is_padrao or total_enderecos == 0:
        endereco.is_padrao = True 
        db.query(Endereco).filter(Endereco.user_id == usuario_atual.id).update({"is_padrao": False})
        
    novo_endereco = Endereco(**endereco.model_dump(), user_id=usuario_atual.id)
    db.add(novo_endereco)
    db.commit()
    db.refresh(novo_endereco)
    return novo_endereco

@router.delete("/enderecos/{endereco_id}", status_code=status.HTTP_204_NO_CONTENT)
def remover_endereco(endereco_id: int, db: Session = Depends(get_db), usuario_atual: User = Depends(obter_usuario_atual)):
    """Remove um endereço da conta do cliente."""
    endereco = db.query(Endereco).filter(Endereco.id == endereco_id, Endereco.user_id == usuario_atual.id).first()
    if not endereco:
        raise HTTPException(status_code=404, detail="Endereço não encontrado.")
        
    db.delete(endereco)
    db.commit()
    

    if endereco.is_padrao:
        novo_padrao = db.query(Endereco).filter(Endereco.user_id == usuario_atual.id).first()
        if novo_padrao:
            novo_padrao.is_padrao = True
            db.commit()
            
    return None
    
@router.put("/enderecos/{endereco_id}/padrao")
def definir_endereco_padrao(endereco_id: int, db: Session = Depends(get_db), usuario_atual: User = Depends(obter_usuario_atual)):
    """Muda o endereço principal de entrega."""
    endereco = db.query(Endereco).filter(Endereco.id == endereco_id, Endereco.user_id == usuario_atual.id).first()
    if not endereco:
        raise HTTPException(status_code=404, detail="Endereço não encontrado.")
        
    
    db.query(Endereco).filter(Endereco.user_id == usuario_atual.id).update({"is_padrao": False})
    endereco.is_padrao = True
    db.commit()
    return {"mensagem": "Endereço padrão atualizado com sucesso!"}