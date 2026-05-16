function getPontosUsuario() {
    const user = getCurrentUser();
    if (!user || user.visitante) return 0;
    return user.pontos || 0;
}

function resgatarDesconto(pontosNecessarios = 50, valorDesconto = 5) {
    const user = getCurrentUser();
    if (!user || user.visitante) {
        alert('Faça login para usar o programa de fidelidade.');
        return false;
    }
    let pontosAtuais = getPontosUsuario();
    if (pontosAtuais < pontosNecessarios) {
        alert(`Você tem apenas ${pontosAtuais} pontos. Precisa de ${pontosNecessarios} para resgatar R$${valorDesconto}.`);
        return false;
    }
    
    let users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
    const index = users.findIndex(u => u.id === user.id);
    if (index !== -1) {
        users[index].pontos -= pontosNecessarios;
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
        user.pontos = users[index].pontos;
        setCurrentUser(user);
    }
    
    if (typeof window.aplicarDescontoPontos === 'function') {
        window.aplicarDescontoPontos(valorDesconto);
        alert(`Desconto de R$${valorDesconto} aplicado ao seu carrinho! Você usou ${pontosNecessarios} pontos.`);
        return true;
    } else {
        console.error('aplicarDescontoPontos não encontrada');
        alert('Erro ao aplicar desconto. Tente novamente.');
        return false;
    }
}