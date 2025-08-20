async function initCheckout() {
  const form = document.getElementById('checkout-form');
  const statusDiv = document.getElementById('checkout-status');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const cart = window.App.getCart();
    if (cart.length === 0) return alert('Cart is empty');

    const formData = new FormData(form);
    const shippingAddress = Object.fromEntries(formData.entries());
    const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal > 0 ? 1500 : 0;
    const total = subtotal + shipping;

    try {
      const userRes = await fetch('/api/auth/me', { credentials: 'include' });
      if (!userRes.ok) { location.href = '/login.html'; return; }
      const { user } = await userRes.json();

      const initRes = await fetch('/api/payments/paystack/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: shippingAddress.email,
          amountKobo: Math.round(total * 100),
          metadata: { cart }
        })
      });
      const initData = await initRes.json();
      if (!initRes.ok) throw new Error(initData.error || 'Payment init failed');

      const handler = PaystackPop.setup({
        key: window.PAYSTACK_PUBLIC_KEY || 'pk_test_xxx',
        email: shippingAddress.email,
        amount: Math.round(total * 100),
        currency: 'NGN',
        ref: initData.reference,
        callback: async function(response) {
          statusDiv.textContent = 'Verifying payment...';
          const verifyRes = await fetch(`/api/payments/paystack/verify?reference=${response.reference}`, { credentials: 'include' });
          const verifyData = await verifyRes.json();
          if (verifyData.status === 'success') {
            const orderRes = await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({
                items: cart,
                shippingAddress,
                totalAmount: total,
                paymentReference: response.reference,
                paymentGateway: 'paystack'
              })
            });
            const orderData = await orderRes.json();
            if (!orderRes.ok) throw new Error(orderData.error || 'Order failed');
            localStorage.removeItem('cart');
            window.App.setCart([]);
            statusDiv.textContent = 'Payment successful! Order placed.';
          } else {
            statusDiv.textContent = 'Payment not successful.';
          }
        },
        onClose: function() {
          statusDiv.textContent = 'Payment window closed.';
        }
      });

      handler.openIframe();
    } catch (err) {
      statusDiv.textContent = err.message;
    }
  });
}

document.addEventListener('DOMContentLoaded', initCheckout);

