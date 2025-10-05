let usuario = "";
let itens = [];
let listasHistorico = [];

// --- Controle de telas ---
function mostrarTela(tela) {
    document.querySelectorAll('div[id]').forEach(d => d.classList.add('hidden'));
    document.getElementById(tela).classList.remove('hidden');
}

// --- Login ---
function entrar() {
    const nome = document.getElementById('nome-usuario').value.trim();
    if(!nome) return alert("Digite seu nome!");
    usuario = nome;
    document.getElementById('usuario-nome').innerText = usuario;
    mostrarTela('tela-inicial');
    carregarListasHistorico();
}

// --- Nova Lista ---
function adicionarItem() {
    const nome = document.getElementById('item-nome').value.trim();
    const qtd = parseFloat(document.getElementById('item-quantidade').value);
    const preco = parseFloat(document.getElementById('item-preco').value);

    if(!nome || !preco || qtd < 1) return alert("Preencha todos os campos corretamente!");

    // Sugestão de preço histórico
    const itemHistorico = listasHistorico.flatMap(l => l.itens).filter(i => i.nome === nome);
    if(itemHistorico.length > 0) {
        const precoSugestao = itemHistorico.reduce((a,b)=>a+b.preco_unitario,0)/itemHistorico.length;
        if(!document.getElementById('item-preco').value) {
            document.getElementById('item-preco').value = precoSugestao.toFixed(2);
        }
    }

    itens.push({nome, quantidade: qtd, preco_unitario: preco});
    atualizarTabela();
    document.getElementById('item-nome').value = "";
    document.getElementById('item-quantidade').value = 1;
    document.getElementById('item-preco').value = "";
}

function atualizarTabela() {
    const tabela = document.getElementById('tabela-itens');
    tabela.innerHTML = '<tr><th>Item</th><th>Qtd</th><th>Preço Unit.</th><th>Subtotal</th><th>Ações</th></tr>';
    let total = 0;
    itens.forEach((i, idx) => {
        const subtotal = i.quantidade * i.preco_unitario;
        total += subtotal;
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${i.nome}</td><td>${i.quantidade}</td><td>R$ ${i.preco_unitario.toFixed(2)}</td><td>R$ ${subtotal.toFixed(2)}</td>
        <td><button class="remover" onclick="removerItem(${idx})">❌</button></td>`;
        tabela.appendChild(tr);
    });
    document.getElementById('total').innerText = total.toFixed(2);
}

function removerItem(idx) {
    itens.splice(idx,1);
    atualizarTabela();
}

function finalizarLista() {
    const nome_lista = document.getElementById('nome-lista').value.trim();
    if(!nome_lista || itens.length===0) return alert("Preencha o nome da lista e adicione itens!");

    fetch('/listas', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({nome: nome_lista,itens})
    })
    .then(r => r.json())
    .then(d => {
        if(d.ok) {
            alert("Lista salva!");
            itens = [];
            document.getElementById('nome-lista').value = "";
            mostrarTela('tela-inicial');
            carregarListasHistorico();
        }
    });
}

// --- Listas Anteriores ---
function carregarListasHistorico() {
    fetch('/listas')
    .then(r => r.json())
    .then(data => {
        listasHistorico = data;
        const tabela = document.getElementById('tabela-listas');
        tabela.innerHTML = '<tr><th>Nome</th><th>Data</th><th>Total</th><th>Ações</th></tr>';
        data.forEach(l => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${l.nome}</td><td>${l.data}</td><td>R$ ${l.total.toFixed(2)}</td>
            <td>
                <button onclick="mostrarDetalhes(${l.id})">Ver Itens</button>
                <button onclick="excluirLista(${l.id})">Excluir</button>
            </td>`;
            tabela.appendChild(tr);
        });
    });
}

function mostrarDetalhes(id) {
    const lista = listasHistorico.find(l => l.id === id);
    const tabela = document.getElementById('tabela-itens-detalhes');
    tabela.innerHTML = '<tr><th>Item</th><th>Qtd</th><th>Preço Unit.</th><th>Subtotal</th></tr>';
    lista.itens.forEach(i => {
        const tr = document.createElement('tr');
        const subtotal = i.quantidade * i.preco_unitario;
        tr.innerHTML = `<td>${i.nome}</td><td>${i.quantidade}</td><td>R$ ${i.preco_unitario.toFixed(2)}</td><td>R$ ${subtotal.toFixed(2)}</td>`;
        tabela.appendChild(tr);
    });
    mostrarTela('listas-anteriores');
}

function excluirLista(id) {
    if(!confirm("Deseja realmente excluir esta lista?")) return;
    fetch(`/listas/${id}`, { method: 'DELETE' })
    .then(r => r.json())
    .then(d => {
        if(d.ok) {
            carregarListasHistorico();
        }
    });
}
