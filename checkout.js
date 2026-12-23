(() => {
  const page = document.querySelector('.checkout-page');
  if (!page || !window.ScentoraCart) return;

  const sessionKey = 'scentora-demo-session-v1';
  let session;
  try { session = JSON.parse(localStorage.getItem(sessionKey) || 'null'); } catch { session = null; }
  if (!session) {
    location.replace('auth.html?next=checkout');
    return;
  }
  if (!window.ScentoraCart.count()) {
    location.replace('cart.html');
    return;
  }

  const form = page.querySelector('#checkout-form');
  const itemsNode = page.querySelector('#checkout-items');
  const subtotalNode = page.querySelector('#checkout-subtotal');
  const shippingNode = page.querySelector('#checkout-shipping');
  const totalNode = page.querySelector('#checkout-total');
  const shippingPrice = page.querySelector('#shipping-price');
  const number = value => new Intl.NumberFormat('fa-IR').format(value);
  const money = value => `${number(value)} تومان`;
  const items = window.ScentoraCart.items();
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const standardShipping = subtotal === 0 || subtotal >= 3000000 ? 0 : 150000;
  page.querySelector('#customer-greeting').textContent = `سفارش به نام ${session.name} ثبت نمایشی می‌شود.`;
  form.elements.name.value = session.name || '';
  form.elements.email.value = session.email || '';
  shippingPrice.textContent = standardShipping ? money(standardShipping) : 'رایگان';

  for (const item of items) {
    const row = document.createElement('article');
    row.className = 'checkout-item';
    const img = document.createElement('img');
    img.src = item.image;
    img.alt = `تصویر ${item.name}`;
    const copy = document.createElement('span');
    const title = document.createElement('strong');
    title.textContent = item.name;
    const detail = document.createElement('small');
    detail.textContent = `${item.volume} · تعداد ${number(item.quantity)}`;
    copy.append(title, detail);
    const price = document.createElement('b');
    price.textContent = money(item.price * item.quantity);
    row.append(img, copy, price);
    itemsNode.append(row);
  }

  function renderTotal() {
    const express = form.elements.shipping.value === 'express';
    const shipping = express ? 250000 : standardShipping;
    subtotalNode.textContent = money(subtotal);
    shippingNode.textContent = shipping === 0 ? 'رایگان' : money(shipping);
    totalNode.textContent = money(subtotal + shipping);
  }

  form.querySelectorAll('[name="shipping"]').forEach(radio => radio.addEventListener('change', renderTotal));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const orderId = `SN-${Date.now().toString().slice(-7)}`;
    try {
      const orders = JSON.parse(localStorage.getItem('scentora-demo-orders-v1') || '[]');
      orders.unshift({ id: orderId, customer: session.email, items, total: totalNode.textContent, createdAt: new Date().toISOString() });
      localStorage.setItem('scentora-demo-orders-v1', JSON.stringify(orders.slice(0, 10)));
    } catch { /* the confirmation still works when storage is unavailable */ }
    window.ScentoraCart.clear();
    page.querySelector('#checkout-layout').hidden = true;
    page.querySelector('.checkout-heading').hidden = true;
    const success = page.querySelector('#order-success');
    page.querySelector('#order-success-copy').textContent = `شمارهٔ سفارش ${orderId} · نتیجه فقط برای نمایش ساخته شد و پرداختی انجام نشد.`;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
})();
