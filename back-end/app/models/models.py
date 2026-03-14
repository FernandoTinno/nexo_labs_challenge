from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.db.database import Base


class User(Base):
    """Tabela unificada para Donos e Clientes"""
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    
    nome = Column(String, nullable=True)
    telefone = Column(String, nullable=True)
    is_admin = Column(Boolean, default=False) 

    enderecos = relationship("Endereco", back_populates="dono", cascade="all, delete-orphan")


class Endereco(Base):
    """Tabela para guardar até 3 endereços por cliente"""
    __tablename__ = "enderecos"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    
    rua = Column(String, nullable=False)
    numero = Column(String, nullable=False)
    bairro = Column(String, nullable=False)
    complemento = Column(String, nullable=True)
    is_padrao = Column(Boolean, default=False) 

    dono = relationship("User", back_populates="enderecos")


class Produto(Base):
    __tablename__ = "produtos"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True, nullable=False)
    descricao = Column(String)
    preco = Column(Float, nullable=False)
    url_foto = Column(String)
    categoria = Column(String, default="Alimento")
    

class ConfiguracaoLoja(Base):
    __tablename__ = "configuracoes"

    id = Column(Integer, primary_key=True, index=True)
    nome_loja = Column(String, default="Balcão 360")
    whatsapp_pedidos = Column(String, nullable=False, default="18981366647")
    taxa_entrega = Column(Float, default=0.0)


class Pedido(Base):
    """Para suprir a Visão Financeira (Dashboard)"""
    __tablename__ = "pedidos"
    id = Column(Integer, primary_key=True, index=True)
    total_pedido = Column(Float, nullable=False)
    mesa_observacao = Column(String) 
    data_criacao = Column(DateTime, default=lambda: datetime.now(timezone.utc))