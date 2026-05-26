const saveBtn = document.getElementById('save-btn');
const titleInput = document.getElementById('note-title');
const contentDiv = document.getElementById('note-content');
const notesList = document.getElementById('notes-list');
const fileInput = document.getElementById('file-input');

let editId = null;

// 1. Carregar notas ao iniciar
window.onload = renderNotes;

// 2. Funções de Formatação de Texto
function formatDoc(cmd) {
    document.execCommand(cmd, false, null);
    contentDiv.focus();
}

// 3. Capturar Imagem Colada (Ctrl+V)
contentDiv.addEventListener('paste', function (e) {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (let index in items) {
        const item = items[index];
        if (item.kind === 'file' && item.type.includes('image')) {
            const blob = item.getAsFile();
            const reader = new FileReader();
            reader.onload = function (event) {
                insertImage(event.target.result);
            };
            reader.readAsDataURL(blob);
        }
    }
});

// 4. Capturar Imagem por Upload (Botão)
fileInput.addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            insertImage(e.target.result);
        };
        reader.readAsDataURL(file);
        this.value = ""; // Reseta o input
    }
});

// Função Auxiliar para inserir imagem no cursor
function insertImage(src) {
    contentDiv.focus();
    const img = document.createElement('img');
    img.src = src;
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        range.insertNode(img);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
    }
}

// 5. Salvar / Atualizar Nota
saveBtn.addEventListener('click', () => {
    const title = titleInput.value.trim();
    const content = contentDiv.innerHTML;

    if (!title || content === "" || content === "<br>") {
        return alert("Preencha o título e o conteúdo!");
    }

    let notes = JSON.parse(localStorage.getItem('minhasNotas')) || [];

    if (editId) {
        notes = notes.map(n => n.id === editId ? { ...n, title, content } : n);
        editId = null;
        saveBtn.innerText = "Salvar no Caderno";
        saveBtn.style.backgroundColor = "#000";
    } else {
        notes.push({ id: Date.now(), title, content });
    }

    localStorage.setItem('minhasNotas', JSON.stringify(notes));
    titleInput.value = '';
    contentDiv.innerHTML = '';
    renderNotes();
});

// 6. Renderizar Notas na Tela
function renderNotes() {
    const notes = JSON.parse(localStorage.getItem('minhasNotas')) || [];
    notesList.innerHTML = '';

    notes.forEach(note => {
        const div = document.createElement('div');
        div.classList.add('note-item');
        div.innerHTML = `
            <div class="note-content-text" onclick="viewNote(${note.id})">
                <h3>${note.title}</h3>
                <p>Clique para visualizar...</p>
            </div>
            <div class="note-actions">
                <button class="edit-btn" onclick="prepareEdit(${note.id})">Editar</button>
                <button class="delete-btn" onclick="deleteNote(${note.id})">Excluir</button>
            </div>
        `;
        notesList.prepend(div);
    });
}

// 7. Funções de Ação (Visualizar, Deletar, Editar)
function viewNote(id) {
    const notes = JSON.parse(localStorage.getItem('minhasNotas')) || [];
    const note = notes.find(n => n.id === id);
    document.getElementById('modal-title').innerText = note.title;
    document.getElementById('modal-body').innerHTML = note.content;
    document.getElementById('view-modal').style.display = "block";
    document.body.style.overflow = "hidden"; // Trava o scroll do fundo
}

function closeModal() {
    document.getElementById('view-modal').style.display = "none";
    document.body.style.overflow = "auto";
}

function deleteNote(id) {
    if(confirm("Deseja excluir esta nota?")) {
        let notes = JSON.parse(localStorage.getItem('minhasNotas')) || [];
        notes = notes.filter(n => n.id !== id);
        localStorage.setItem('minhasNotas', JSON.stringify(notes));
        renderNotes();
    }
}

function prepareEdit(id) {
    const notes = JSON.parse(localStorage.getItem('minhasNotas')) || [];
    const note = notes.find(n => n.id === id);
    titleInput.value = note.title;
    contentDiv.innerHTML = note.content;
    editId = id;
    saveBtn.innerText = "Atualizar Nota";
    saveBtn.style.backgroundColor = "#fa8072";
    window.scrollTo(0,0);
}

// Fechar modal ao clicar fora
window.onclick = (event) => {
    if (event.target == document.getElementById('view-modal')) closeModal();
}