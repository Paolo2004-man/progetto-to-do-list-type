interface Task {
    id: string;
    title: string;
    done: boolean;
    createdAt: Date;
  }
  
  type TaskFilter = 'all' | 'active' | 'completed';
  
  // Stato tasks come Map<string, Task>
  let tasks: Map<string, Task> = new Map();
  let currentTaskFilter: TaskFilter = 'all';
  let currentTaskSearch: string = '';
  
  // Funzione di notifica (da implementare o tipizzare correttamente)
  declare function showNotification(message: string, type?: 'error' | 'info' | 'success'): void;
  
  // Aggiunge un task
  function addTask(title: string): void {
    if (!title.trim()) {
      showNotification("Inserisci il titolo del task!", 'error');
      return;
    }
    const id = Date.now().toString();
    const task: Task = {
      id,
      title: title.trim(),
      done: false,
      createdAt: new Date()
    };
    tasks.set(id, task);
    renderTasks();
    updateTaskCounters();
    showNotification(`Task "${task.title}" aggiunto!`);
    const input = document.getElementById('taskInput') as HTMLInputElement | null;
    if (input) input.value = '';
  }
  
  // Toggle stato completato
  function toggleDone(id: string): void {
    const task = tasks.get(id);
    if (task) {
      task.done = !task.done;
      tasks.set(id, task);
      renderTasks();
      updateTaskCounters();
      showNotification(`Task "${task.title}" marcato come ${task.done ? 'completato' : 'non completato'}.`);
    }
  }
  
  // Rimuove un task
  function removeTask(id: string): void {
    const task = tasks.get(id);
    if (task && confirm(`Sei sicuro di voler rimuovere il task "${task.title}"?`)) {
      tasks.delete(id);
      renderTasks();
      updateTaskCounters();
      showNotification("Task rimosso!");
    }
  }
  
  // Render con filtro e ricerca
  function renderTasks(): void {
    const tasksList = document.getElementById('tasksList');
    if (!tasksList) return;
    tasksList.innerHTML = '';
  
    let filteredTasks = Array.from(tasks.values());
  
    if (currentTaskFilter === 'active') {
      filteredTasks = filteredTasks.filter(t => !t.done);
    } else if (currentTaskFilter === 'completed') {
      filteredTasks = filteredTasks.filter(t => t.done);
    }
  
    if (currentTaskSearch) {
      const searchTerm = currentTaskSearch.toLowerCase();
      filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(searchTerm));
    }
  
    filteredTasks.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  
    if (filteredTasks.length === 0) {
      tasksList.innerHTML = `<div class="empty-state">Nessun task disponibile</div>`;
      return;
    }
  
    for (const task of filteredTasks) {
      const taskElement = document.createElement('div');
      taskElement.className = `task-item ${task.done ? 'done' : ''}`;
      taskElement.innerHTML = `
        <input type="checkbox" onchange="toggleDone('${task.id}')" ${task.done ? 'checked' : ''}>
        <span>${task.title}</span>
        <button onclick="removeTask('${task.id}')" title="Rimuovi task">🗑️</button>
      `;
      tasksList.appendChild(taskElement);
    }
  }
  
  // Aggiorna contatori task
  function updateTaskCounters(): void {
    const total = tasks.size;
    const doneCount = Array.from(tasks.values()).filter(t => t.done).length;
    const activeCount = total - doneCount;
    const counterEl = document.getElementById('taskCount');
    if (counterEl) {
      counterEl.textContent = `${activeCount} attivi | ${doneCount} completati | ${total} totali`;
    }
  }
  
  // Gestione filtri
  function filterTasks(filter: TaskFilter): void {
    currentTaskFilter = filter;
    renderTasks();
  }
  
  // Ricerca task
  function searchTasks(searchTerm: string): void {
    currentTaskSearch = searchTerm;
    renderTasks();
  }
  
  // Operazioni bulk
  function clearCompletedTasks(): void {
    const completedTasks = Array.from(tasks.values()).filter(t => t.done);
    if (completedTasks.length === 0) {
      showNotification("Nessun task completato da rimuovere", 'info');
      return;
    }
    if (confirm(`Rimuovere ${completedTasks.length} task completati?`)) {
      completedTasks.forEach(task => tasks.delete(task.id));
      renderTasks();
      updateTaskCounters();
      showNotification(`${completedTasks.length} task completati rimossi`);
    }
  }
  
  function markAllDone(): void {
    tasks.forEach(task => {
      task.done = true;
      tasks.set(task.id, task);
    });
    renderTasks();
    updateTaskCounters();
    showNotification("Tutti i task marcati come completati");
  }
  
  function removeAllTasks(): void {
    if (confirm("Sei sicuro di voler rimuovere tutti i task?")) {
      tasks.clear();
      renderTasks();
      updateTaskCounters();
      showNotification("Tutti i task rimossi");
    }
  }
  
  // Funzione Promise: fetch tasks fake da JSONPlaceholder
  async function fetchFakeTasks(): Promise<void> {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
      const data = await response.json();
      data.forEach((item: any) => {
        tasks.set(item.id.toString(), {
          id: item.id.toString(),
          title: item.title,
          done: item.completed,
          createdAt: new Date()
        });
      });
      renderTasks();
      updateTaskCounters();
      showNotification("Fake tasks importati da JSONPlaceholder");
    } catch(error) {
      showNotification("Errore nel fetch dei task fake", 'error');
      console.error(error);
    }
  }
  
  // Aggiunge singolo fake task JSONPlaceholder
  async function addFakeTask(): Promise<void> {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos/1');
      const data = await response.json();
      if (data && data.title) {
        tasks.set(data.id.toString(), {
          id: data.id.toString(),
          title: data.title,
          done: data.completed,
          createdAt: new Date()
        });
        renderTasks();
        updateTaskCounters();
        showNotification(`Fake task "${data.title}" aggiunto!`);
      }
    } catch(error) {
      showNotification("Errore nell'aggiunta fake task", 'error');
      console.error(error);
    }
  }
  