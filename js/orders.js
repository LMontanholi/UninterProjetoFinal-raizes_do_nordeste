// Pedidos: criar, listar, atualizar status

function getPedidos() {
    const user = getCurrentUser();
    if (!user) return [];
    const key = `pedidos_${user.id}`;
    const pedidos = localStorage.getItem(key);
    return pedidos ? JSON.parse(pedidos) : [];
}

function salvarPedidos(pedidos) {
    const user = getCurrentUser();
    if (!user) return;
    const key = `pedidos_${user.id}`;
    localStorage.setItem(key, JSON.stringify(pedidos));
}

// Criar novo pedido (chamado no pagamento)
function criarPedido(itens, totalPago, pontosGanhos, metodoPagamento = 'simulado') {
    const user = getCurrentUser();
    if (!user || user.visitante) {
        alert('Visitante não pode finalizar pedido. Faça login ou cadastre-se.');
        return null;
    }
    const pedidos = getPedidos();
    const novoPedido = {
        id: Date.now(),
        data: new Date().toISOString(),
        itens: itens.map(i => ({ nome: i.nome, quantidade: i.quantidade, preco: i.preco })),
        total: totalPago,
        pontosGanhos: pontosGanhos,
        status: 'Recebido', // Recebido -> Em preparo -> Pronto -> Entregue
        metodoPagamento,
        unidade: localStorage.getItem('unidadeAtual') || 'centro'
    };
    pedidos.unshift(novoPedido);
    salvarPedidos(pedidos);
    // Atualizar pontos do usuário
    atualizarPontosUsuario(pontosGanhos);
    return novoPedido;
}

// Atualizar status de um pedido (usado pelo admin)
function atualizarStatusPedido(userId, pedidoId, novoStatus) {
    const key = `pedidos_${userId}`;
    let pedidos = localStorage.getItem(key);
    if (!pedidos) return false;
    pedidos = JSON.parse(pedidos);
    const index = pedidos.findIndex(p => p.id === pedidoId);
    if (index === -1) return false;
    pedidos[index].status = novoStatus;
    localStorage.setItem(key, JSON.stringify(pedidos));
    return true;
}

// Obter último pedido do usuário (para acompanhamento)
function getUltimoPedido() {
    const pedidos = getPedidos();
    if (pedidos.length === 0) return null;
    return pedidos[0];
}

// Listar todos os pedidos de todos os usuários (para admin)
function getAllPedidos() {
    const users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
    let todosPedidos = [];
    for (let user of users) {
        const key = `pedidos_${user.id}`;
        const pedidos = localStorage.getItem(key);
        if (pedidos) {
            const lista = JSON.parse(pedidos);
            todosPedidos.push(...lista.map(p => ({ ...p, cliente: user.nome, userId: user.id })));
        }
    }
    // Ordenar por data decrescente
    todosPedidos.sort((a,b) => new Date(b.data) - new Date(a.data));
    return todosPedidos;
}