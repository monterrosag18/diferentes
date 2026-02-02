import { getTasks, deleteTask } from './api.js';

export async function initAdminDashboard(){
  const tbody = document.querySelector('tbody');
  const cards = document.querySelectorAll('.metric-value');
  const tasks = await getTasks();
  renderAdminTable(tbody,tasks);
  updateMetrics(cards,tasks);
}

function renderAdminTable(tbody,tasks){
  if(!tbody) return;
  tbody.innerHTML = '';
  tasks.forEach(t=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${t.title}</td>
      <td>${t.assignee||'-'}</td>
      <td><span class="badge ${badgeClass(t.status)}">${t.status}</span></td>
      <td><span class="badge ${priorityClass(t.priority)}">${t.priority}</span></td>
      <td>${t.dueDate||'-'}</td>
      <td>
        <a class="btn btn-sm btn-outline-secondary" href="./edit-task.html?id=${t.id}"><i class="bi bi-pencil"></i></a>
        <button class="btn btn-sm btn-outline-danger" data-id="${t.id}"><i class="bi bi-trash"></i></button>
      </td>`;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll('button[data-id]').forEach(btn=>{
    btn.addEventListener('click', async()=>{
      const id = btn.getAttribute('data-id');
      const ok = await Swal.fire({title:'Confirm', text:'Delete task?', icon:'warning', showCancelButton:true}).then(r=>r.isConfirmed);
      if(ok){ await deleteTask(id); Swal.fire('Deleted','Task removed','success').then(()=> location.reload()); }
    });
  });
}

function updateMetrics(cards,tasks){
  const total = tasks.length;
  const completed = tasks.filter(t=>t.status==='Completed').length;
  const pending = tasks.filter(t=>t.status==='Pending').length;
  const progress = total? Math.round((completed/total)*100):0;
  if(cards.length>=4){
    cards[0].textContent = total;
    cards[1].textContent = completed;
    cards[2].textContent = pending;
    cards[3].textContent = `${progress}%`;
  }
}

function badgeClass(s){
  if(s==='Completed') return 'bg-success';
  if(s==='Pending') return 'bg-warning text-dark';
  return 'bg-primary';
}
function priorityClass(p){
  if(p==='High') return 'bg-danger';
  if(p==='Low') return 'bg-success';
  return 'bg-warning text-dark';
}