from pydantic import BaseModel
from typing import Optional


class ProdutoBase(BaseModel):
    nome: str
    descricao: Optional[str] = None
    preco: float
    url_foto: Optional[str] = None
    categoria: str = "Alimento"  

class ProdutoCreate(ProdutoBase):
    pass

class ProdutoResponse(ProdutoBase):
    id: int
    class Config:
        from_attributes = True


class DashboardResponse(BaseModel):
    total_pedidos: int
    faturamento_bruto: float


class ConfiguracaoLojaBase(BaseModel):
    nome_loja: str
    whatsapp_pedidos: str
    taxa_entrega: float

class ConfiguracaoLojaResponse(ConfiguracaoLojaBase):
    id: int

    class Config:
        from_attributes = True
        
class PedidoCreate(BaseModel):
    total_pedido: float
    mesa_observacao: str | None = None
    
    

class EnderecoBase(BaseModel):
    rua: str
    numero: str
    bairro: str
    complemento: str | None = None
    is_padrao: bool = False

class EnderecoCreate(EnderecoBase):
    pass

class EnderecoResponse(EnderecoBase):
    id: int
    class Config:
        from_attributes = True

class ClienteRegisto(BaseModel):
    nome: str
    email: str
    telefone: str
    password: str

class UsuarioResponse(BaseModel):
    id: int
    nome: str | None
    email: str
    telefone: str | None
    is_admin: bool
    enderecos: list[EnderecoResponse] = []

    class Config:
        from_attributes = True