/**
 * WEEKLY FLOW - Lógica de Negócio e Segurança
 */

const DAYS = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];
let state = {
    segunda: [], terca: [], quarta: [], quinta: [], sexta: [], sabado: [], domingo: []
};

// Elementos DOM
const gridDays = document.querySelector('.grid-days');
const modal = document.getElementById('modal');
const taskInput = document.getElementById('task-input');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');

let currentDayEdit = null;
let currentTaskIdx = null;

// --- SEGURANÇA E SANITIZAÇÃO ---
const sanitize = (str) => {
    const temp = document.createElement('div');
    temp.textContent = str; // Converte tags HTML em texto plano
    return temp.innerHTML.substring(0, 200); // Limita tamanho
};

// --- CORE FUNCTIONS ---
function init() {
    loadData();
    renderBoard();
    updateProgress();
    setupEventListeners();
}

function renderBoard() {
    gridDays.innerHTML = '';
    DAYS.forEach(day => {
        const dayTitle = day.charAt(0).toUpperCase() + day.slice(1);
        const card = document.createElement('section');
        card.className = 'day-card';
        card.innerHTML = `
            <div class="day-header">
                <h3>${dayTitle}</h3>
                <button class="btn-add" onclick="openModal('${day}')">+</button>
            </div>
            <ul class="task-list" id="list-${day}" ondrop="drop(event, '${day}')" ondragover="allowDrop(event)">
                ${renderTasks(day)}
            </ul>
        `;
        gridDays.appendChild(card);
    });
}

function renderTasks(day) {
    return state[day].map((task, index) => `
        <li class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}" 
            draggable="true" ondragstart="drag(event, '${day}', ${index})">
            <span onclick="toggleTask('${day}', ${index})">${sanitize(task.text)}</span>
            <div class="task-actions">
                <button onclick="editTask('${day}', ${index})">✏️</button>
                <button onclick="deleteTask('${day}', ${index})">🗑️</button>
            </div>
        </li>
    `).join('');
}

// --- PERSISTÊNCIA ---
function saveData() {
    try {
        localStorage.setItem('weeklyData', JSON.stringify(state));
        updateProgress();
    } catch (e) {
        console.error("Erro ao salvar dados:", e);
    }
}

function loadData() {
    try {
        const saved = localStorage.getItem('weeklyData');
        if (saved) {
            const parsed = JSON.parse(saved);
            // Validação básica da estrutura
            if (typeof parsed === 'object' && parsed !== null) {
                state = { ...state, ...parsed };
            }
        }
    } catch (e) {
        console.error("Erro ao carregar dados corrompidos:", e);
    }
}

// --- AÇÕES ---
window.openModal = (day, idx = null) => {
    currentDayEdit = day;
    currentTaskIdx = idx;
    if (idx !== null) {
        taskInput.value = state[day][idx].text;
        document.getElementById('modal-title').textContent = "Editar Tarefa";
    } else {
        taskInput.value = '';
        document.getElementById('modal-title').textContent = "Nova Tarefa";
    }
    modal.style.display = 'flex';
    taskInput.focus();
};

saveBtn.addEventListener('click', () => {
    const text = taskInput.value.trim();
    const priority = document.querySelector('input[name="priority"]:checked').value;

    if (!text) return;

    if (currentTaskIdx !== null) {
        state[currentDayEdit][currentTaskIdx].text = sanitize(text);
        state[currentDayEdit][currentTaskIdx].priority = priority;
    } else {
        state[currentDayEdit].push({
            text: sanitize(text),
            priority: priority,
            completed: false,
            id: Date.now()
        });
    }

    saveData();
    renderBoard();
    modal.style.display = 'none';
});

window.deleteTask = (day, idx) => {
    state[day].splice(idx, 1);
    saveData();
    renderBoard();
};

window.toggleTask = (day, idx) => {
    state[day][idx].completed = !state[day][idx].completed;
    saveData();
    renderBoard();
};

window.editTask = (day, idx) => openModal(day, idx);

function updateProgress() {
    let total = 0;
    let done = 0;
    DAYS.forEach(day => {
        state[day].forEach(t => {
            total++;
            if (t.completed) done++;
        });
    });

    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    document.getElementById('progress-fill').style.width = `${percent}%`;
    document.getElementById('progress-text').textContent = `${percent}% Concluído`;
}

// --- DRAG AND DROP ---
let draggedData = null;

window.allowDrop = (ev) => ev.preventDefault();

window.drag = (ev, day, idx) => {
    draggedData = { fromDay: day, index: idx };
};

window.drop = (ev, toDay) => {
    ev.preventDefault();
    if (!draggedData) return;

    const task = state[draggedData.fromDay].splice(draggedData.index, 1)[0];
    state[toDay].push(task);
    
    draggedData = null;
    saveData();
    renderBoard();
};

// --- EVENTOS ADICIONAIS ---
function setupEventListeners() {
    cancelBtn.onclick = () => modal.style.display = 'none';
    
    document.getElementById('clear-all').onclick = () => {
        if(confirm("Deseja apagar todas as tarefas da semana?")) {
            DAYS.forEach(d => state[d] = []);
            saveData();
            renderBoard();
        }
    };

    document.getElementById('theme-toggle').onclick = () => {
        document.body.classList.toggle('light-theme');
    };
}

// Inicializar aplicação
init();