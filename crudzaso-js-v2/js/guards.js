import { getSession, clearSession } from './storage.js';

const routeRoleMap = {
  '/pages/admin/dashboard.html': ['admin'],
  '/pages/admin/edit-task.html': ['admin'],
  '/pages/user/my-tasks.html': ['user'],
  '/pages/user/create-task.html': ['user'],
  '/pages/user/edit-task.html': ['user'],
  '/pages/user/profile.html': ['user'],
  '/pages/auth/login.html': ['guest','admin','user'],
  '/pages/auth/register.html': ['guest','admin','user']
};

export function enforceGuards(){
  const session = getSession();
  const path = window.location.pathname.replace(/\\/g,'/');

  // Normalize path to end of route
  const route = Object.keys(routeRoleMap).find(r => path.endsWith(r));
  if(!route){ return; }

  const allowed = routeRoleMap[route];
  const role = session?.role || 'guest';

  // If logged-in and on auth pages, redirect to home by role
  if((route.includes('/auth/')) && role !== 'guest'){
    return redirectHome(role);
  }

  // Enforce role-based access
  if(role === 'guest' && !allowed.includes('guest')){
    return window.location.href = '../../pages/auth/login.html';
  }
  if(role !== 'guest' && !allowed.includes(role)){
    // If unauthorized, send to role home
    return redirectHome(role);
  }
}

export function redirectHome(role){
  if(role === 'admin') window.location.href = '../admin/dashboard.html';
  else window.location.href = '../user/my-tasks.html';
}

export function setupLogout(selector){
  const el = document.querySelector(selector);
  if(el){ el.addEventListener('click',(e)=>{ e.preventDefault(); clearSession(); window.location.href = '../auth/login.html'; }); }
}
