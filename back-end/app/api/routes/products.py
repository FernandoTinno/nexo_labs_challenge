from fastapi import APIRouter, Depends, status, HTTPException
import os
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import Produto, Pedido
from app.schemas.schemas import ProdutoCreate, ProdutoResponse, PedidoCreate

router = APIRouter(prefix="/produtos", tags=["Produtos / Cardápio"])

def apagar_imagem_fisica(url_foto: str):
    """Verifica se o produto tem uma imagem local e apaga-a do disco."""
    if url_foto and "/static/uploads/" in url_foto:
        
        nome_arquivo = url_foto.split("/")[-1]
        caminho_arquivo = f"app/static/uploads/{nome_arquivo}"
        
        if os.path.exists(caminho_arquivo):
            os.remove(caminho_arquivo)

@router.get("/", response_model=List[ProdutoResponse])
def listar_cardapio(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Visão Cliente: Lista os produtos do cardápio."""
    return db.query(Produto).offset(skip).limit(limit).all()

@router.post("/", response_model=ProdutoResponse, status_code=status.HTTP_201_CREATED)
def criar_produto(product_data: ProdutoCreate, db: Session = Depends(get_db)):
    """Visão Admin: Adiciona produto ao catálogo."""
    new_product = Produto(**product_data.model_dump())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

@router.delete("/{produto_id}", status_code=status.HTTP_204_NO_CONTENT)
def deletar_produto(produto_id: int, db: Session = Depends(get_db)):
    """Visão Admin: Remove um produto e a sua imagem do catálogo."""
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    
    if not produto:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produto não encontrado")
    
    
    apagar_imagem_fisica(produto.url_foto)
    
    db.delete(produto)
    db.commit()
    return None

from app.models.models import Pedido
from app.schemas.schemas import PedidoCreate

@router.post("/pedidos/", status_code=status.HTTP_201_CREATED)
def registrar_pedido(pedido_data: PedidoCreate, db: Session = Depends(get_db)):
    """Visão Cliente: Registra o pedido no banco de dados para o Dashboard do Admin."""
    novo_pedido = Pedido(
        total_pedido=pedido_data.total_pedido,
        mesa_observacao=pedido_data.mesa_observacao
    )
    db.add(novo_pedido)
    db.commit()
    return {"mensagem": "Pedido registrado com sucesso"}

@router.put("/{produto_id}", response_model=ProdutoResponse)
def atualizar_produto(produto_id: int, product_data: ProdutoCreate, db: Session = Depends(get_db)):
    """Visão Admin: Atualiza os dados de um produto existente e limpa imagens velhas."""
    produto = db.query(Produto).filter(Produto.id == produto_id).first()
    
    if not produto:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produto não encontrado")
    
    
    if produto.url_foto != product_data.url_foto:
        apagar_imagem_fisica(produto.url_foto) 
    
    
    produto.nome = product_data.nome
    produto.descricao = product_data.descricao
    produto.preco = product_data.preco
    produto.url_foto = product_data.url_foto
    produto.categoria = product_data.categoria
    
    db.commit()
    db.refresh(produto)
    return produto