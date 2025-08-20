function renderCart() {
  const itemsDiv = document.getElementById('cart-items');
  const summaryDiv = document.getElementById('cart-summary');
  if (!itemsDiv || !summaryDiv) return;
  const cart = window.App.getCart();
  itemsDiv.innerHTML = '';
  let subtotal = 0;
  cart.forEach((item, idx) => {
    subtotal += item.price * item.quantity;
    const div = document.createElement('div');
    div.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #eee;">
        <div>
          <strong>${item.title}</strong> ${item.size ? `- ${item.size}` : ''}<br/>
          NGN ${Number(item.price).toLocaleString('en-NG')} x 
          <input type="number" min="1" value="${item.quantity}" style="width:60px" data-idx="${idx}" />
        </div>
        <button data-rm="${idx}">Remove</button>
      </div>
    `;
    itemsDiv.appendChild(div);
  });
  const shipping = subtotal > 0 ? 1500 : 0;
  const total = subtotal + shipping;
  summaryDiv.innerHTML = `
    <p>Subtotal: NGN ${subtotal.toLocaleString('en-NG')}</p>
    <p>Shipping: NGN ${shipping.toLocaleString('en-NG')}</p>
    <p><strong>Total: NGN ${total.toLocaleString('en-NG')}</strong></p>
  `;

  itemsDiv.querySelectorAll('input[type="number"]').forEach(input => {
    input.addEventListener('change', (e) => {
      const i = Number(e.target.getAttribute('data-idx'));
      const cart = window.App.getCart();
      cart[i].quantity = Math.max(1, Number(e.target.value || '1'));
      window.App.setCart(cart);
      renderCart();
    });
  });
  itemsDiv.querySelectorAll('button[data-rm]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.target.getAttribute('data-rm'));
      const cart = window.App.getCart();
      cart.splice(i, 1);
      window.App.setCart(cart);
      renderCart();
    });
  });
}

document.addEventListener('DOMContentLoaded', renderCart);

