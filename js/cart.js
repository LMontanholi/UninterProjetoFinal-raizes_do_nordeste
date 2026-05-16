// Gerenciamento do carrinho de compras (localStorage por usuário)

window.getCarrinho = function() {
    const user = getCurrentUser();
    if (!user) return [];
    const key = `carrinho_${user.id}`;
    const carrinho = localStorage.getItem(key);
    return carrinho ? JSON.parse(carrinho) : [];
};

window.salvarCarrinho = function(carrinho) {
    const user = getCurrentUser();
    if (!user) return;
    const key = `carrinho_${user.id}`;
    localStorage.setItem(key, JSON.stringify(carrinho));
};

window.adicionarItemCarrinho = function(item) {
    const carrinho = window.getCarrinho();
    const existente = carrinho.find(i => i.id === item.id);
    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({ ...item, quantidade: 1 });
    }
    window.salvarCarrinho(carrinho);
};

window.removerItemCarrinho = function(index) {
    const carrinho = window.getCarrinho();
    carrinho.splice(index, 1);
    window.salvarCarrinho(carrinho);
};

window.limparCarrinho = function() {
    const user = getCurrentUser();
    if (user) localStorage.removeItem(`carrinho_${user.id}`);
};

window.calcularTotais = function() {
    const carrinho = window.getCarrinho();
    let subtotal = 0;
    let temCombo = false;
    for (let item of carrinho) {
        subtotal += item.preco * item.quantidade;
        if (item.combo) temCombo = true;
    }
    let desconto = 0;
    if (temCombo) desconto = subtotal * 0.1;
    const total = subtotal - desconto;
    return { subtotal, desconto, total, temCombo };
};

window.aplicarDescontoPontos = function(valorDesconto) {
    const user = getCurrentUser();
    if (user) {
        localStorage.setItem(`desconto_pontos_${user.id}`, valorDesconto);
    }
};

window.getDescontoPontos = function() {
    const user = getCurrentUser();
    if (!user) return 0;
    const val = localStorage.getItem(`desconto_pontos_${user.id}`);
    return val ? parseFloat(val) : 0;
};

window.limparDescontoPontos = function() {
    const user = getCurrentUser();
    if (user) localStorage.removeItem(`desconto_pontos_${user.id}`);
};