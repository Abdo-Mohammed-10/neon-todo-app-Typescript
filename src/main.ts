import './style.css';

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: Date;
}

const list = document.querySelector<HTMLUListElement>('#todo-list');
const form = document.getElementById('todo-form') as HTMLFormElement | null;
const input = document.getElementById('todo-input') as HTMLInputElement | null;

if (!list || !form || !input) {
  throw new Error("Critical Error: Elements not found in HTML");
}

const todos: Todo[] = loadTodos();
todos.forEach(t => renderTask(t));

form.addEventListener('submit', (e: SubmitEvent) => {
  e.preventDefault();

  if (input.value.trim() === "") return;

  const newTodo: Todo = {
    id: Date.now().toString(),
    title: input.value,
    completed: false,
    createdAt: new Date()
  };

  todos.push(newTodo);
  renderTask(newTodo, true);
  saveTodos();
  
  input.value = "";
});

function renderTask(task: Todo, isNew: boolean = false) {
  const item = document.createElement('li');
  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  const textSpan = document.createElement('span'); 
  const deleteBtn = document.createElement('button');

  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;
  
  textSpan.textContent = task.title;
  
  deleteBtn.textContent = "Delete";
  deleteBtn.className = "delete-btn";

  label.append(checkbox, textSpan);
  
  item.append(label, deleteBtn);
  
  if (isNew) {
    item.style.animation = "fadeIn 0.5s ease-out";
  }

  list?.prepend(item);


  checkbox.addEventListener('change', () => {
    task.completed = checkbox.checked;
    saveTodos();
    updateStyles(item, task.completed);
    
    if(task.completed) playSuccessSound();
  });

  deleteBtn.addEventListener('click', () => {
    item.style.transform = "translateX(100px)";
    item.style.opacity = "0";
    
    setTimeout(() => {
      item.remove();
      const index = todos.findIndex(t => t.id === task.id);
      if (index > -1) {
        todos.splice(index, 1);
        saveTodos();
      }
    }, 300);
  });

  updateStyles(item, task.completed);
}

function updateStyles(item: HTMLLIElement, completed: boolean) {
  const textSpan = item.querySelector('span');
  if (completed) {
    textSpan!.style.textDecoration = "line-through";
    textSpan!.style.opacity = "0.5";
    item.style.borderColor = "#00d2ff"; 
  } else {
    textSpan!.style.textDecoration = "none";
    textSpan!.style.opacity = "1";
    item.style.borderColor = "transparent";
  }
}

function saveTodos() {
  localStorage.setItem("TODOS", JSON.stringify(todos));
}

function loadTodos(): Todo[] {
  const value = localStorage.getItem("TODOS");
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

function playSuccessSound() {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.type = 'sine'; 
  oscillator.frequency.setValueAtTime(500, audioCtx.currentTime); 
  oscillator.frequency.exponentialRampToValueAtTime(1000, audioCtx.currentTime + 0.1);
  
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.1);
}