const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginMsg = document.getElementById('loginMsg');
const registerMsg = document.getElementById('registerMsg');

if ($utils.getAuth()) {
  $utils.goToDashboard();
}

loginForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  loginMsg.textContent = '';
  try {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const data = await $utils.api('/auth/login', { method:'POST', body: JSON.stringify({ email, password })});
    $utils.saveAuth(data);
    $utils.goToDashboard();
  } catch(err){
    loginMsg.textContent = err.message;
  }
});

registerForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  registerMsg.textContent = '';
  try {
    const name = document.getElementById('r_name').value;
    const email = document.getElementById('r_email').value;
    const password = document.getElementById('r_password').value;
    const role = document.getElementById('r_role').value;
    const data = await $utils.api('/auth/register', { method:'POST', body: JSON.stringify({ name, email, password, role })});
    $utils.saveAuth(data);
    $utils.goToDashboard();
  } catch(err){
    registerMsg.textContent = err.message;
  }
});

