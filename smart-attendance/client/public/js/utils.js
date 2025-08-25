const API_BASE = (typeof window !== 'undefined' && window.API_BASE) || 'http://localhost:4000/api';

function saveAuth(data){
  localStorage.setItem('auth', JSON.stringify(data));
}

function getAuth(){
  const raw = localStorage.getItem('auth');
  return raw ? JSON.parse(raw) : null;
}

function authHeader(){
  const auth = getAuth();
  return auth?.token ? { 'Authorization': `Bearer ${auth.token}` } : {};
}

function goToDashboard(){
  const auth = getAuth();
  if (!auth) return;
  if (auth.user.role === 'teacher') window.location.href = '/teacher.html';
  else window.location.href = '/student.html';
}

async function api(path, options={}){
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers||{}), ...authHeader() },
  });
  if (!res.ok) throw new Error((await res.json()).message || 'Request failed');
  return res.json();
}

window.$utils = { saveAuth, getAuth, authHeader, goToDashboard, api };

