// Gerenciamento de usuários, login, cadastro, LGPD, sessão, modo visitante

const STORAGE_USERS = 'raizes_usuarios';
const STORAGE_SESSION = 'raizes_session';

// Usuário padrão admin (para teste)
function inicializarAdmin() {
    let users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
    const adminExists = users.find(u => u.email === 'admin@raizes.com');
    if (!adminExists) {
        users.push({
            id: Date.now(),
            nome: 'Administrador',
            email: 'admin@raizes.com',
            senha: 'admin123',
            pontos: 0,
            isAdmin: true,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    }
}

// Carregar dados iniciais
inicializarAdmin();

// Obter usuário logado atualmente
function getCurrentUser() {
    const session = localStorage.getItem(STORAGE_SESSION);
    if (!session) return null;
    try {
        return JSON.parse(session);
    } catch(e) { return null; }
}

// Salvar sessão
function setCurrentUser(user) {
    localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));
}

// Logout
function logout() {
    localStorage.removeItem(STORAGE_SESSION);
    window.location.href = 'index.html';
}

// Verificar se está logado e redirecionar se não estiver (proteger páginas)
function requireAuth(redirectTo = 'index.html') {
    const user = getCurrentUser();
    if (!user) {
        alert('Você precisa estar logado para acessar esta página.');
        window.location.href = redirectTo;
        return false;
    }
    return true;
}

// Verificar se é admin
function requireAdmin(redirectTo = 'index.html') {
    const user = getCurrentUser();
    if (!user || !user.isAdmin) {
        alert('Acesso restrito a administradores.');
        window.location.href = redirectTo;
        return false;
    }
    return true;
}

// Cadastro de novo usuário
function cadastrarUsuario(nome, email, senha, aceiteLGPD) {
    if (!aceiteLGPD) {
        alert('Você deve aceitar os termos da LGPD para se cadastrar.');
        return false;
    }
    if (!nome || !email || !senha) {
        alert('Preencha todos os campos.');
        return false;
    }
    let users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
    if (users.find(u => u.email === email)) {
        alert('E-mail já cadastrado. Faça login.');
        return false;
    }
    const novoUser = {
        id: Date.now(),
        nome,
        email,
        senha,
        pontos: 0,
        isAdmin: false,
        createdAt: new Date().toISOString()
    };
    users.push(novoUser);
    localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    // Logar automaticamente
    setCurrentUser({ id: novoUser.id, nome: novoUser.nome, email: novoUser.email, isAdmin: false, pontos: 0 });
    return true;
}

// Login
function login(email, senha) {
    const users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
    const user = users.find(u => u.email === email && u.senha === senha);
    if (!user) {
        alert('E-mail ou senha inválidos.');
        return false;
    }
    setCurrentUser({
        id: user.id,
        nome: user.nome,
        email: user.email,
        isAdmin: user.isAdmin || false,
        pontos: user.pontos || 0
    });
    return true;
}

// Excluir conta do usuário logado (LGPD)
function excluirConta() {
    const user = getCurrentUser();
    if (!user) return false;
    if (confirm('Tem certeza? Seus dados serão removidos permanentemente. Esta ação não pode ser desfeita.')) {
        let users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
        users = users.filter(u => u.id !== user.id);
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
        // Remover carrinho e pedidos do usuário
        localStorage.removeItem(`carrinho_${user.id}`);
        localStorage.removeItem(`pedidos_${user.id}`);
        logout();
        return true;
    }
    return false;
}

// Modo visitante (navega sem cadastro, mas não pode finalizar pedido)
function modoVisitante() {
    setCurrentUser({ id: 'visitante', nome: 'Visitante', email: '', isAdmin: false, visitante: true });
    window.location.href = 'unidades.html';
}

// Função para atualizar pontos do usuário (chamada após pedido)
function atualizarPontosUsuario(pontosAdicionais) {
    const user = getCurrentUser();
    if (!user || user.visitante) return;
    let users = JSON.parse(localStorage.getItem(STORAGE_USERS)) || [];
    const index = users.findIndex(u => u.id === user.id);
    if (index !== -1) {
        users[index].pontos = (users[index].pontos || 0) + pontosAdicionais;
        localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
        user.pontos = users[index].pontos;
        setCurrentUser(user);
    }
}

