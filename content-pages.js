(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }));
  }

  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    const feedback = document.querySelector('#contact-feedback');
    contactForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!contactForm.reportValidity()) {
        feedback.textContent = 'لطفاً فیلدها را بررسی و کامل کن.';
        feedback.className = 'contact-feedback is-error';
        return;
      }
      feedback.textContent = 'پیامت در این پیش‌نمایش ثبت شد؛ چیزی به سرور ارسال نشده است.';
      feedback.className = 'contact-feedback is-success';
      contactForm.reset();
    });
  }

  const filters = document.querySelectorAll('.journal-filter');
  const articles = document.querySelectorAll('.journal-article');
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(option => {
      const active = option === button;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-pressed', String(active));
    });
    articles.forEach(article => { article.hidden = filter !== 'all' && article.dataset.category !== filter; });
  }));
})();
