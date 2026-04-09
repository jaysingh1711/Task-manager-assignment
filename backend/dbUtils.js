const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');

const readTasks = () => {
  try {
    if (!fs.existsSync(dbPath)) {
      // Create empty if it doesn't exist
      fs.writeFileSync(dbPath, JSON.stringify([]));
    }
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading db.json:', error);
    return [];
  }
};

const writeTasks = (tasks) => {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(tasks, null, 2));
  } catch (error) {
    console.error('Error writing to db.json:', error);
  }
};

module.exports = {
  readTasks,
  writeTasks
};
