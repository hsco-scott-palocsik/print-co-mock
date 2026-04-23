const showAddCardBtn   = document.getElementById('show-add-card');
const addCardSection   = document.getElementById('add-card-section');
const cancelAddCard    = document.getElementById('cancel-add-card');
const saveCardBtn      = document.getElementById('save-card');

const removeCardModal  = document.getElementById('remove-card-modal');
const removeCardClose  = document.getElementById('remove-card-close');
const removeCardCancel = document.getElementById('remove-card-cancel');
const removeCardConfirm = document.getElementById('remove-card-confirm');

let pendingRemoveCardId = null;

// Format card number with spaces
document.getElementById('card-number').addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
});

// Format expiry MM / YY
document.getElementById('card-expiry').addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + ' / ' + v.slice(2);
  e.target.value = v;
});

// Show / hide add form
showAddCardBtn.addEventListener('click', () => {
  addCardSection.hidden = false;
  addCardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.getElementById('card-name').focus();
});

cancelAddCard.addEventListener('click', () => {
  addCardSection.hidden = true;
  clearForm();
});

function clearForm() {
  document.getElementById('card-name').value   = '';
  document.getElementById('card-number').value = '';
  document.getElementById('card-expiry').value = '';
  document.getElementById('card-cvc').value    = '';
}

saveCardBtn.addEventListener('click', () => {
  const name   = document.getElementById('card-name').value.trim();
  const number = document.getElementById('card-number').value.replace(/\s/g, '');
  const expiry = document.getElementById('card-expiry').value.trim();

  if (!name || number.length < 13 || !expiry) return;

  const last4 = number.slice(-4);
  const id    = 'card-' + Date.now();

  const card = document.createElement('div');
  card.className = 'address-card';
  card.id = id;
  card.innerHTML = `
    <div class="address-body">
      <div class="payment-card-row">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="22" viewBox="0 0 32 22" fill="none" class="card-brand-icon">
          <rect width="32" height="22" rx="3" fill="#e0e0e0"/>
          <rect x="0" y="7" width="32" height="5" fill="#bbb"/>
        </svg>
        <div>
          <div class="address-name">Card ending in ${last4}</div>
          <div class="address-lines"><span>Expires ${expiry}</span></div>
        </div>
      </div>
    </div>
    <div class="address-actions">
      <button class="btn-address-action btn-address-remove" data-remove-card="${id}">Remove</button>
    </div>
  `;

  document.getElementById('card-list').appendChild(card);
  wireCard(card);
  addCardSection.hidden = true;
  clearForm();
});

function wireCard(card) {
  card.querySelector('[data-remove-card]')?.addEventListener('click', () => {
    pendingRemoveCardId = card.id;
    removeCardModal.hidden = false;
  });
}

document.querySelectorAll('.address-card').forEach(wireCard);

removeCardClose.addEventListener('click',   () => { removeCardModal.hidden = true; });
removeCardCancel.addEventListener('click',  () => { removeCardModal.hidden = true; });
removeCardModal.addEventListener('click', e => { if (e.target === removeCardModal) removeCardModal.hidden = true; });

removeCardConfirm.addEventListener('click', () => {
  if (pendingRemoveCardId) {
    document.getElementById(pendingRemoveCardId)?.remove();
    pendingRemoveCardId = null;
  }
  removeCardModal.hidden = true;
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') removeCardModal.hidden = true;
});
