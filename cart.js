(() => {
  const page = document.querySelector('.cart-page');
  if (!page || !window.ScentoraCart) return;

  const list = page.querySelector('#cart-items');
  const empty = page.querySelector('#cart-empty');
  const template = page.querySelector('#cart-row-template');
  const subtotalNode = page.querySelector('#cart-subtotal');
  const shippingNode = page.querySelector('#cart-shipping');
  const discountNode = page.querySelector('#cart-discount');
  const discountLine = page.querySelector('#discount-line');
  const totalNode = page.querySelector('#cart-total');
  const couponForm = page.querySelector('#coupon-form');
  const couponInput = page.querySelector('#coupon-code');
  const couponFeedback = page.querySelector('#coupon-feedback');
  const toast = document.querySelector('.toast');
  const money = value => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
  let appliedCoupon = false;
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  function render() {
    const items = window.ScentoraCart.items();
    list.replaceChildren();
    empty.hidden = items.length > 0;
    page.querySelector('.cart-summary').classList.toggle('is-empty', items.length === 0);

    let subtotal = 0;
    for (const item of items) {
      subtotal += item.price * item.quantity;
      const row = template.content.firstElementChild.cloneNode(true);
      row.dataset.productId = item.id;
      const image = row.querySelector('.cart-thumb');
      image.src = item.image;
      image.alt = `تصویر ${item.name}`;
      row.querySelector('.cart-brand').textContent = item.brand;
      row.querySelector('.cart-product-name').textContent = item.name;
      row.querySelector('.cart-volume').textContent = item.volume;
      row.querySelector('.quantity-value').textContent = item.quantity.toLocaleString('fa-IR');
      row.querySelector('.cart-line-price').textContent = money(item.price * item.quantity);
      row.querySelector('.quantity-decrease').addEventListener('click', () => window.ScentoraCart.setQuantity(item.id, item.quantity - 1));
      row.querySelector('.quantity-increase').addEventListener('click', () => window.ScentoraCart.setQuantity(item.id, item.quantity + 1));
      row.querySelector('.cart-remove').addEventListener('click', () => {
        window.ScentoraCart.remove(item.id);
        showToast('عطر از سبد خرید حذف شد.');
      });
      list.append(row);
    }

    const shipping = subtotal === 0 || subtotal >= 3000000 ? 0 : 150000;
    const discount = appliedCoupon ? Math.round(subtotal * 0.1) : 0;
    subtotalNode.textContent = money(subtotal);
    shippingNode.textContent = subtotal === 0 ? '—' : shipping === 0 ? 'رایگان' : money(shipping);
    discountLine.hidden = !appliedCoupon || subtotal === 0;
    discountNode.textContent = `− ${money(discount)}`;
    totalNode.textContent = money(Math.max(0, subtotal + shipping - discount));
    page.querySelector('.checkout-button').disabled = items.length === 0;
  }

  couponForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!window.ScentoraCart.count()) {
      couponFeedback.textContent = 'برای اعمال کد، ابتدا عطری به سبد اضافه کن.';
      couponFeedback.className = 'coupon-feedback is-error';
      return;
    }
    if (couponInput.value.trim().toUpperCase() === 'SCENTORA10') {
      appliedCoupon = true;
      couponFeedback.textContent = 'کد نمایشی با موفقیت اعمال شد.';
      couponFeedback.className = 'coupon-feedback is-success';
    } else {
      appliedCoupon = false;
      couponFeedback.textContent = 'این کد در نسخهٔ نمایشی معتبر نیست.';
      couponFeedback.className = 'coupon-feedback is-error';
    }
    render();
  });

  page.querySelector('.checkout-button').addEventListener('click', () => {
    if (!window.ScentoraCart.count()) return;
    window.location.href = 'auth.html?next=checkout';
  });

  const menuButton = page.querySelector('.menu-toggle');
  menuButton.addEventListener('click', () => {
    const nav = page.querySelector('.main-nav');
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });

  window.addEventListener('scentora-cart-change', render);
  render();
})();
