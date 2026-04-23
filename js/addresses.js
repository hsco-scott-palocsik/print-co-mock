const addressModal      = document.getElementById('address-modal');
const addressModalTitle = document.getElementById('address-modal-title');
const addressModalClose = document.getElementById('address-modal-close');
const addressModalCancel = document.getElementById('address-modal-cancel');
const addressModalSave  = document.getElementById('address-modal-save');
const addAddressBtn     = document.getElementById('add-address-btn');

const removeModal       = document.getElementById('remove-modal');
const removeModalClose  = document.getElementById('remove-modal-close');
const removeModalCancel = document.getElementById('remove-modal-cancel');
const removeModalConfirm = document.getElementById('remove-modal-confirm');

let pendingRemoveId = null;

function openAddressModal(title) {
  addressModalTitle.textContent = title;
  addressModal.hidden = false;
}

function closeAddressModal() {
  addressModal.hidden = true;
  document.getElementById('addr-first').value = '';
  document.getElementById('addr-last').value  = '';
  document.getElementById('addr-street').value = '';
  document.getElementById('addr-city').value  = '';
  document.getElementById('addr-state').value = '';
  document.getElementById('addr-zip').value   = '';
  document.getElementById('addr-phone').value = '';
}

addAddressBtn.addEventListener('click', () => openAddressModal('Add shipping address'));
addressModalClose.addEventListener('click', closeAddressModal);
addressModalCancel.addEventListener('click', closeAddressModal);
addressModal.addEventListener('click', e => { if (e.target === addressModal) closeAddressModal(); });

addressModalSave.addEventListener('click', () => {
  const first  = document.getElementById('addr-first').value.trim();
  const last   = document.getElementById('addr-last').value.trim();
  const street = document.getElementById('addr-street').value.trim();
  const city   = document.getElementById('addr-city').value.trim();
  const state  = document.getElementById('addr-state').value.trim();
  const zip    = document.getElementById('addr-zip').value.trim();
  const phone  = document.getElementById('addr-phone').value.trim();

  if (!first || !last || !street || !city || !state || !zip) return;

  const id = 'address-' + Date.now();
  const card = document.createElement('div');
  card.className = 'address-card';
  card.id = id;
  card.innerHTML = `
    <div class="address-body">
      <div class="address-name">${first} ${last}</div>
      <div class="address-lines">
        <span>${street}</span>
        <span>${city}, ${state} ${zip}</span>
        ${phone ? `<span>${phone}</span>` : ''}
      </div>
    </div>
    <div class="address-actions">
      <button class="btn-address-action" data-edit-address="${id}">Edit</button>
      <span class="address-action-divider">|</span>
      <button class="btn-address-action btn-address-remove" data-remove-address="${id}">Remove</button>
    </div>
  `;
  document.getElementById('address-list').appendChild(card);
  wireAddressCard(card);
  closeAddressModal();
});

function wireAddressCard(card) {
  card.querySelector('[data-edit-address]')?.addEventListener('click', () => {
    openAddressModal('Edit shipping address');
  });

  card.querySelector('[data-remove-address]')?.addEventListener('click', () => {
    pendingRemoveId = card.id;
    removeModal.hidden = false;
  });
}

document.querySelectorAll('.address-card').forEach(wireAddressCard);

removeModalClose.addEventListener('click',   () => { removeModal.hidden = true; });
removeModalCancel.addEventListener('click',  () => { removeModal.hidden = true; });
removeModal.addEventListener('click', e => { if (e.target === removeModal) removeModal.hidden = true; });

removeModalConfirm.addEventListener('click', () => {
  if (pendingRemoveId) {
    document.getElementById(pendingRemoveId)?.remove();
    pendingRemoveId = null;
  }
  removeModal.hidden = true;
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    addressModal.hidden = true;
    removeModal.hidden  = true;
  }
});
