const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('crypto'); // Built-in crypto in newer node or we can just mock uuid
const crypto = require('crypto');
const { readTasks, writeTasks } = require('./dbUtils');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Generate UUID without external dependencies
const generateId = () => crypto.randomUUID(); 

// GET /tasks - Return all tasks
app.get('/tasks', (req, res) => {
  try {
    const tasks = readTasks();
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// POST /tasks - Create a new task
app.post('/tasks', (req, res) => {
  try {
    const { title } = req.body;
    
    // Basic Validation
    if (!title || typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required and must be a non-empty string.' });
    }

    const tasks = readTasks();
    const newTask = {
      id: generateId(),
      title: title.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    writeTasks(tasks);
    
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PATCH /tasks/:id - Update a task status (or title for bonus)
app.patch('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { completed, title } = req.body;
    
    const tasks = readTasks();
    const taskIndex = tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Update fields if provided
    if (completed !== undefined) {
      tasks[taskIndex].completed = Boolean(completed);
    }
    if (title !== undefined && typeof title === 'string' && title.trim() !== '') {
      tasks[taskIndex].title = title.trim();
    }
    
    writeTasks(tasks);
    res.status(200).json(tasks[taskIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /tasks/:id - Delete a task
app.delete('/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    let tasks = readTasks();
    
    const existingTask = tasks.find(t => t.id === id);
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    tasks = tasks.filter(task => task.id !== id);
    writeTasks(tasks);
    
    res.status(200).json({ message: 'Task deleted successfully', id });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
