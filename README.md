# 🍔 Balcão 360 - SaaS de Delivery e Gestão

![Status](https://img.shields.io/badge/Status-Concluído-success)
![Python](https://img.shields.io/badge/Python-3.10+-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-00a393)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.0-38bdf8)

Este projeto foi desenvolvido como resolução do desafio técnico para a **Nexo Labs**. Trata-se de um sistema completo de delivery (Software as a Service) focado na experiência do utilizador final e na facilidade de gestão para o dono do restaurante.

---

## 📸 Vitrine do Projeto

### Visão do Cliente
| Catálogo Dinâmico | Sistema de Adicionais (Upsell) | Checkout Inteligente |
| :---: | :---: | :---: |
| ![Cardápio](docs/cardapio.png) | ![Modal Adicionais](docs/modal.png) | ![Carrinho](docs/carrinho.png) |

### Visão do Gestor (Admin)
![Painel de Controle](docs/painel_controle.png)

---

## ✨ Funcionalidades Implementadas

O projeto foi além do CRUD básico, implementando regras de negócio reais de um sistema de delivery:

### 👨‍💼 Visão Admin (Gestão)
- **Dashboard Financeiro:** Acompanhamento em tempo real do total de pedidos e faturamento bruto.
- **Catálogo de Produtos:** CRUD completo (Criar, Ler, Atualizar, Eliminar) de produtos.
- **Upload Local de Imagens:** Sistema inteligente de upload de fotos, que limpa automaticamente as imagens antigas do servidor quando um produto é apagado ou editado.
- **Configurações da Loja:** Painel para alterar o nome do estabelecimento, número do WhatsApp para receção de pedidos e taxa fixa de entrega.

### 📱 Visão Cliente (Front-end)
- **Navegação Dinâmica:** Cardápio gerado automaticamente e separado por categorias (Alimentos, Bebidas, Acompanhamentos, Adicionais) com menu de atalhos deslizante.
- **Sistema de Adicionais (Upsell):** Modais detalhados de produtos que permitem aos clientes incluir opcionais (ex: Bacon, Queijo) com cálculo dinâmico de preços.
- **Área do Cliente (Autenticação):** Sistema de Registo e Login protegido por JWT.
- **Gestão de Múltiplos Endereços:** O cliente pode cadastrar até 3 endereços de entrega distintos, definindo um deles como o "Padrão" para agilizar o checkout.
- **Checkout Inteligente via WhatsApp:** Geração automática da mensagem de pedido contendo itens, opcionais, troco, taxa de entrega, endereço do cliente e total.

---

## 🏗️ Arquitetura e Estrutura de Dados

Para garantir a escalabilidade do sistema, a base de dados e o fluxo de checkout foram estruturados de forma relacional e segura.

### Diagrama Entidade-Relacionamento (Base de Dados)
![Diagrama do Banco de Dados](docs/diagrama_bd.png)

### Fluxo do Checkout (Arquitetura)
![Diagrama de Fluxo do Checkout](docs/diagrama_fluxo.png)

---

## 🛠️ Tecnologias Utilizadas

- **Back-end:** Python, FastAPI, SQLAlchemy, Pydantic, JWT (Autenticação), Python-Multipart (Uploads).
- **Base de Dados:** PostgreSQL.
- **Front-end:** HTML5, Vanilla JavaScript (ES6+), Tailwind CSS (via CDN para máxima responsividade).

---

## 🚀 Como Rodar o Projeto Localmente

**1. Clone o repositório e aceda à pasta:**
```bash
git clone https://github.com/FernandoTinno/nexo_labs_challenge
```

**2. Crie e ative o seu ambiente virtual**
```bash
python -m venv venv
# No Windows:
venv\Scripts\activate
# No Linux/Mac:
source venv/bin/activate
```

**3. Instale as dependências exatas:**
```bash
pip install -r requeriments.txt
```

**4. Inicie o Servidor Back-end:**
```bash
cd back-end
uvicorn app.main:app --reload
```

**5. Aceda ao Front-end:**
```bash
Basta abrir o ficheiro front-end/index.html diretamente em qualquer navegador atual. O sistema criará automaticamente as tabelas e o utilizador Administrador padrão:

    Email: admin@balcao360.com

    Senha: admin123
```