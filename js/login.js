const stepEmail   = document.getElementById('step-email');
const stepPin     = document.getElementById('step-pin');
const stepSuccess = document.getElementById('step-success');
const emailInput  = document.getElementById('email-input');
const sendPinBtn  = document.getElementById('send-pin-btn');
const verifyBtn   = document.getElementById('verify-pin-btn');
const resendBtn   = document.getElementById('resend-btn');
const changeEmail = document.getElementById('change-email-btn');
const pinDisplay  = document.getElementById('pin-email-display');
const pinDigits   = [...document.querySelectorAll('.pin-digit')];

function showStep(step) {
  stepEmail.hidden   = step !== 'email';
  stepPin.hidden     = step !== 'pin';
  stepSuccess.hidden = step !== 'success';
}

// Send PIN
sendPinBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  if (!email || !email.includes('@')) {
    emailInput.focus();
    emailInput.style.borderColor = '#c0392b';
    return;
  }
  emailInput.style.borderColor = '';
  pinDisplay.textContent = email;
  showStep('pin');
  pinDigits[0].focus();
});

emailInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') sendPinBtn.click();
});

// PIN digit navigation
pinDigits.forEach((input, i) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(-1);
    if (input.value && i < pinDigits.length - 1) pinDigits[i + 1].focus();
    if (pinDigits.every(d => d.value)) verifyBtn.click();
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Backspace' && !input.value && i > 0) {
      pinDigits[i - 1].value = '';
      pinDigits[i - 1].focus();
    }
    if (e.key === 'ArrowLeft' && i > 0) pinDigits[i - 1].focus();
    if (e.key === 'ArrowRight' && i < pinDigits.length - 1) pinDigits[i + 1].focus();
  });

  input.addEventListener('paste', e => {
    e.preventDefault();
    const digits = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    digits.split('').forEach((d, j) => { if (pinDigits[j]) pinDigits[j].value = d; });
    const next = Math.min(digits.length, pinDigits.length - 1);
    pinDigits[next].focus();
    if (digits.length === 6) verifyBtn.click();
  });
});

// Verify PIN (any 6 digits work in the mockup)
verifyBtn.addEventListener('click', () => {
  const pin = pinDigits.map(d => d.value).join('');
  if (pin.length < 6) {
    pinDigits[pin.length].focus();
    return;
  }
  showStep('success');
  setTimeout(() => { window.location.href = 'account.html'; }, 1800);
});

// Resend
resendBtn.addEventListener('click', () => {
  pinDigits.forEach(d => d.value = '');
  pinDigits[0].focus();
  resendBtn.textContent = 'Sent!';
  setTimeout(() => resendBtn.textContent = 'Resend PIN', 3000);
});

// Change email
changeEmail.addEventListener('click', () => {
  pinDigits.forEach(d => d.value = '');
  showStep('email');
  emailInput.focus();
});
