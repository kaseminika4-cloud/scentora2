(() => {
  const storageKey = 'scentora-cart-v1';
  const catalog = {
    rose: { id: 'rose', name: 'مهتابِ صورتی', brand: 'سنتورا · مجموعهٔ گل‌ها', volume: '۵۰ میل', price: 2850000, image: 'assets/shop-perfume-rose.png' },
    amber: { id: 'amber', name: 'سپیدهٔ طلایی', brand: 'سنتورا · مجموعهٔ نور', volume: '۵۰ میل', price: 3120000, image: 'assets/shop-perfume-amber.png' },
    lilac: { id: 'lilac', name: 'بارانِ بنفش', brand: 'سنتورا · مجموعهٔ آرامش', volume: '۵۰ میل', price: 2690000, image: 'assets/shop-perfume-lilac.png' },
    green: { id: 'green', name: 'باغِ باران', brand: 'سنتورا · مجموعهٔ باغ', volume: '۱۰۰ میل', price: 2450000, image: 'assets/shop-perfume-green.png' },
    clear: { id: 'clear', name: 'آینهٔ بلور', brand: 'سنتورا · مجموعهٔ بلور', volume: '۱۰۰ میل', price: 3450000, image: 'assets/shop-perfume-clear.png' },
    plum: { id: 'plum', name: 'شبِ ارغوانی', brand: 'سنتورا · مجموعهٔ شب', volume: '۵۰ میل', price: 3650000, image: 'assets/shop-perfume-plum.png' }
  };

  function read() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (!Array.isArray(stored)) return [];
      return stored.filter(row => catalog[row.id] && Number.isFinite(Number(row.quantity)) && Number(row.quantity) > 0)
        .map(row => ({ id: row.id, quantity: Math.floor(Number(row.quantity)) }));
    } catch {
      return [];
    }
  }

  function write(rows) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(rows));
    } catch {
      // The page can still render if browser storage is unavailable.
    }
    updateCounters();
    window.dispatchEvent(new CustomEvent('scentora-cart-change'));
  }

  function updateCounters() {
    const count = read().reduce((sum, row) => sum + row.quantity, 0).toLocaleString('fa-IR');
    document.querySelectorAll('.cart-count').forEach(counter => { counter.textContent = count; });
  }

  const items = () => read().map(row => ({ ...catalog[row.id], quantity: row.quantity }));
  const count = () => read().reduce((sum, row) => sum + row.quantity, 0);

  function add(id) {
    if (!catalog[id]) return;
    const rows = read();
    const existing = rows.find(row => row.id === id);
    if (existing) existing.quantity += 1;
    else rows.push({ id, quantity: 1 });
    write(rows);
  }

  function setQuantity(id, quantity) {
    const rows = read();
    const existing = rows.find(row => row.id === id);
    if (!existing) return;
    if (quantity <= 0) write(rows.filter(row => row.id !== id));
    else {
      existing.quantity = Math.min(99, Math.floor(quantity));
      write(rows);
    }
  }

  function remove(id) { write(read().filter(row => row.id !== id)); }
  function clear() { write([]); }

  window.ScentoraCart = { items, count, add, setQuantity, remove, clear, updateCounters };
  updateCounters();
  window.addEventListener('storage', updateCounters);
})();
