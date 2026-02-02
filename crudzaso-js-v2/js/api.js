export const API_URL = localStorage.getItem('API_URL') || 'http://localhost:3000';

export async function getUserByCredentials(email, password){
  const res = await fetch(`${API_URL}/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
  return res.json();
}

export async function registerUser(user){
  const res = await fetch(`${API_URL}/users`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(user)});
  return res.json();
}

export async function getTasks(query=''){
  const res = await fetch(`${API_URL}/tasks${query}`);
  return res.json();
}

export async function getTask(id){
  const res = await fetch(`${API_URL}/tasks/${id}`);
  return res.json();
}

export async function createTask(task){
  const res = await fetch(`${API_URL}/tasks`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(task)});
  return res.json();
}

export async function updateTask(id, task){
  const res = await fetch(`${API_URL}/tasks/${id}`, {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(task)});
  return res.json();
}

export async function deleteTask(id){
  return fetch(`${API_URL}/tasks/${id}`, {method:'DELETE'});
}