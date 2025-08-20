const apiBase = '/api';
window.PAYSTACK_PUBLIC_KEY = '';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch {
    return [];
  }
}

function setCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  const count = cart.reduce((acc, item) => acc + item.quantity, 0);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = String(count);
}

setCart(getCart());

async function getCurrentUser() {
  try {
    const res = await fetch(`${apiBase}/auth/me`, { credentials: 'include' });
    if (!res.ok) throw new Error('not logged');
    const data = await res.json();
    return data.user;
  } catch {
    return null;
  }
}

(async () => {
  const user = await getCurrentUser();
  const loginLink = document.getElementById('login-link');
  const accountLink = document.getElementById('account-link');
  if (user && loginLink && accountLink) {
    loginLink.style.display = 'none';
    accountLink.style.display = '';
  }
  try {
    const res = await fetch(`${apiBase}/payments/paystack/public-key`);
    const data = await res.json();
    if (data.publicKey) window.PAYSTACK_PUBLIC_KEY = data.publicKey;
  } catch {}
})();

window.App = { apiBase, getCart, setCart };

