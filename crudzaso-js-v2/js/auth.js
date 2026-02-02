import { getUserByCredentials, registerUser } from './api.js';
import { setSession } from './storage.js';
import { redirectHome } from './guards.js';

export function initLogin(){
  const form = document.querySelector('form');
  if(!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const users = await getUserByCredentials(email,password);
    if(users.length){
      const user = users[0];
      setSession(user);
      Swal.fire('Success','Logged in','success').then(()=> redirectHome(user.role));
    }else{
      Swal.fire('Error','Invalid credentials','error');
    }
  });
}

export function initRegister(){
  const form = document.querySelector('form');
  if(!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const confirm = document.getElementById('confirmPassword').value.trim();
    if(!fullName || !email || !password){ return Swal.fire('Error','Required fields missing','error'); }
    if(password !== confirm){ return Swal.fire('Error','Passwords do not match','error'); }
    const user = await registerUser({ fullName, email, password, role:'user' });
    Swal.fire('Success','Registered','success').then(()=> window.location.href = './login.html');
  });
}
