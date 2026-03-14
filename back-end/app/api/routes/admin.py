from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.db.database import get_db
from app.models.models import Pedido, ConfiguracaoLoja 
from app.schemas.schemas import DashboardResponse, ConfiguracaoLojaBase, ConfiguracaoLojaResponse
import shutil
import uuid

router = APIRouter(prefix="/admin", tags=["Admin / Dashboard e Configurações"])

@router.get("/dashboard", response_model=DashboardResponse)
def obter_visao_financeira(db: Session = Depends(get_db)):
    """Visão Financeira: Total de Pedidos e Faturamento Bruto."""
    total_pedidos = db.query(Pedido).count()
    faturamento = db.query(func.sum(Pedido.total_pedido)).scalar() or 0.0
    
    return DashboardResponse(
        total_pedidos=total_pedidos,
        faturamento_bruto=faturamento
    )
    
@router.get("/configuracoes", response_model=ConfiguracaoLojaResponse)
def obter_configuracoes(db: Session = Depends(get_db)):
    """Retorna as configurações da loja. Cria uma padrão se a tabela estiver vazia."""
    config = db.query(ConfiguracaoLoja).first()
    if not config:
        config = ConfiguracaoLoja(nome_loja="Balcão 360", whatsapp_pedidos="5511999999999", taxa_entrega=0.0)
        db.add(config)
        db.commit()
        db.refresh(config)
    return config

@router.put("/configuracoes", response_model=ConfiguracaoLojaResponse)
def atualizar_configuracoes(nova_config: ConfiguracaoLojaBase, db: Session = Depends(get_db)):
    """Atualiza as configurações existentes da loja."""
    config = db.query(ConfiguracaoLoja).first()
    if not config:
        config = ConfiguracaoLoja(**nova_config.model_dump())
        db.add(config)
    else:
        config.nome_loja = nova_config.nome_loja
        config.whatsapp_pedidos = nova_config.whatsapp_pedidos
        config.taxa_entrega = nova_config.taxa_entrega
    
    db.commit()
    db.refresh(config)
    return config


@router.post("/upload-imagem")
async def upload_imagem(file: UploadFile = File(...)):
    """Recebe uma imagem, guarda na pasta estática e devolve a URL local."""
    extensao = file.filename.split(".")[-1]
    nome_arquivo = f"{uuid.uuid4()}.{extensao}"
    caminho_completo = f"app/static/uploads/{nome_arquivo}"
    
    
    with open(caminho_completo, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    
    return {"url_foto": f"http://localhost:8000/static/uploads/{nome_arquivo}"}