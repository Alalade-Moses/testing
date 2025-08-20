async function initProductDetail() {
  const container = document.getElementById('product-detail');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if (!id || !container) return;
  const res = await fetch(`/api/products/${id}`);
  const data = await res.json();
  const p = data.product;
  const img = p.images?.[0] || '/images/placeholder.jpg';
  container.innerHTML = `
    <div class="product-detail">
      <img src="${img}" alt="${p.title}" style="max-width:400px; width:100%"/>
      <div>
        <h1>${p.title}</h1>
        <p>NGN ${Number(p.price).toLocaleString('en-NG')}</p>
        <p>${p.description}</p>
        <label>Size:
          <select id="size-select">
            ${(p.sizes || []).map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </label>
        <label>Quantity: <input id="qty" type="number" min="1" value="1"/></label>
        <button id="add">Add to Cart</button>
      </div>
    </div>
  `;
  document.getElementById('add').addEventListener('click', () => {
    const size = document.getElementById('size-select')?.value;
    const quantity = Number(document.getElementById('qty').value || '1');
    const cart = window.App.getCart();
    const existing = cart.find(i => i.productId === p._id && i.size === size);
    if (existing) existing.quantity += quantity; else cart.push({ productId: p._id, title: p.title, price: p.price, quantity, size });
    window.App.setCart(cart);
    alert('Added to cart');
  });
}

document.addEventListener('DOMContentLoaded', initProductDetail);

