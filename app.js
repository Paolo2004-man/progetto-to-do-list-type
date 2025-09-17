// Strutture dati per le armi e i task
  
  let weapons = JSON.parse(localStorage.getItem('militaryWeapons') || '[]');
  let currentFilter = 'all';
  
  const defaultItalianWeapons = [
    { id: Date.now() + 1, name: "Beretta ARX160", type: "fucile", retired: false },
    { id: Date.now() + 2, name: "Beretta 92", type: "pistola", retired: false },
    { id: Date.now() + 3, name: "FN Minimi", type: "mitragliatrice", retired: false },
    { id: Date.now() + 4, name: "Panzerfaust 3", type: "lanciarazzi", retired: false },
    { id: Date.now() + 5, name: "Benelli M4", type: "fucile", retired: false },
    { id: Date.now() + 6, name: "Beretta PM12", type: "mitragliatrice", retired: false },
    { id: Date.now() + 7, name: "Franchi SPAS-15", type: "fucile", retired: false },
    { id: Date.now() + 8, name: "OTO Melara", type: "lanciarazzi", retired: false }
  ];
  
  // Inizializza l'app
  function init() {
    if (weapons.length === 0) {
      weapons = defaultItalianWeapons;
      saveWeapons();
    }
    renderWeapons();
    updateWeaponCount();
  
    const weaponInput = document.getElementById('weaponInput');
    if (weaponInput) {
      weaponInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          addWeapon();
        }
      });
    }
  }
  
  // Aggiunge una nuova arma
  function addWeapon() {
    const weaponInput = document.getElementById('weaponInput');
    const weaponType = document.getElementById('weaponType');
    if (!weaponInput || !weaponType) return;
  
    const name = weaponInput.value.trim();
  
    if (name) {
      const weapon = {
        id: Date.now(),
        name,
        type: weaponType.value,
        retired: false,
        addedAt: new Date().toLocaleDateString('it-IT')
      };
  
      weapons.push(weapon);
      saveWeapons();
      renderWeapons();
      updateWeaponCount();
      weaponInput.value = '';
      weaponInput.focus();
  
      showNotification(`Arma "${name}" aggiunta all'inventario!`);
    } else {
      showNotification("Inserisci il nome dell'arma!", 'error');
    }
  }
  
  // Rimuove un'arma
  function removeWeapon(id) {
    const weapon = weapons.find(w => w.id === id);
    if (weapon && confirm(`Sei sicuro di voler rimuovere "${weapon.name}"?`)) {
      weapons = weapons.filter(w => w.id !== id);
      saveWeapons();
      renderWeapons();
      updateWeaponCount();
      showNotification(`Arma "${weapon.name}" rimossa!`);
    }
  }
  
  // Aggiorna lo stato di servizio
  function toggleWeaponStatus(id) {
    weapons = weapons.map(weapon => {
      if (weapon.id === id) {
        const newStatus = !weapon.retired;
        showNotification(`Arma "${weapon.name}" ${newStatus ? 'ritirata' : 'rimessa in servizio'}!`);
        return { ...weapon, retired: newStatus };
      }
      return weapon;
    });
    saveWeapons();
    renderWeapons();
    updateWeaponCount();
  }
  
  // Filtra le armi
  function filterWeapons(filter, el) {
    currentFilter = filter;
  
    document.querySelectorAll('.filters button').forEach(btn => {
      btn.classList.remove('active');
    });
    if (el) el.classList.add('active');
  
    renderWeapons();
  }
  
  // Ordina le armi per tipo
  function sortWeapons() {
    weapons.sort((a, b) => a.type.localeCompare(b.type));
    saveWeapons();
    renderWeapons();
    showNotification("Armi ordinate per tipo!");
  }
  
  // Rimuove tutte le armi ritirate
  function clearRetired() {
    const retiredWeapons = weapons.filter(w => w.retired);
    if (retiredWeapons.length === 0) {
      showNotification("Nessuna arma ritirata da rimuovere!", 'info');
      return;
    }
  
    if (confirm(`Sei sicuro di voler rimuovere ${retiredWeapons.length} armi ritirate?`)) {
      weapons = weapons.filter(w => !w.retired);
      saveWeapons();
      renderWeapons();
      updateWeaponCount();
      showNotification(`${retiredWeapons.length} armi ritirate rimosse!`);
    }
  }
  
  // Esporta dati in JSON
  function exportData() {
    const data = JSON.stringify(weapons, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
  
    const a = document.createElement('a');
    a.href = url;
    a.download = 'arsenale_italiano.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  
    URL.revokeObjectURL(url);
    showNotification("Dati esportati con successo!");
  }
  
  // Importa dati da JSON
  function importData(event) {
    const input = event.target;
    const file = input.files && input.files[0];
    if (!file) return;
  
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const importedWeapons = JSON.parse(e.target.result);
        if (Array.isArray(importedWeapons)) {
          weapons = importedWeapons;
          saveWeapons();
          renderWeapons();
          updateWeaponCount();
          showNotification("Dati importati con successo!");
        } else {
          throw new Error("Formato file non valido");
        }
      } catch (error) {
        showNotification("Errore nell'importazione del file!", 'error');
        console.error("Import error:", error);
      }
    };
    reader.readAsText(file);
  }
  
  // Renderizza le armi
  function renderWeapons() {
    const weaponsList = document.getElementById('weaponsList');
    if (!weaponsList) return;
    weaponsList.innerHTML = '';
  
    const filteredWeapons = weapons.filter(weapon => {
      switch (currentFilter) {
        case 'active': return !weapon.retired;
        case 'completed': return weapon.retired;
        default: return true;
      }
    });
  
    if (filteredWeapons.length === 0) {
      weaponsList.innerHTML = `
        <div class="weapon-item" style="text-align: center; color: #bdc3c7; grid-column: 1 / -1;">
          <span>Nessun'arma nell'inventario</span>
        </div>`;
      return;
    }
  
    filteredWeapons.forEach(weapon => {
      const weaponElement = document.createElement('div');
      weaponElement.className = `weapon-item ${weapon.retired ? 'retired' : ''}`;
  
      weaponElement.innerHTML = `
        <input type="checkbox" class="weapon-checkbox" ${weapon.retired ? 'checked' : ''}
          onchange="toggleWeaponStatus(${weapon.id})">
        <span class="weapon-name">${weapon.name}</span>
        <span class="weapon-type" data-type="${weapon.type}">${weapon.type}</span>
        <span class="weapon-date">${weapon.addedAt || 'N/D'}</span>
        <button class="delete-btn" onclick="removeWeapon(${weapon.id})" title="Elimina arma">🗑️</button>
      `;
  
      weaponsList.appendChild(weaponElement);
    });
  }
  
  // Aggiorna il contatore
  function updateWeaponCount() {
    const activeWeapons = weapons.filter(w => !w.retired).length;
    const totalWeapons = weapons.length;
    const weaponCount = document.getElementById('weaponCount');
    if (weaponCount) {
      weaponCount.innerHTML = `
        <strong>${activeWeapons}</strong> in servizio | 
        <strong>${totalWeapons}</strong> totali | 
        <strong>${totalWeapons - activeWeapons}</strong> ritirate
      `;
    }
  }
  
  // Salva su localStorage
  function saveWeapons() {
    localStorage.setItem('militaryWeapons', JSON.stringify(weapons));
  }
  
  // Mostra notifiche
  function showNotification(message, type = 'success') {
    const oldNotification = document.querySelector('.notification');
    if (oldNotification) {
      oldNotification.remove();
    }
  
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 5px;
      color: white;
      font-weight: bold;
      z-index: 1000;
      animation: slideIn 0.3s ease;
    `;
  
    if (type === 'success') notification.style.background = '#27ae60';
    else if (type === 'error') notification.style.background = '#e74c3c';
    else if (type === 'info') notification.style.background = '#3498db';
  
    document.body.appendChild(notification);
  
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
      }
    }, 3000);
  }
  
  // Ricerca armi
  function searchWeapons() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;
    const searchTerm = searchInput.value.toLowerCase();
  
    currentFilter = 'all';
  
    document.querySelectorAll('.filters button').forEach(btn => btn.classList.remove('active'));
    const firstFilterBtn = document.querySelector('.filters button:first-child');
    if (firstFilterBtn) firstFilterBtn.classList.add('active');
  
    const filteredWeapons = weapons.filter(weapon =>
      weapon.name.toLowerCase().includes(searchTerm) ||
      weapon.type.toLowerCase().includes(searchTerm)
    );
  
    const weaponsList = document.getElementById('weaponsList');
    if (!weaponsList) return;
    weaponsList.innerHTML = '';
  
    if (filteredWeapons.length === 0) {
      weaponsList.innerHTML = `
        <div class="weapon-item" style="text-align: center; color: #bdc3c7; grid-column: 1 / -1;">
          <span>Nessun risultato per "${searchTerm}"</span>
        </div>`;
      return;
    }
  
    filteredWeapons.forEach(weapon => {
      const weaponElement = document.createElement('div');
      weaponElement.className = `weapon-item ${weapon.retired ? 'retired' : ''}`;
  
      weaponElement.innerHTML = `
        <input type="checkbox" class="weapon-checkbox" ${weapon.retired ? 'checked' : ''}
          onchange="toggleWeaponStatus(${weapon.id})">
        <span class="weapon-name">${weapon.name}</span>
        <span class="weapon-type" data-type="${weapon.type}">${weapon.type}</span>
        <span class="weapon-date">${weapon.addedAt || 'N/D'}</span>
        <button class="delete-btn" onclick="removeWeapon(${weapon.id})" title="Elimina arma">🗑️</button>
      `;
  
      weaponsList.appendChild(weaponElement);
    });
  }
  
  // Reset inventario
  function resetInventory() {
    if (confirm("Sei sicuro di voler resettare l'inventario? Tutti i dati verranno persi!")) {
      weapons = [];
      saveWeapons();
      init();
      showNotification("Inventario resettato!", 'info');
    }
  }
  
  // ----- TASK MANAGEMENT CON MAP -----
  
  let tasks = new Map();
  let currentTaskFilter = 'all';
  let currentTaskSearch = '';
  
  // Aggiunge un task
  function addTask(title) {
    if (!title.trim()) {
      showNotification("Inserisci il titolo del task!", 'error');
      return;
    }
    const id = Date.now().toString();
    const task = {
      id,
      title: title.trim(),
      done: false,
      createdAt: new Date()
    };
    tasks.set(id, task);
    renderTasks();
    updateTaskCounters();
    showNotification(`Task "${task.title}" aggiunto!`);
    const input = document.getElementById('taskInput');
    if (input) input.value = '';
  }
  
  // Toggle stato completato
  function toggleDone(id) {
    if (tasks.has(id)) {
      const task = tasks.get(id);
      task.done = !task.done;
      tasks.set(id, task);
      renderTasks();
      updateTaskCounters();
      showNotification(`Task "${task.title}" marcato come ${task.done ? 'completato' : 'non completato'}.`);
    }
  }
  
  // Rimuove un task
  function removeTask(id) {
      if (tasks.has(id) && confirm(`Sei sicuro di voler rimuovere il task "${tasks.get(id).title}"?`)) {
      tasks.delete(id);
      renderTasks();
      updateTaskCounters();
      showNotification("Task rimosso!");
    }
  }
  
  // Render con filtro e ricerca
  function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    if (!tasksList) return;
  
    let filteredTasks = Array.from(tasks.values());
  
    if (currentTaskFilter === 'active') filteredTasks = filteredTasks.filter(t => !t.done);
    else if (currentTaskFilter === 'completed') filteredTasks = filteredTasks.filter(t => t.done);
  
    if (currentTaskSearch) {
      const searchTerm = currentTaskSearch.toLowerCase();
      filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(searchTerm));
    }
  
    filteredTasks.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  
    if (filteredTasks.length === 0) {
      tasksList.innerHTML = `<div class="empty-state">Nessun task disponibile</div>`;
      return;
    }
  
    tasksList.innerHTML = '';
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
  function updateTaskCounters() {
    const total = tasks.size;
    const doneCount = Array.from(tasks.values()).filter(t => t.done).length;
    const activeCount = total - doneCount;
    const counterEl = document.getElementById('taskCount');
    if (counterEl) {
      counterEl.textContent = `${activeCount} attivi | ${doneCount} completati | ${total} totali`;
    }
  }
  
  // Gestione filtri
  function filterTasks(filter) {
    currentTaskFilter = filter;
    renderTasks();
  }
  
  // Ricerca task
  function searchTasks(searchTerm) {
    currentTaskSearch = searchTerm;
    renderTasks();
  }
  
  // Operazioni bulk
  function clearCompletedTasks() {
    const completedTasks = Array.from(tasks.values()).filter(t => t.done);
    if (completedTasks.length === 0) {
      showNotification("Nessun task completato da rimuovere", 'info');
      return;
    }
    if (confirm(`Rimuovere ${completedTasks.length} task completati?`)) {
      for (const task of completedTasks) {
        tasks.delete(task.id);
      }
      renderTasks();
      updateTaskCounters();
      showNotification(`${completedTasks.length} task completati rimossi`);
    }
  }
  
  // Marca tutti completati
  function markAllDone() {
    for (const task of tasks.values()) {
      task.done = true;
      tasks.set(task.id, task);
    }
    renderTasks();
    updateTaskCounters();
    showNotification("Tutti i task marcati come completati");
  }
  
  // Rimuove tutti i task
  function removeAllTasks() {
    if (confirm("Sei sicuro di voler rimuovere tutti i task?")) {
      tasks.clear();
      renderTasks();
      updateTaskCounters();
      showNotification("Tutti i task rimossi");
    }
  }
  
  // Fetch task fake da JSONPlaceholder
  async function fetchFakeTasks() {
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
      const data = await response.json();
      data.forEach((item) => {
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
    } catch (error) {
      showNotification("Errore nel fetch dei task fake", 'error');
      console.error(error);
    }
  }
  
  // Aggiunge un singolo fake task originale
  async function addFakeTask() {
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
    } catch (error) {
      showNotification("Errore nell'aggiunta fake task", 'error');
      console.error(error);
    }
  }
  
  document.addEventListener('DOMContentLoaded', init);
  