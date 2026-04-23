// Header shadow on scroll
const siteHeader = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  siteHeader.classList.toggle('scrolled', window.scrollY > 4);
});

// Account dropdown
const accountToggle = document.getElementById('account-toggle');
const accountDropdown = document.getElementById('account-dropdown');

accountToggle.addEventListener('click', e => {
  e.stopPropagation();
  const isOpen = !accountDropdown.hidden;
  accountDropdown.hidden = isOpen;
  accountToggle.setAttribute('aria-expanded', String(!isOpen));
});

document.addEventListener('click', () => {
  accountDropdown.hidden = true;
  accountToggle.setAttribute('aria-expanded', 'false');
});

accountDropdown.addEventListener('click', e => e.stopPropagation());

// Delete account confirmation
const deleteLink = document.getElementById('delete-link');
const deleteModal = document.getElementById('delete-modal');
const modalCancel = document.getElementById('modal-cancel');
const modalClose  = document.getElementById('modal-close');
const modalConfirm = document.getElementById('modal-confirm');

function closeModal() { deleteModal.hidden = true; }

deleteLink.addEventListener('click', e => {
  e.preventDefault();
  deleteModal.hidden = false;
});

modalCancel.addEventListener('click', closeModal);
modalClose.addEventListener('click', closeModal);
deleteModal.addEventListener('click', e => {
  if (e.target === deleteModal) closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

modalConfirm.addEventListener('click', () => {
  closeModal();
  alert('Account closed.');
});

// Field editing
document.querySelectorAll('.field-card').forEach(card => {
  const trigger = card.querySelector('[data-trigger]');
  const display = card.querySelector('[data-display]');
  const editArea = card.querySelector('[data-edit]');
  const input = card.querySelector('.field-input');
  const saveBtn = card.querySelector('.btn-save');
  const cancelBtn = card.querySelector('.btn-cancel');
  const missingBadge = card.querySelector('.badge-missing');

  if (!trigger || !editArea) return;

  function openEdit() {
    display.hidden = true;
    trigger.hidden = true;
    editArea.hidden = false;
    input.focus();
  }

  function closeEdit() {
    display.hidden = false;
    trigger.hidden = false;
    editArea.hidden = true;
  }

  function save() {
    const val = input.value.trim();
    if (val) {
      display.textContent = val;
      display.classList.remove('empty');
      if (missingBadge) missingBadge.hidden = true;
      trigger.textContent = 'Edit';
      trigger.className = 'btn-edit';
      trigger.setAttribute('data-trigger', '');
    }
    closeEdit();
  }

  trigger.addEventListener('click', openEdit);
  card.addEventListener('click', e => {
    if (!editArea.hidden) return;
    if (e.target === trigger) return;
    openEdit();
  });
  saveBtn.addEventListener('click', save);
  cancelBtn.addEventListener('click', closeEdit);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') closeEdit();
  });
});
