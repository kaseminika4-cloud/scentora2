(() => {
  const page = document.querySelector('.account-page');
  if (!page) return;

  const feedback = page.querySelector('#account-feedback');
  const loginForm = page.querySelector('#login-panel');
  const registerForm = page.querySelector('#register-panel');
  const loginTab = page.querySelector('#login-tab');
  const registerTab = page.querySelector('#register-tab');
  const logoutButton = page.querySelector('#logout-button');
  const accountsKey = 'scentora-demo-accounts-v1';
  const sessionKey = 'scentora-demo-session-v1';
  const next = new URLSearchParams(location.search).get('next') === 'checkout' ? 'checkout.html' : 'checkout.html';

  function message(text, isError = false) {
    feedback.textContent = text;
    feedback.classList.toggle('is-error', isError);
  }

  function readAccounts() {
    try { return JSON.parse(localStorage.getItem(accountsKey) || '[]'); }
    catch { return []; }
  }

  function showTab(which) {
    const registering = which === 'register';
    loginForm.hidden = registering;
    registerForm.hidden = !registering;
    loginTab.classList.toggle('is-active', !registering);
    registerTab.classList.toggle('is-active', registering);
    loginTab.setAttribute('aria-selected', String(!registering));
    registerTab.setAttribute('aria-selected', String(registering));
    message('');
  }

  function updateSessionState() {
    let session;
    try { session = JSON.parse(localStorage.getItem(sessionKey) || 'null'); } catch { session = null; }
    logoutButton.hidden = !session;
    if (session) {
      page.querySelector('.account-lead').textContent = `سلام ${session.name}، برای ادامه به تسویه‌حساب برو.`;
      message('وارد حساب نمایشی شده‌ای.');
    }
    return session;
  }

  async function passwordHash(password, salt) {
    if (!crypto.subtle) throw new Error('secure-context');
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const result = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: Uint8Array.from(atob(salt), ch => ch.charCodeAt(0)), iterations: 120000 }, material, 256);
    return Array.from(new Uint8Array(result), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function makeSalt() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return btoa(String.fromCharCode(...bytes));
  }

  loginTab.addEventListener('click', () => showTab('login'));
  registerTab.addEventListener('click', () => showTab('register'));

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const email = loginForm.elements.email.value.trim().toLowerCase();
    const password = loginForm.elements.password.value;
    const account = readAccounts().find(row => row.email === email);
    if (!account) return message('برای این ایمیل حسابی پیدا نشد؛ ابتدا حساب بساز.', true);
    try {
      if (await passwordHash(password, account.salt) !== account.hash) return message('رمز عبور درست نیست.', true);
      localStorage.setItem(sessionKey, JSON.stringify({ name: account.name, email: account.email, signedAt: Date.now() }));
      location.href = next;
    } catch {
      message('ورود امن در این مرورگر فعال نیست. صفحه را با localhost در VS Code باز کن.', true);
    }
  });

  registerForm.addEventListener('submit', async event => {
    event.preventDefault();
    const name = registerForm.elements.name.value.trim();
    const email = registerForm.elements.email.value.trim().toLowerCase();
    const password = registerForm.elements.password.value;
    const accounts = readAccounts();
    if (accounts.some(row => row.email === email)) return message('برای این ایمیل حساب وجود دارد؛ از بخش ورود استفاده کن.', true);
    try {
      const salt = makeSalt();
      const hash = await passwordHash(password, salt);
      accounts.push({ name, email, salt, hash });
      localStorage.setItem(accountsKey, JSON.stringify(accounts));
      localStorage.setItem(sessionKey, JSON.stringify({ name, email, signedAt: Date.now() }));
      location.href = next;
    } catch {
      message('ساخت حساب امن در این مرورگر فعال نیست. صفحه را با localhost در VS Code باز کن.', true);
    }
  });

  page.querySelector('#forgot-password').addEventListener('click', () => {
    const email = loginForm.elements.email.value.trim().toLowerCase();
    if (!email) {
      message('ابتدا ایمیلت را در کادر بالا وارد کن.', true);
      loginForm.elements.email.focus();
      return;
    }
    message(readAccounts().some(row => row.email === email) ? 'بازیابی ایمیل در نسخهٔ نمایشی ارسال نمی‌شود؛ برای این حساب با پشتیبانی تماس بگیر.' : 'حسابی با این ایمیل پیدا نشد.', true);
  });

  logoutButton.addEventListener('click', () => {
    localStorage.removeItem(sessionKey);
    page.querySelector('.account-lead').textContent = 'برای ادامهٔ خرید، وارد حساب شو یا حساب تازه‌ای بساز.';
    logoutButton.hidden = true;
    showTab('login');
    message('از حساب خارج شدی.');
  });

  const menuButton = page.querySelector('.menu-toggle');
  if (menuButton) menuButton.addEventListener('click', () => {
    const nav = page.querySelector('.main-nav');
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });

  updateSessionState();
})();
