// Painel administrativo (apenas para admin)
// Essa página deve ser carregada apenas se o usuário for admin (verificação em admin.html)

function carregarPedidosAdmin() {
    const pedidos = getAllPedidos();
    const tbody = document.querySelector('#tabela-pedidos tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (let ped of pedidos) {
        const row = tbody.insertRow();
        row.insertCell(0).innerText = ped.id;
        row.insertCell(1).innerText = ped.cliente;
        row.insertCell(2).innerText = new Date(ped.data).toLocaleString();
        row.insertCell(3).innerText = `R$ ${ped.total.toFixed(2)}`;
        row.insertCell(4).innerText = ped.status;
        const cellStatus = row.insertCell(5);
        const select = document.createElement('select');
        const statuses = ['Recebido', 'Em preparo', 'Pronto', 'Entregue'];
        statuses.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s;
            opt.innerText = s;
            if (s === ped.status) opt.selected = true;
            select.appendChild(opt);
        });
        select.onchange = (function(pedId, userId) {
            return function(e) {
                const novoStatus = e.target.value;
                if (atualizarStatusPedido(userId, pedId, novoStatus)) {
                    alert('Status atualizado!');
                    carregarPedidosAdmin(); // recarrega tabela
                } else {
                    alert('Erro ao atualizar.');
                }
            };
        })(ped.id, ped.userId);
        cellStatus.appendChild(select);
    }
}

function exportarCSVPedidos() {
    const pedidos = getAllPedidos();
    let csv = "ID,Cliente,Data,Total,Status\n";
    for (let p of pedidos) {
        csv += `${p.id},"${p.cliente}",${new Date(p.data).toLocaleString()},${p.total},${p.status}\n`;
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'pedidos_raizes.csv';
    link.click();
}