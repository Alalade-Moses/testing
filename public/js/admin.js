async function initAdmin() {
  const meRes = await fetch('/api/auth/me', { credentials: 'include' });
  if (!meRes.ok) { location.href = '/login.html'; return; }
  const { user } = await meRes.json();
  if (!user?.isAdmin) { location.href = '/'; return; }

  const statsDiv = document.getElementById('stats');
  const ordersDiv = document.getElementById('recent-orders');
  const addForm = document.getElementById('add-product-form');

  const statsRes = await fetch('/api/admin/stats', { credentials: 'include' });
  const stats = await statsRes.json();
  statsDiv.innerHTML = `
    <p>Products: ${stats.productsCount}</p>
    <p>Orders: ${stats.ordersCount}</p>
  `;

  ordersDiv.innerHTML = (stats.recentOrders || []).map(o => `
    <div style="border:1px solid #eee;margin:8px 0;padding:8px;">
      <div><strong>#${o._id}</strong> - ${o.orderStatus} - ${o.paymentStatus}</div>
      <div>NGN ${Number(o.totalAmount).toLocaleString('en-NG')}</div>
    </div>
  `).join('');

  addForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(addForm);
    const values = Object.fromEntries(fd.entries());
    const payload = {
      title: values.title,
      description: values.description,
      price: Number(values.price),
      category: values.category || undefined,
      sizes: values.sizes ? values.sizes.split(',').map(s => s.trim()) : [],
      images: values.images ? values.images.split(',').map(s => s.trim()) : [],
      stock: values.stock ? Number(values.stock) : 0,
      isFeatured: Boolean(values.isFeatured)
    };
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      alert('Product added');
      location.reload();
    } else {
      alert('Failed to add product');
    }
  });
}

document.addEventListener('DOMContentLoaded', initAdmin);

