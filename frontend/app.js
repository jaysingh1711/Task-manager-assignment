const API_URL = 'http://localhost:3001/tasks';
let tasks = [];
let currentFilter = 'all'; // 'all', 'incomplete', 'completed'

// DOM Elements
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const loadingIndicator = document.getElementById('loading');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const alertContainer = document.getElementById('alert-container');

// Initialize
document.addEventListener('DOMContentLoaded', fetchTasks);

taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  
  await addTask(title);
  taskInput.value = '';
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// Helper: Show Alert
function showAlert(message, type = 'error') {
  const alert = document.createElement('div');
  alert.className = 'alert';
  alert.innerHTML = `<span><i class="fa-solid fa-circle-exclamation"></i> ${message}</span>`;
  alertContainer.appendChild(alert);
  
  setTimeout(() => {
    alert.classList.add('fade-out');
    alert.addEventListener('animationend', () => alert.remove());
  }, 4000);
}

// API Calls
async function fetchTasks() {
  updateLoadingState(true);
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Failed to fetch tasks');
    tasks = await response.json();
    renderTasks();
  } catch (error) {
    showAlert('Could not load tasks. Is the server running?');
    console.error(error);
  } finally {
    updateLoadingState(false);
  }
}

async function addTask(title) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    
    if (!response.ok) throw new Error('Failed to add task');
    
    const newTask = await response.json();
    tasks.push(newTask);
    renderTasks();
  } catch (error) {
    showAlert('Could not add task. Please try again.');
    console.error(error);
  }
}

async function toggleTaskStatus(id, currentStatus) {
  try {
    // Optimistic update
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
      tasks[taskIndex].completed = !currentStatus;
      renderTasks();
    }
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !currentStatus })
    });
    
    if (!response.ok) {
        // Revert on fail
        tasks[taskIndex].completed = currentStatus;
        renderTasks();
        throw new Error('Failed to update task status');
    }
  } catch (error) {
    showAlert('Could not update task status.');
    console.error(error);
  }
}

async function updateTaskTitle(id, newTitle) {
  if (!newTitle.trim()) return;
  
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle.trim() })
    });
    
    if (!response.ok) throw new Error('Failed to update task title');
    
    const updatedTask = await response.json();
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
      tasks[taskIndex] = updatedTask;
      renderTasks();
    }
  } catch (error) {
    showAlert('Could not update task title.');
    console.error(error);
  }
}

async function deleteTask(id) {
  try {
    // Optimistic remove
    const previousTasks = [...tasks];
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
    
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
        tasks = previousTasks;
        renderTasks();
        throw new Error('Failed to delete task');
    }
  } catch (error) {
    showAlert('Could not delete task.');
    console.error(error);
  }
}

// UI State Management
function updateLoadingState(isLoading) {
  if (isLoading) {
    loadingIndicator.classList.remove('hidden');
    emptyState.classList.add('hidden');
    taskList.innerHTML = '';
  } else {
    loadingIndicator.classList.add('hidden');
  }
}

function enableEditMode(id, oldTitle, liElement) {
  const contentDiv = liElement.querySelector('.task-content');
  contentDiv.innerHTML = `<input type="text" class="task-title-input" value="${oldTitle.replace(/"/g, '&quot;')}" />`;
  const input = contentDiv.querySelector('input');
  input.focus();
  
  const finishEdit = async () => {
    const newTitle = input.value;
    if (newTitle !== oldTitle) {
      await updateTaskTitle(id, newTitle);
    } else {
      renderTasks(); // just re-render to exit edit mode
    }
  };
  
  input.addEventListener('blur', finishEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      input.blur();
    }
    if (e.key === 'Escape') {
      renderTasks(); // cancel edit
    }
  });
}

function renderTasks() {
  taskList.innerHTML = '';
  
  let filteredTasks = tasks;
  if (currentFilter === 'completed') {
    filteredTasks = tasks.filter(t => t.completed);
  } else if (currentFilter === 'incomplete') {
    filteredTasks = tasks.filter(t => !t.completed);
  }
  
  if (filteredTasks.length === 0 && tasks.length !== 0) {
      emptyState.classList.remove('hidden');
      emptyState.innerHTML = `<p>No ${currentFilter} tasks.</p>`;
  } else if (tasks.length === 0) {
    emptyState.classList.remove('hidden');
    emptyState.innerHTML = `
      <i class="fa-solid fa-clipboard-check"></i>
      <p>No tasks found. You're all caught up!</p>
    `;
  } else {
    emptyState.classList.add('hidden');
  }

  filteredTasks.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    // Checkbox
    const checkboxWrapper = document.createElement('div');
    checkboxWrapper.className = 'checkbox-wrapper';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTaskStatus(task.id, task.completed));
    checkboxWrapper.appendChild(checkbox);
    
    // Content
    const content = document.createElement('div');
    content.className = 'task-content';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;
    content.appendChild(titleSpan);
    
    // Actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    
    const editBtn = document.createElement('button');
    editBtn.className = 'btn-icon';
    editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
    editBtn.addEventListener('click', () => enableEditMode(task.id, task.title, li));
    
    if(!task.completed) {
      actions.appendChild(editBtn);
    }
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-icon btn-delete';
    deleteBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    actions.appendChild(deleteBtn);
    
    // Assemble
    li.appendChild(checkboxWrapper);
    li.appendChild(content);
    li.appendChild(actions);
    
    taskList.appendChild(li);
  });
}
