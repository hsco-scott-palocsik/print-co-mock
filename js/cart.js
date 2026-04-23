const FREE_SHIPPING_THRESHOLD = 75;

function getItems() {
  return [...document.querySelectorAll('.cart-item:not([hidden])')].map(item => ({
    el:    item,
    price: parseFloat(item.dataset.price),
    qty:   parseInt(item.querySelector('[data-qty]').textContent),
  }));
}

function updateSummary() {
  const items    = getItems();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const badge    = items.reduce((sum, i) => sum + i.qty, 0);

  document.getElementById('summary-subtotal').textContent = '$' + subtotal.toFixed(2);
  document.getElementById('summary-total').textContent    = '$' + subtotal.toFixed(2);
  document.getElementById('cart-badge').textContent       = badge;

  const shipping = document.getElementById('summary-shipping');
  shipping.textContent = subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : 'Calculated at checkout';
  shipping.style.color = subtotal >= FREE_SHIPPING_THRESHOLD ? '#2d7a3a' : '';

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const pct       = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);
  document.getElementById('nudge-fill').style.width = pct + '%';

  const nudgeText = document.getElementById('nudge-text');
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    nudgeText.textContent = 'You\'ve unlocked free US shipping!';
    nudgeText.style.color = '#2d7a3a';
  } else {
    nudgeText.textContent = 'Add $' + remaining.toFixed(2) + ' more to get free US shipping.';
    nudgeText.style.color = '';
  }

  const isEmpty = items.length === 0;
  document.getElementById('cart-empty').hidden   = !isEmpty;
  document.getElementById('cart-summary').hidden =  isEmpty;
  document.getElementById('shipping-nudge').hidden = isEmpty;
}

document.querySelectorAll('.qty-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const id      = btn.dataset.id;
    const item    = document.querySelector(`.cart-item[data-id="${id}"]`);
    const qtyEl   = item.querySelector('[data-qty]');
    const priceEl = item.querySelector('[data-line-price]');
    const price   = parseFloat(item.dataset.price);
    let qty       = parseInt(qtyEl.textContent);

    if (btn.dataset.action === 'increase') qty++;
    if (btn.dataset.action === 'decrease') qty = Math.max(1, qty - 1);

    qtyEl.textContent   = qty;
    priceEl.textContent = '$' + (price * qty).toFixed(2);
    updateSummary();
  });
});

document.querySelectorAll('[data-remove]').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.cart-item').hidden = true;
    updateSummary();
  });
});

updateSummary();
