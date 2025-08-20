async function initAccount() {
  const ordersDiv = document.getElementById('orders');
  const logoutBtn = document.getElementById('logout');

  const meRes = await fetch('/api/auth/me', { credentials: 'include' });
  if (!meRes.ok) { location.href = '/login.html'; return; }

  const res = await fetch('/api/orders/mine', { credentials: 'include' });
  const data = await res.json();
  (data.orders || []).forEach(o => {
    const div = document.createElement('div');
    div.style.border = '1px solid #eee';
    div.style.margin = '8px 0';
    div.style.padding = '8px';
    div.innerHTML = `
      <div><strong>Order #${o._id}</strong> - ${o.orderStatus} - ${o.paymentStatus}</div>
      <div>Total: NGN ${Number(o.totalAmount).toLocaleString('en-NG')}</div>
      <ul>${o.items.map(i => `<li>${i.title} ${i.size ? '('+i.size+')' : ''} x ${i.quantity}</li>`).join('')}</ul>
    `;
    ordersDiv.appendChild(div);
  });

  logoutBtn.addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    location.href = '/';
  });
}

document.addEventListener('DOMContentLoaded', initAccount);

