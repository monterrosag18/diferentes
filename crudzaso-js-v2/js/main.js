import { enforceGuards, setupLogout } from './guards.js';
import { initLogin, initRegister } from './auth.js';
import { initAdminDashboard } from './admin.js';
import { initUserTasks, initCreateTask, initEditTask } from './user.js';

window.addEventListener('DOMContentLoaded',()=>{
  enforceGuards();
  const path = location.pathname.replace(/\\/g,'/');
  if(path.endsWith('/pages/auth/login.html')) initLogin();
  if(path.endsWith('/pages/auth/register.html')) initRegister();
  if(path.endsWith('/pages/admin/dashboard.html')){ initAdminDashboard(); setupLogout('#logout'); }
  if(path.endsWith('/pages/user/my-tasks.html')){ initUserTasks(); setupLogout('#logout'); }
  if(path.endsWith('/pages/user/create-task.html')) initCreateTask();
  if(path.endsWith('/pages/user/edit-task.html')) initEditTask();
  if(path.endsWith('/pages/admin/edit-task.html')) initEditTask();
});