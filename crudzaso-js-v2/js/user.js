import { getTasks, createTask, getTask, updateTask, deleteTask } from './api.js';
import { getSession } from './storage.js';

export async function initUserTasks(){
  const session = getSession();
  const tbody = document.querySelector('tbody');
  const tasks = await getTasks(`?userId=${Number(session.id)}`);
  renderUserTable(tbody,tasks);
}

export function initCreateTask(){
  const form = document.querySelector('form');
  const session = getSession();
  if(!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const task = collectTaskForm();
    task.userId = Number(session.id);
    task.assignee = session.fullName;
    await createTask(task);
    Swal.fire('Success','Task created','success').then(()=> window.location.href = './my-tasks.html');
  });
}

export async function initEditTask(){
  const form = document.querySelector('form');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if(!form || !id) return;
  const task = await getTask(id);
  fillTaskForm(task);
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const updated = collectTaskForm();
    const session = getSession();
    updated.userId = Number(session.id);
    updated.assignee = session.fullName;
    await updateTask(id, updated);
    Swal.fire('Success','Task updated','success').then(()=> window.location.href = './my-tasks.html');
  });
}

function collectTaskForm(){
  return {
    title: document.getElementById('taskTitle').value.trim(),
    category: document.getElementById('category').value,
    priority: document.getElementById('priority').value,
    status: document.getElementById('status').value,
    dueDate: document.getElementById('dueDate').value,
    description: document.getElementById('description').value.trim()
  };
}
function fillTaskForm(t){
  document.getElementById('taskTitle').value = t.title||'';
  document.getElementById('category').value = t.category||'General';
  document.getElementById('priority').value = t.priority||'Medium';
  document.getElementById('status').value = t.status||'Pending';
  document.getElementById('dueDate').value = t.dueDate||'';
  document.getElementById('description').value = t.description||'';
}

function renderUserTable(tbody,tasks){
  if(!tbody) return;
  tbody.innerHTML='';
  tasks.forEach(t=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="checkbox" class="form-check-input"></td>
      <td>${t.title}<br><small class="text-muted">${t.description||''}</small></td>
      <td><span class="badge bg-light text-dark border">${t.category}</span></td>
      <td>${t.priority}</td>
      <td><span class="badge ${t.status==='Completed'?'bg-success':t.status==='Pending'?'bg-warning text-dark':'bg-primary'}">${t.status}</span></td>
      <td>
        <a class="btn btn-sm btn-outline-secondary" href="./edit-task.html?id=${t.id}"><i class="bi bi-pencil"></i></a>
        <button class="btn btn-sm btn-outline-danger" data-id="${t.id}"><i class="bi bi-trash"></i></button>
      </td>`;
    tbody.appendChild(tr);
  });

  // Bind delete buttons
  tbody.querySelectorAll('button[data-id]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const id = btn.getAttribute('data-id');
      const ok = await Swal.fire({title:'Confirm', text:'Delete this task?', icon:'warning', showCancelButton:true}).then(r=>r.isConfirmed);
      if(ok){ await deleteTask(id); Swal.fire('Deleted','Task removed','success').then(()=> location.reload()); }
    });
  });
}