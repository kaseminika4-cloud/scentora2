(() => {
  const page = document.querySelector('.shop-page');
  if (!page) return;

  const cards = [...page.querySelectorAll('.shop-product-card')];
  const grid = page.querySelector('#shop-product-grid');
  const search = page.querySelector('#catalog-search');
  const sort = page.querySelector('#catalog-sort');
  const resultCount = page.querySelector('#result-count');
  const emptyState = page.querySelector('#catalog-empty');
  const minPrice = page.querySelector('#price-min');
  const maxPrice = page.querySelector('#price-max');
  const priceSlider = page.querySelector('#price-slider');
  const stockOnly = page.querySelector('#in-stock-only');
  const toast = document.querySelector('.toast');
  const normalize = value => value.trim().toLocaleLowerCase('fa').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
  let toastTimer;

  const showToast = message => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  };

  const checkedValues = name => [...page.querySelectorAll(`input[name="${name}"]:checked`)].map(input => input.value);

  function applyFilters() {
    const query = normalize(search.value);
    const brands = checkedValues('brand');
    const families = checkedValues('family');
    const volumes = checkedValues('volume');
    const low = Math.max(0, Number(minPrice.value) || 0);
    const high = Math.max(low, Number(maxPrice.value) || 5000000);
    const visible = [];

    for (const card of cards) {
      const haystack = normalize(`${card.dataset.name} ${card.dataset.brand} ${card.querySelector('.product-brand').textContent}`);
      const price = Number(card.dataset.price);
      const matches = (!query || haystack.includes(query))
        && (!brands.length || brands.includes(card.dataset.brand))
        && (!families.length || families.includes(card.dataset.family))
        && (!volumes.length || volumes.includes(card.dataset.volume))
        && price >= low && price <= high
        && (!stockOnly.checked || card.dataset.stock === 'true');
      card.hidden = !matches;
      if (matches) visible.push(card);
    }

    visible.sort((a, b) => {
      if (sort.value === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
      if (sort.value === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
      if (sort.value === 'name') return a.dataset.name.localeCompare(b.dataset.name, 'fa');
      return Number(a.dataset.order) - Number(b.dataset.order);
    });
    visible.forEach(card => grid.append(card));
    resultCount.textContent = visible.length.toLocaleString('fa-IR');
    emptyState.hidden = visible.length !== 0;
  }

  search.addEventListener('input', applyFilters);
  sort.addEventListener('change', applyFilters);
  page.querySelectorAll('.filter-panel input').forEach(input => input.addEventListener('input', () => {
    if (input === priceSlider) maxPrice.value = priceSlider.value;
    applyFilters();
  }));
  maxPrice.addEventListener('change', () => {
    const value = Math.min(5000000, Math.max(Number(minPrice.value) || 0, Number(maxPrice.value) || 0));
    maxPrice.value = value;
    priceSlider.value = Math.max(Number(priceSlider.min), value);
    applyFilters();
  });
  minPrice.addEventListener('change', () => {
    minPrice.value = Math.min(Number(maxPrice.value) || 5000000, Math.max(0, Number(minPrice.value) || 0));
    applyFilters();
  });

  function clearFilters() {
    search.value = '';
    sort.value = 'featured';
    minPrice.value = '0';
    maxPrice.value = '5000000';
    priceSlider.value = '5000000';
    stockOnly.checked = false;
    page.querySelectorAll('input[name="family"], input[name="volume"]').forEach(input => { input.checked = false; });
    page.querySelectorAll('input[name="brand"]').forEach(input => { input.checked = true; });
    applyFilters();
  }
  page.querySelector('.clear-filters').addEventListener('click', clearFilters);
  page.querySelector('.clear-empty').addEventListener('click', clearFilters);

  page.querySelectorAll('.favorite').forEach(button => button.addEventListener('click', () => {
    const active = button.classList.toggle('is-favorite');
    button.textContent = active ? '♥' : '♡';
    button.setAttribute('aria-pressed', String(active));
    showToast(active ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها برداشته شد');
  }));
  page.querySelectorAll('.add-to-cart').forEach(button => button.addEventListener('click', () => {
    const productId = button.closest('[data-product-id]')?.dataset.productId;
    if (productId && window.ScentoraCart) window.ScentoraCart.add(productId);
    showToast('عطر به سبد نمایشی اضافه شد');
  }));
  page.querySelector('.shop-search-shortcut').addEventListener('click', () => {
    search.focus();
    search.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  const menuButton = page.querySelector('.menu-toggle');
  menuButton.addEventListener('click', () => {
    const nav = page.querySelector('.main-nav');
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    nav.classList.toggle('is-open', !expanded);
  });

  applyFilters();
})();
