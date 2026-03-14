let carrinho = [];
let configuracoesLoja = null;
let produtoEmEdicaoId = null;
const API_URL = 'http://localhost:8000/produtos/';
const NUMERO_WHATSAPP = '18981366647'; 
let produtosCatalogo = [];
let produtoAtualModal = null; 
let quantidadeModal = 1; 




async function carregarProdutos() {
    try {
        const response = await fetch(API_URL);
        const produtos = await response.json();
        produtosCatalogo = produtos;
        renderizarProdutos(produtos);
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
    }
}

// === FUNÇÃO DO DASHBOARD FINANCEIRO ===
async function carregarDashboard() {
    const dashPedidos = document.getElementById('dash-pedidos');
    const dashFaturamento = document.getElementById('dash-faturamento');

    // Só executa se os elementos existirem na tela (ou seja, se estiver no admin.html)
    if (!dashPedidos || !dashFaturamento) return;

    try {
        const response = await fetch('http://localhost:8000/admin/dashboard');
        if (response.ok) {
            const data = await response.json();
            dashPedidos.innerText = data.total_pedidos;
            dashFaturamento.innerText = `R$ ${data.faturamento_bruto.toFixed(2)}`;
        }
    } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
    }
}

function renderizarProdutos(produtos) {
    const containerPrincipal = document.getElementById('container-cardapio');
    if (!containerPrincipal) return; // Só executa se estiver na página do cliente
    
    containerPrincipal.innerHTML = '';
    
    // A ordem das categorias que aparecerão na tela
    const categorias = ['Alimento', 'Bebida', 'Acompanhamento', 'Adicional'];

    categorias.forEach(categoria => {
        // Filtra os produtos para pegar só os desta categoria
        const produtosDaCategoria = produtos.filter(p => p.categoria === categoria);

        // Se tiver pelo menos um produto nessa categoria, cria a sessão na tela
        if (produtosDaCategoria.length > 0) {
            
            // Cria o HTML dos cards dos produtos dessa categoria
            let cardsHTML = '';
            produtosDaCategoria.forEach(produto => {
                cardsHTML += `
                    <div class="bg-white rounded-lg shadow-md overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                        <img src="${produto.url_foto || 'https://via.placeholder.com/300x200?text=Sem+Foto'}" alt="${produto.nome}" class="w-full h-48 object-cover">
                        <div class="p-4 flex-1 flex flex-col justify-between">
                            <div>
                                <h4 class="text-xl font-bold mb-2">${produto.nome}</h4>
                                <p class="text-gray-600 text-sm mb-4 line-clamp-2">${produto.descricao || ''}</p>
                            </div>
                            <div class="flex justify-between items-center mt-4">
                                <span class="text-lg font-extrabold text-green-600">R$ ${produto.preco.toFixed(2)}</span>
                                <button onclick="abrirModalProduto(${produto.id})" class="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition font-bold shadow">
                                    Detalhes
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });

            // Monta a sessão completa (Título + Grade de Cards)
            // A classe 'scroll-mt-32' evita que o cabeçalho esconda o título quando o usuário clica no menu
            containerPrincipal.innerHTML += `
                <section id="sessao-${categoria.toLowerCase()}" class="mb-12 scroll-mt-32">
                    <h3 class="text-2xl font-bold mb-6 border-b-2 border-red-600 pb-2 flex items-center gap-2">
                        ${categoria}s
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        ${cardsHTML}
                    </div>
                </section>
            `;
        }
    });
}


// === FUNÇÕES DO MODAL DE PRODUTO E ADICIONAIS ===

function abrirModalProduto(id) {
    produtoAtualModal = produtosCatalogo.find(p => p.id === id);
    if (!produtoAtualModal) return;

    quantidadeModal = 1; // Reseta a quantidade
    document.getElementById('modal-prod-qtd').innerText = quantidadeModal;
    
    // Preenche os dados visuais
    document.getElementById('modal-prod-img').src = produtoAtualModal.url_foto || 'https://via.placeholder.com/300x200?text=Sem+Foto';
    document.getElementById('modal-prod-nome').innerText = produtoAtualModal.nome;
    document.getElementById('modal-prod-desc').innerText = produtoAtualModal.descricao || '';
    document.getElementById('modal-prod-preco').innerText = `R$ ${produtoAtualModal.preco.toFixed(2)}`;

    // Lógica dos Adicionais
    const containerAdicionais = document.getElementById('container-adicionais-modal');
    const listaAdicionais = document.getElementById('lista-adicionais-modal');
    
    // Só mostra adicionais se o item for um "Alimento"
    if (produtoAtualModal.categoria === 'Alimento') {
        const adicionaisDisponiveis = produtosCatalogo.filter(p => p.categoria === 'Adicional');
        
        if (adicionaisDisponiveis.length > 0) {
            containerAdicionais.classList.remove('hidden');
            listaAdicionais.innerHTML = ''; // Limpa a lista
            
            adicionaisDisponiveis.forEach(adic => {
                listaAdicionais.innerHTML += `
                    <label class="flex items-center justify-between p-2 border rounded hover:bg-gray-50 cursor-pointer">
                        <div class="flex items-center">
                            <input type="checkbox" value="${adic.id}" class="checkbox-adicional w-5 h-5 text-red-600 rounded border-gray-300 focus:ring-red-500">
                            <span class="ml-3 font-medium">${adic.nome}</span>
                        </div>
                        <span class="text-green-600 font-bold">+ R$ ${adic.preco.toFixed(2)}</span>
                    </label>
                `;
            });
        } else {
            containerAdicionais.classList.add('hidden');
        }
    } else {
        containerAdicionais.classList.add('hidden');
        listaAdicionais.innerHTML = '';
    }

    document.getElementById('modal-produto').classList.remove('hidden');
}

function fecharModalProduto() {
    document.getElementById('modal-produto').classList.add('hidden');
    produtoAtualModal = null;
    
    const listaAdicionais = document.getElementById('lista-adicionais-modal');
    if (listaAdicionais) {
        listaAdicionais.innerHTML = ''; 
    }
}

function alterarQtdModal(valor) {
    if (quantidadeModal + valor >= 1) {
        quantidadeModal += valor;
        document.getElementById('modal-prod-qtd').innerText = quantidadeModal;
    }
}


// === FUNÇÕES DE CARRINHO E CHECKOUT ATUALIZADAS ===

function adicionarItemComAdicionais() {
    if (!produtoAtualModal) return;

    // Recolhe os adicionais marcados nas checkboxes
    const checkboxes = document.querySelectorAll('.checkbox-adicional:checked');
    let listaAdicionaisEscolhidos = [];
    
    checkboxes.forEach(chk => {
        const adicId = parseInt(chk.value);
        const adicCompleto = produtosCatalogo.find(p => p.id === adicId);
        if (adicCompleto) {
            listaAdicionaisEscolhidos.push({
                id: adicCompleto.id,
                nome: adicCompleto.nome,
                preco: adicCompleto.preco
            });
        }
    });

    // Cria o objeto para o carrinho
    const itemParaCarrinho = {
        idUnico: Date.now(), // Gera um ID único para este conjunto no carrinho
        idProduto: produtoAtualModal.id,
        nome: produtoAtualModal.nome,
        precoBase: produtoAtualModal.preco,
        quantidade: quantidadeModal,
        adicionais: listaAdicionaisEscolhidos
    };

    carrinho.push(itemParaCarrinho);
    
    fecharModalProduto();
    atualizarCarrinho();
    
    // Pequeno feedback visual
    const btnCarrinho = document.getElementById('btn-carrinho');
    btnCarrinho.classList.add('animate-bounce');
    setTimeout(() => btnCarrinho.classList.remove('animate-bounce'), 1000);
}

function atualizarCarrinho() {
    const contador = document.getElementById('contador-carrinho');
    if(contador) contador.innerText = carrinho.reduce((total, item) => total + item.quantidade, 0);

    const listaItens = document.getElementById('itens-carrinho');
    const totalElement = document.getElementById('total-carrinho');
    
    if (listaItens && totalElement) {
        listaItens.innerHTML = '';
        let totalFinal = 0;

        carrinho.forEach(item => {
            // Calcula o preço do item + os adicionais dele
            let custoAdicionais = item.adicionais.reduce((soma, adic) => soma + adic.preco, 0);
            let subtotalItem = (item.precoBase + custoAdicionais) * item.quantidade;
            totalFinal += subtotalItem;

            // HTML dos adicionais (sub-lista)
            let htmlAdicionais = '';
            if (item.adicionais.length > 0) {
                htmlAdicionais = '<ul class="text-xs text-gray-500 mt-1 pl-2 border-l-2 border-red-300">';
                item.adicionais.forEach(a => {
                    htmlAdicionais += `<li>+ ${a.nome} (R$ ${a.preco.toFixed(2)})</li>`;
                });
                htmlAdicionais += '</ul>';
            }

            listaItens.innerHTML += `
                <div class="flex justify-between items-start border-b pb-3 mb-3">
                    <div class="flex-1">
                        <p class="font-bold text-gray-800">${item.quantidade}x ${item.nome}</p>
                        ${htmlAdicionais}
                    </div>
                    <div class="text-right ml-4">
                        <p class="font-bold text-gray-800">R$ ${subtotalItem.toFixed(2)}</p>
                        <button onclick="removerItemCarrinho(${item.idUnico})" class="text-xs text-red-500 hover:text-red-700 mt-1 underline">Remover</button>
                    </div>
                </div>
            `;
        });

        // Taxa de Entrega
        if (configuracoesLoja && configuracoesLoja.taxa_entrega > 0 && carrinho.length > 0) {
            listaItens.innerHTML += `
                <div class="flex justify-between items-center text-gray-600 pt-2 bg-gray-50 p-2 rounded">
                    <p class="font-semibold">🛵 Taxa de Entrega</p>
                    <p class="font-bold">R$ ${configuracoesLoja.taxa_entrega.toFixed(2)}</p>
                </div>
            `;
            totalFinal += configuracoesLoja.taxa_entrega;
        }

        totalElement.innerText = `R$ ${totalFinal.toFixed(2)}`;
    }
}

// Pequena função para permitir que o cliente remova um item se desistir
function removerItemCarrinho(idUnico) {
    carrinho = carrinho.filter(item => item.idUnico !== idUnico);
    atualizarCarrinho();
}

async function finalizarPedidoWhatsApp() {
    if (carrinho.length === 0) {
        alert("O seu carrinho está vazio!");
        return;
    }

    // 1. Pegamos todas as variáveis da tela e configurações primeiro
    const formaPgto = document.getElementById('forma-pagamento').value;
    const valorTroco = document.getElementById('valor-troco').value;
    const nomeDaLoja = configuracoesLoja ? configuracoesLoja.nome_loja : 'BALCÃO 360';
    const mesaObs = document.getElementById('mesa-obs').value;
    const nomeCliente = clienteLogado ? clienteLogado.nome : "Cliente";

    // 2. Lógica para descobrir o endereço
    let enderecoEntrega = "Retirada no Balcão";
    if (clienteLogado && clienteLogado.enderecos.length > 0) {
        const endSelecionadoRadio = document.querySelector('input[name="endereco_selecionado"]:checked');
        if (endSelecionadoRadio) {
            const endId = parseInt(endSelecionadoRadio.value);
            const end = clienteLogado.enderecos.find(e => e.id === endId);
            if (end) {
                enderecoEntrega = `${end.rua}, ${end.numero} - ${end.bairro} ${end.complemento ? '(' + end.complemento + ')' : ''}`;
            }
        }
    }

    // 3. Montamos o texto base APENAS UMA VEZ (agora o nomeDaLoja já existe!)
    let texto = `*NOVO PEDIDO - ${nomeDaLoja.toUpperCase()}*%0A`;
    texto += `*Cliente:* ${nomeCliente}%0A`;
    texto += `*Entrega:* ${enderecoEntrega}%0A%0A`;
    if (mesaObs) texto += `*Obs:* ${mesaObs}%0A%0A`;
    
    // 4. Calculamos os itens do carrinho
    let total = 0;
    carrinho.forEach(item => {
        let custoAdicionais = item.adicionais.reduce((soma, adic) => soma + adic.preco, 0);
        let subtotal = (item.precoBase + custoAdicionais) * item.quantidade;
        total += subtotal;

        texto += `🍔 *${item.quantidade}x ${item.nome}* - R$ ${subtotal.toFixed(2)}%0A`;
        
        if (item.adicionais.length > 0) {
            item.adicionais.forEach(a => {
                texto += `   ↳ + ${a.nome} (R$ ${a.preco.toFixed(2)})%0A`;
            });
        }
        texto += `%0A`; 
    });

    // 5. Taxas e Pagamento
    if (configuracoesLoja && configuracoesLoja.taxa_entrega > 0) {
        texto += `🛵 *Taxa de Entrega:* R$ ${configuracoesLoja.taxa_entrega.toFixed(2)}%0A`;
        total += configuracoesLoja.taxa_entrega;
    }

    texto += `%0A*TOTAL A PAGAR: R$ ${total.toFixed(2)}*%0A`;
    texto += `%0A💳 *Pagamento:* ${formaPgto}`;
    if (formaPgto.includes('Dinheiro') && valorTroco) {
        texto += ` (Troco para R$ ${valorTroco})`;
    }

    // 6. Registra no Dashboard
    try {
        await fetch('http://localhost:8000/produtos/pedidos/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                total_pedido: total,
                mesa_observacao: mesaObs || "Sem observações"
            })
        });

        carrinho = [];
        atualizarCarrinho();
        document.getElementById('modal-carrinho').classList.add('hidden');
    } catch (error) {
        console.error("Erro ao registar pedido:", error);
    }

    // 7. Abre o WhatsApp
    const numeroWhats = configuracoesLoja ? configuracoesLoja.whatsapp_pedidos : '5511999999999';
    const url = `https://wa.me/${numeroWhats}?text=${texto}`;
    window.open(url, '_blank');
}

// === EVENTOS DA INTERFACE ===
document.addEventListener('DOMContentLoaded', () => {
    verificarAcessoAdmin();
    carregarConfiguracoes();
    carregarDashboard();
    carregarProdutos();
    carregarTabelaAdmin();
    
    const formConfig = document.getElementById('form-config');
    if (formConfig) formConfig.addEventListener('submit', atualizarConfiguracoes);

    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', fazerLogin);
    }

    // Controles do Modal de Carrinho
    const btnCarrinho = document.getElementById('btn-carrinho');
    const modalCarrinho = document.getElementById('modal-carrinho');
    const btnFechar = document.getElementById('btn-fechar-carrinho');
    const btnFinalizar = document.getElementById('btn-finalizar-pedido');

    if (btnCarrinho) btnCarrinho.addEventListener('click', () => modalCarrinho.classList.remove('hidden'));
    if (btnFechar) btnFechar.addEventListener('click', () => modalCarrinho.classList.add('hidden'));
    if (btnFinalizar) btnFinalizar.addEventListener('click', finalizarPedidoWhatsApp);

    // === LÓGICA DO ADMIN ===
    const formProduto = document.getElementById('form-produto');
    if (formProduto) {
        formProduto.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            let urlFotoFinal = document.getElementById('prod-foto-url').value;
            const inputFile = document.getElementById('prod-foto-file');
            
            // 1. SE O UTILIZADOR SELECIONOU UMA IMAGEM NOVA, FAZ O UPLOAD PRIMEIRO
            if (inputFile.files.length > 0) {
                const formData = new FormData();
                formData.append('file', inputFile.files[0]);
                
                try {
                    const uploadRes = await fetch('http://localhost:8000/admin/upload-imagem', {
                        method: 'POST',
                        body: formData // Não usamos Content-Type aqui, o navegador gere isso automaticamente num FormData
                    });
                    
                    if (uploadRes.ok) {
                        const data = await uploadRes.json();
                        urlFotoFinal = data.url_foto; // Recebemos a URL final gerada pelo Back-end!
                    } else {
                        alert("Erro ao fazer upload da imagem.");
                        return; // Pára o processo se a imagem falhar
                    }
                } catch (error) {
                    console.error("Erro no upload:", error);
                    return;
                }
            }

            // 2. COM A URL PRONTA (NOVA OU ANTIGA), SALVA O PRODUTO NO BANCO
            const dadosProduto = {
                nome: document.getElementById('prod-nome').value,
                preco: parseFloat(document.getElementById('prod-preco').value),
                descricao: document.getElementById('prod-descricao').value,
                categoria: document.getElementById('prod-categoria').value,
                url_foto: urlFotoFinal // Usa a URL recém-criada ou a que já estava lá
            };

            const isEdicao = produtoEmEdicaoId !== null;
            const urlFetch = isEdicao ? `${API_URL}${produtoEmEdicaoId}` : API_URL;
            const metodoFetch = isEdicao ? 'PUT' : 'POST';

            try {
                const response = await fetch(urlFetch, {
                    method: metodoFetch,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dadosProduto)
                });

                if (response.ok) {
                    alert(isEdicao ? 'Produto atualizado com sucesso!' : 'Produto salvo com sucesso!');
                    formProduto.reset();
                    produtoEmEdicaoId = null;
                    document.getElementById('prod-foto-url').value = '';
                    document.getElementById('info-foto-atual').innerText = '';
                    
                    const btnSubmit = document.querySelector('#form-produto button[type="submit"]');
                    btnSubmit.innerText = "Salvar Produto";
                    btnSubmit.classList.replace('bg-green-600', 'bg-blue-600');
                    btnSubmit.classList.replace('hover:bg-green-700', 'hover:bg-blue-700');

                    carregarTabelaAdmin();
                } else {
                    alert('Erro ao salvar produto.');
                }
            } catch (error) {
                console.error("Erro:", error);
            }
        });
    }
});
// === FUNÇÕES DA VISÃO ADMIN ===

async function carregarTabelaAdmin() {
    const tabela = document.getElementById('tabela-produtos');
    if (!tabela) return; // Previne erro se estiver na página do cliente

    try {
        const response = await fetch(API_URL);
        const produtos = await response.json();
        
        tabela.innerHTML = '';
        produtos.forEach(produto => {
            tabela.innerHTML += `
                <tr class="hover:bg-gray-50">
                    <td class="py-2 px-4 border-b">${produto.id}</td>
                    <td class="py-2 px-4 border-b font-semibold">${produto.nome}</td>
                    <td class="py-2 px-4 border-b text-green-600 font-bold">R$ ${produto.preco.toFixed(2)}</td>
                    <td class="py-2 px-4 border-b text-center space-x-2">
                        <button onclick="prepararEdicao(${produto.id}, '${produto.nome}', ${produto.preco}, '${produto.descricao}', '${produto.url_foto}', '${produto.categoria}')" class="text-blue-600 hover:text-white font-bold px-3 py-1 bg-blue-100 hover:bg-blue-600 rounded transition">
                            Editar
                        </button>
                        <button onclick="apagarProduto(${produto.id})" class="text-red-600 hover:text-white font-bold px-3 py-1 bg-red-100 hover:bg-red-600 rounded transition">
                            Eliminar
                        </button>
                    </td>
                
                </tr>
            `;
        });
    } catch (error) {
        console.error("Erro ao carregar tabela do admin:", error);
    }
}

// Substitua a sua função prepararEdicao inteira por esta:
function prepararEdicao(id, nome, preco, descricao, url_foto, categoria) {
    produtoEmEdicaoId = id; 
    
    document.getElementById('prod-nome').value = nome;
    document.getElementById('prod-preco').value = preco;
    document.getElementById('prod-descricao').value = (descricao && descricao !== 'null') ? descricao : '';
    
    // Configura a imagem (esconde o link e avisa o utilizador)
    document.getElementById('prod-foto-file').value = ''; // Limpa o seletor de ficheiros
    if (url_foto && url_foto !== 'null' && url_foto !== 'undefined') {
        document.getElementById('prod-foto-url').value = url_foto;
        document.getElementById('info-foto-atual').innerText = "Este produto já tem uma imagem. Selecione um novo ficheiro apenas se quiser substituir.";
    } else {
        document.getElementById('prod-foto-url').value = '';
        document.getElementById('info-foto-atual').innerText = "";
    }
    
    if (categoria && categoria !== 'null' && categoria !== 'undefined') {
        document.getElementById('prod-categoria').value = categoria;
    }
    
    const btnSubmit = document.querySelector('#form-produto button[type="submit"]');
    btnSubmit.innerText = "Atualizar Produto";
    btnSubmit.classList.replace('bg-blue-600', 'bg-green-600');
    btnSubmit.classList.replace('hover:bg-blue-700', 'hover:bg-green-700');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function apagarProduto(id) {
    if (!confirm("Tem a certeza que deseja eliminar este produto?")) return;

    try {
        const response = await fetch(`${API_URL}${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert("Produto eliminado com sucesso!");
            carregarTabelaAdmin(); // Recarrega a tabela imediatamente
        } else {
            alert("Erro ao eliminar o produto.");
        }
    } catch (error) {
        console.error("Erro ao eliminar:", error);
    }
}

// === FUNÇÕES DE AUTENTICAÇÃO (LOGIN) ===
async function fazerLogin(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // O FastAPI (OAuth2) espera os dados no formato de formulário padrão (URL Encoded)
    const formData = new URLSearchParams();
    formData.append('username', email); // FastAPI usa 'username' por padrão
    formData.append('password', password);

    try {
        const response = await fetch('http://localhost:8000/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            // Guarda o Token (chave de acesso) no navegador
            localStorage.setItem('token', data.access_token);
            // Redireciona para o painel admin
            window.location.href = 'admin.html';
        } else {
            alert('E-mail ou senha incorretos!');
        }
    } catch (error) {
        console.error('Erro ao fazer login:', error);
    }
}

function verificarAcessoAdmin() {
    // Se o usuário tentar acessar a página admin sem o token, manda ele de volta pro login
    if (window.location.pathname.includes('admin.html')) {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'login.html';
        }
    }
}

function fazerLogout() {
    localStorage.removeItem('token');
    window.location.href = 'login.html';
}

async function carregarConfiguracoes() {
    try {
        const response = await fetch('http://localhost:8000/admin/configuracoes');
        if (response.ok) {
            configuracoesLoja = await response.json();
            
            // Atualiza o nome da loja no cabeçalho do Cliente (se existir o elemento)
            const tituloLoja = document.getElementById('titulo-loja');
            if (tituloLoja) tituloLoja.innerText = `🍔 ${configuracoesLoja.nome_loja}`;

            // Preenche os campos do formulário no painel Admin (se existir o elemento)
            const inputNome = document.getElementById('config-nome');
            if (inputNome) {
                inputNome.value = configuracoesLoja.nome_loja;
                document.getElementById('config-whats').value = configuracoesLoja.whatsapp_pedidos;
                document.getElementById('config-taxa').value = configuracoesLoja.taxa_entrega;
            }
        }
    } catch (error) {
        console.error("Erro ao carregar configurações:", error);
    }
}

async function atualizarConfiguracoes(event) {
    event.preventDefault();
    const novasConfigs = {
        nome_loja: document.getElementById('config-nome').value,
        whatsapp_pedidos: document.getElementById('config-whats').value,
        taxa_entrega: parseFloat(document.getElementById('config-taxa').value)
    };

    try {
        const response = await fetch('http://localhost:8000/admin/configuracoes', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(novasConfigs)
        });

        if (response.ok) {
            alert('Configurações salvas com sucesso!');
            carregarConfiguracoes(); // Atualiza os dados imediatamente na tela
        } else {
            alert('Erro ao atualizar configurações.');
        }
    } catch (error) {
        console.error("Erro:", error);
    }
}

function mostrarTroco() {
    const formaPgto = document.getElementById('forma-pagamento').value;
    const divTroco = document.getElementById('div-troco');
    
    if (formaPgto.includes('Dinheiro')) {
        divTroco.classList.remove('hidden');
    } else {
        divTroco.classList.add('hidden');
        document.getElementById('valor-troco').value = ''; // Limpa o valor se trocar a forma
    }
}

// =========================================================
// === SISTEMA DE CLIENTES (LOGIN, CADASTRO E ENDEREÇOS) ===
// =========================================================
let clienteLogado = null;

// --- Gestão de Interface (Modais e Abas) ---
function abrirModalAuth() { document.getElementById('modal-auth').classList.remove('hidden'); }
function fecharModalAuth() { document.getElementById('modal-auth').classList.add('hidden'); }
function abrirModalEndereco() { document.getElementById('modal-endereco').classList.remove('hidden'); }
function fecharModalEndereco() { document.getElementById('modal-endereco').classList.add('hidden'); }

function alternarAbaAuth(aba) {
    const formLogin = document.getElementById('form-cliente-login');
    const formCad = document.getElementById('form-cliente-cadastro');
    const tabLogin = document.getElementById('tab-login');
    const tabCad = document.getElementById('tab-cadastro');

    if (aba === 'login') {
        formLogin.classList.remove('hidden'); formCad.classList.add('hidden');
        tabLogin.classList.add('border-red-600', 'text-red-600'); tabLogin.classList.remove('text-gray-500', 'border-transparent');
        tabCad.classList.remove('border-red-600', 'text-red-600'); tabCad.classList.add('text-gray-500', 'border-transparent');
    } else {
        formCad.classList.remove('hidden'); formLogin.classList.add('hidden');
        tabCad.classList.add('border-red-600', 'text-red-600'); tabCad.classList.remove('text-gray-500', 'border-transparent');
        tabLogin.classList.remove('border-red-600', 'text-red-600'); tabLogin.classList.add('text-gray-500', 'border-transparent');
    }
}

// --- Autenticação (API) ---
async function carregarPerfilCliente() {
    const token = localStorage.getItem('tokenCliente');
    if (!token) return;

    try {
        const res = await fetch('http://localhost:8000/clientes/me', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            clienteLogado = await res.json();
            atualizarInterfaceCliente();
        } else {
            localStorage.removeItem('tokenCliente');
            clienteLogado = null;
        }
    } catch (e) { console.error(e); }
}

function atualizarInterfaceCliente() {
    const areaHeader = document.getElementById('area-auth-header');
    const alertaCarrinho = document.getElementById('alerta-login-carrinho');
    const areaEnderecos = document.getElementById('area-enderecos-cliente');

    if (clienteLogado) {
        // Atualiza Cabeçalho
        areaHeader.innerHTML = `Olá, <b>${clienteLogado.nome.split(' ')[0]}</b>! <button onclick="logoutCliente()" class="ml-2 text-xs text-red-200 hover:underline">Sair</button>`;
        
        // Atualiza Carrinho
        if(alertaCarrinho) alertaCarrinho.classList.add('hidden');
        if(areaEnderecos) {
            areaEnderecos.classList.remove('hidden');
            renderizarEnderecosCarrinho();
        }
    } else {
        areaHeader.innerHTML = `<button onclick="abrirModalAuth()" class="hover:underline">Entrar / Cadastrar</button>`;
        if(alertaCarrinho) alertaCarrinho.classList.remove('hidden');
        if(areaEnderecos) areaEnderecos.classList.add('hidden');
    }
}

function logoutCliente() {
    localStorage.removeItem('tokenCliente');
    clienteLogado = null;
    atualizarInterfaceCliente();
    alert("Sessão terminada.");
}

// --- Endereços (API e Renderização) ---
function renderizarEnderecosCarrinho() {
    const lista = document.getElementById('lista-enderecos');
    const btnAdd = document.getElementById('btn-add-endereco');
    lista.innerHTML = '';

    if (clienteLogado.enderecos.length >= 3) {
        btnAdd.classList.add('hidden'); // Esconde botão se já tem 3
    } else {
        btnAdd.classList.remove('hidden');
    }

    if (clienteLogado.enderecos.length === 0) {
        lista.innerHTML = '<p class="text-sm text-gray-500">Nenhum endereço cadastrado.</p>';
        return;
    }

    clienteLogado.enderecos.forEach(end => {
        const isChecked = end.is_padrao ? 'checked' : '';
        lista.innerHTML += `
            <label class="flex items-start gap-3 p-2 border rounded cursor-pointer hover:bg-gray-50 ${end.is_padrao ? 'border-red-400 bg-red-50' : ''}">
                <input type="radio" name="endereco_selecionado" value="${end.id}" ${isChecked} onchange="definirPadrao(${end.id})" class="mt-1 text-red-600 focus:ring-red-500">
                <div class="flex-1">
                    <p class="text-sm font-bold text-gray-800">${end.rua}, ${end.numero} ${end.is_padrao ? '<span class="text-xs bg-red-100 text-red-600 px-1 rounded ml-1">Padrão</span>' : ''}</p>
                    <p class="text-xs text-gray-600">${end.bairro} ${end.complemento ? ' - ' + end.complemento : ''}</p>
                </div>
                <button type="button" onclick="removerEndereco(${end.id}, event)" class="text-red-500 hover:text-red-700 text-xs font-bold underline">Remover</button>
            </label>
        `;
    });
}

async function definirPadrao(idEndereco) {
    const token = localStorage.getItem('tokenCliente');
    await fetch(`http://localhost:8000/clientes/enderecos/${idEndereco}/padrao`, {
        method: 'PUT', headers: { 'Authorization': `Bearer ${token}` }
    });
    carregarPerfilCliente(); // Recarrega para atualizar a tela
}

async function removerEndereco(idEndereco, event) {
    event.preventDefault(); // Evita marcar o radio button ao clicar em remover
    if(!confirm("Remover este endereço?")) return;
    
    const token = localStorage.getItem('tokenCliente');
    await fetch(`http://localhost:8000/clientes/enderecos/${idEndereco}`, {
        method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    });
    carregarPerfilCliente();
}

// --- Eventos de Submit (Login, Cadastro e Novo Endereço) ---
document.addEventListener('DOMContentLoaded', () => {
    carregarPerfilCliente(); // Executa assim que a página carrega!

    // Login Cliente
    const formLogin = document.getElementById('form-cliente-login');
    if (formLogin) {
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new URLSearchParams();
            formData.append('username', document.getElementById('login-email').value);
            formData.append('password', document.getElementById('login-senha').value);

            const res = await fetch('http://localhost:8000/login', {
                method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: formData
            });
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('tokenCliente', data.access_token);
                fecharModalAuth();
                carregarPerfilCliente();
            } else { alert("E-mail ou senha incorretos!"); }
        });
    }

    // Cadastro Cliente
    const formCad = document.getElementById('form-cliente-cadastro');
    if (formCad) {
        formCad.addEventListener('submit', async (e) => {
            e.preventDefault();
            const dados = {
                nome: document.getElementById('cad-nome').value,
                email: document.getElementById('cad-email').value,
                telefone: document.getElementById('cad-telefone').value,
                password: document.getElementById('cad-senha').value
            };
            const res = await fetch('http://localhost:8000/registrar', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados)
            });
            if (res.ok) {
                alert("Conta criada! Faça login agora.");
                alternarAbaAuth('login');
                document.getElementById('login-email').value = dados.email;
            } else { alert("Erro ao criar conta. O e-mail já existe?"); }
        });
    }

    // Adicionar Endereço
    const formEnd = document.getElementById('form-novo-endereco');
    if (formEnd) {
        formEnd.addEventListener('submit', async (e) => {
            e.preventDefault();
            const dados = {
                rua: document.getElementById('end-rua').value,
                numero: document.getElementById('end-numero').value,
                bairro: document.getElementById('end-bairro').value,
                complemento: document.getElementById('end-complemento').value,
                is_padrao: document.getElementById('end-padrao').checked
            };
            const token = localStorage.getItem('tokenCliente');
            const res = await fetch('http://localhost:8000/clientes/enderecos', {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(dados)
            });
            if (res.ok) {
                fecharModalEndereco();
                formEnd.reset();
                carregarPerfilCliente();
            } else { alert("Erro ao salvar endereço. Limite de 3 atingido?"); }
        });
    }
});