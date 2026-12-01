// Troque pela URL do seu backend na Vercel (sem barra no final)
const API_URL = "https://todo-backend-pink-two.vercel.app";

let tarefas = [];
let filtro = "todas";
let editandoId = null;

const $lista = document.getElementById("lista");
const $input = document.getElementById("novaTarefa");
const $contador = document.getElementById("contador");

async function api(caminho, opcoes = {}) {
  const r = await fetch(API_URL + caminho, {
    headers: { "Content-Type": "application/json" },
    ...opcoes,
  });
  if (!r.ok) throw new Error("Erro " + r.status);
  return r.status === 204 ? null : r.json();
}

// ---------- READ ----------
async function carregarTarefas() {
  try {
    tarefas = await api("/tarefas");
  } catch (e) {
    $lista.innerHTML = `<div class="vazio"><p>Não foi possível carregar as tarefas.</p></div>`;
    return;
  }
  renderizarTarefas();
}

// ---------- CREATE ----------
async function adicionarTarefa() {
  const texto = $input.value.trim();
  if (!texto) return $input.focus();
  try {
    const nova = await api("/tarefas", { method: "POST", body: JSON.stringify({ texto }) });
    tarefas.unshift(nova);
    $input.value = "";
    renderizarTarefas();
  } catch (e) { alert("Erro ao adicionar a tarefa."); }
}

// ---------- UPDATE ----------
async function alternarTarefa(id) {
  const t = tarefas.find(x => x.id === id);
  if (!t) return;
  try {
    const att = await api("/tarefas/" + id, { method: "PUT", body: JSON.stringify({ concluida: !t.concluida }) });
    Object.assign(t, att);
    renderizarTarefas();
  } catch (e) { alert("Erro ao atualizar a tarefa."); }
}
function editarTarefa(id) {
  editandoId = id;
  renderizarTarefas();
  const campo = document.querySelector(".edit");
  if (campo) { campo.focus(); campo.setSelectionRange(campo.value.length, campo.value.length); }
}
async function salvarEdicao(id) {
  const campo = document.querySelector(".edit");
  const novo = campo ? campo.value.trim() : "";
  if (novo) {
    try {
      const att = await api("/tarefas/" + id, { method: "PUT", body: JSON.stringify({ texto: novo }) });
      const t = tarefas.find(x => x.id === id);
      if (t) Object.assign(t, att);
    } catch (e) { alert("Erro ao editar a tarefa."); }
  }
  editandoId = null;
  renderizarTarefas();
}
function cancelarEdicao() { editandoId = null; renderizarTarefas(); }

// ---------- DELETE ----------
async function deletarTarefa(id) {
  try {
    await api("/tarefas/" + id, { method: "DELETE" });
    tarefas = tarefas.filter(x => x.id !== id);
    renderizarTarefas();
  } catch (e) { alert("Erro ao excluir a tarefa."); }
}

// ---------- tela ----------
function escapar(s) {
  return s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderizarTarefas() {
  const visiveis = tarefas.filter(t =>
    filtro === "todas" ? true : filtro === "feitas" ? t.concluida : !t.concluida);

  $contador.textContent = tarefas.length + (tarefas.length === 1 ? " tarefa" : " tarefas");

  if (!visiveis.length) {
    $lista.innerHTML = `<div class="vazio"><p>Nenhuma tarefa ainda.</p></div>`;
    return;
  }

  $lista.innerHTML = visiveis.map(t => {
    if (t.id === editandoId) {
      return `<li>
        <input class="edit" value="${escapar(t.texto)}" maxlength="120"
          onkeydown="if(event.key==='Enter')salvarEdicao('${t.id}');if(event.key==='Escape')cancelarEdicao()">
        <div class="acts">
          <button class="save" onclick="salvarEdicao('${t.id}')">Salvar</button>
          <button onclick="cancelarEdicao()">Cancelar</button>
        </div>
      </li>`;
    }
    return `<li class="${t.concluida ? "done" : ""}">
      <button class="check" onclick="alternarTarefa('${t.id}')" aria-label="Concluir">${t.concluida ? "✓" : ""}</button>
      <span class="txt">${escapar(t.texto)}</span>
      <div class="acts">
        <button onclick="editarTarefa('${t.id}')">Editar</button>
        <button class="del" onclick="deletarTarefa('${t.id}')">Excluir</button>
      </div>
    </li>`;
  }).join("");
}

// ---------- eventos ----------
document.getElementById("btnAdd").addEventListener("click", adicionarTarefa);
$input.addEventListener("keydown", e => { if (e.key === "Enter") adicionarTarefa(); });
document.getElementById("filtros").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  filtro = b.dataset.f;
  document.querySelectorAll("#filtros button").forEach(x => x.classList.toggle("on", x === b));
  renderizarTarefas();
});

carregarTarefas();
