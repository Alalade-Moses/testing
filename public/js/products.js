async function fetchProducts(params = '') {
  const res = await fetch(`/api/products${params}`);
  const data = await res.json();
  return data.products || [];
}

function renderProductCard(product) {
  const div = document.createElement('div');
  div.className = 'card';
  const img = product.images?.[0] || '/images/placeholder.jpg';
  div.innerHTML = `
    <a href="/product.html?id=${product._id}">
      <img src="${img}" alt="${product.title}" />
    </a>
    <div class="content">
      <h3>${product.title}</h3>
      <p>NGN ${Number(product.price).toLocaleString('en-NG')}</p>
      <button data-id="${product._id}">Add to Cart</button>
    </div>
  `;
  div.querySelector('button').addEventListener('click', () => addToCart(product));
  return div;
}

function addToCart(product) {
  const cart = window.App.getCart();
  const existing = cart.find(i => i.productId === product._id);
  if (existing) existing.quantity += 1; else cart.push({ productId: product._id, title: product.title, price: product.price, quantity: 1 });
  window.App.setCart(cart);
}

async function initHome() {
  const featuredGrid = document.getElementById('featured-grid');
  const productsGrid = document.getElementById('products-grid');
  if (!featuredGrid && !productsGrid) return;

  const [featured, all] = await Promise.all([
    fetchProducts('?featured=true'),
    fetchProducts()
  ]);
  if (featuredGrid) featured.forEach(p => featuredGrid.appendChild(renderProductCard(p)));
  if (productsGrid) all.forEach(p => productsGrid.appendChild(renderProductCard(p)));

  const search = document.getElementById('search');
  if (search) {
    search.addEventListener('input', async (e) => {
      const q = encodeURIComponent(e.target.value);
      productsGrid.innerHTML = '';
      const list = await fetchProducts(q ? `?q=${q}` : '');
      list.forEach(p => productsGrid.appendChild(renderProductCard(p)));
    });
  }
}

document.addEventListener('DOMContentLoaded', initHome);

