export function getSession(){
  try{ return JSON.parse(localStorage.getItem('session')) || null; }catch{ return null; }
}
export function setSession(user){ localStorage.setItem('session', JSON.stringify({ id:user.id, role:user.role, fullName:user.fullName })); }
export function clearSession(){ localStorage.removeItem('session'); }
