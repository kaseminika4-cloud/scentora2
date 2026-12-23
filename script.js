const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealItems.forEach((item) => revealObserver.observe(item));

const toast = document.querySelector('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelectorAll('.add-to-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.closest('[data-product-id]')?.dataset.productId;
    if (productId && window.ScentoraCart) window.ScentoraCart.add(productId);
    showToast('عطر به سبد نمایشی اضافه شد.');
  });
});

document.querySelectorAll('.favorite').forEach((button) => {
  button.addEventListener('click', () => {
    const active = button.classList.toggle('is-favorite');
    button.textContent = active ? '♥' : '♡';
    showToast(active ? 'به علاقه‌مندی‌های نمایشی اضافه شد.' : 'از علاقه‌مندی‌های نمایشی برداشته شد.');
  });
});

const searchToggle = document.querySelector('.search-toggle');
const searchBox = document.querySelector('.search-box');
searchToggle.addEventListener('click', () => {
  searchBox.hidden = !searchBox.hidden;
  if (!searchBox.hidden) document.querySelector('#site-search').focus();
});
searchBox.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = document.querySelector('#site-search').value.trim();
  showToast(query ? `جست‌وجوی «${query}» در نسخهٔ نمایشی آماده است.` : 'نام عطر یا برند را بنویس.');
});

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mainNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

const newsletterForm = document.querySelector('.newsletter-form');
const newsletterEmail = document.querySelector('#newsletter-email');
const newsletterFeedback = document.querySelector('.newsletter-feedback');
newsletterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!newsletterEmail.value.trim() || !newsletterEmail.validity.valid) {
    newsletterFeedback.textContent = 'یک نشانی ایمیل معتبر وارد کن.';
    newsletterFeedback.classList.add('is-error');
    newsletterEmail.focus();
    return;
  }
  newsletterFeedback.textContent = 'ممنون؛ عضویتت در پیش‌نمایش ثبت شد.';
  newsletterFeedback.classList.remove('is-error');
  newsletterForm.reset();
});
