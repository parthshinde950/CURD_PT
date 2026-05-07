const API_URL = '/api/todos';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

// Fetch and render todos on load
async function fetchTodos() {
  try {
    const res = await fetch(API_URL);
    const todos = await res.json();
    renderTodos(todos);
  } catch (error) {
    console.error('Error fetching todos:', error);
  }
}

// Render the list of todos
function renderTodos(todos) {
  todoList.innerHTML = '';
  todos.forEach(todo => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo._id;

    li.innerHTML = `
      <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo('${todo._id}', ${todo.completed}, decodeURIComponent('${encodeURIComponent(todo.title)}'))">
      <span style="${todo.completed ? 'text-decoration: line-through;' : ''}">${escapeHtml(todo.title)}</span>
      <button onclick="editTodo('${todo._id}', ${todo.completed}, decodeURIComponent('${encodeURIComponent(todo.title)}'))">Edit</button>
      <button onclick="deleteTodo('${todo._id}')">Delete</button>
    `;
    todoList.appendChild(li);
  });
}

// Add a new todo
todoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = todoInput.value.trim();
  if (!title) return;

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    
    if (res.ok) {
      todoInput.value = '';
      fetchTodos();
    }
  } catch (error) {
    console.error('Error adding todo:', error);
  }
});

// Toggle todo completion status
async function toggleTodo(id, currentStatus, title) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, completed: !currentStatus })
    });
    
    if (res.ok) {
      fetchTodos();
    }
  } catch (error) {
    console.error('Error updating todo:', error);
  }
}

// Edit a todo
async function editTodo(id, currentStatus, currentTitle) {
  const newTitle = prompt("Edit your task:", currentTitle);
  if (newTitle !== null && newTitle.trim() !== "") {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim(), completed: currentStatus })
      });
      
      if (res.ok) {
        fetchTodos();
      }
    } catch (error) {
      console.error('Error editing todo:', error);
    }
  }
}

// Delete a todo
async function deleteTodo(id) {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    
    if (res.ok) {
      fetchTodos();
    }
  } catch (error) {
    console.error('Error deleting todo:', error);
  }
}

// Helper to prevent XSS
function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// Initial fetch
fetchTodos();
