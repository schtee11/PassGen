(() => {
  'use strict';

  const CHARSETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
  };

  const els = {
    password: document.getElementById('password'),
    copyBtn: document.getElementById('copy-btn'),
    generateBtn: document.getElementById('generate-btn'),
    lengthSlider: document.getElementById('length-slider'),
    lengthValue: document.getElementById('length-value'),
    strengthFill: document.getElementById('strength-fill'),
    strengthLabel: document.getElementById('strength-label'),
    uppercase: document.getElementById('uppercase'),
    lowercase: document.getElementById('lowercase'),
    numbers: document.getElementById('numbers'),
    symbols: document.getElementById('symbols'),
    toast: document.getElementById('toast')
  };

  function getSecureRandom(max) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] % max;
  }

  function getActiveCharsets() {
    const pool = [];
    if (els.uppercase.checked) pool.push(CHARSETS.uppercase);
    if (els.lowercase.checked) pool.push(CHARSETS.lowercase);
    if (els.numbers.checked) pool.push(CHARSETS.numbers);
    if (els.symbols.checked) pool.push(CHARSETS.symbols);
    return pool;
  }

  function generatePassword() {
    const pools = getActiveCharsets();
    if (pools.length === 0) {
      showToast('Select at least one character type');
      return;
    }

    const length = parseInt(els.lengthSlider.value, 10);
    const allChars = pools.join('');
    const chars = [];

    // Ensure at least one character from each selected pool
    for (const pool of pools) {
      chars.push(pool[getSecureRandom(pool.length)]);
    }

    // Fill the rest randomly from the combined pool
    for (let i = chars.length; i < length; i++) {
      chars.push(allChars[getSecureRandom(allChars.length)]);
    }

    // Shuffle using Fisher-Yates with crypto random
    for (let i = chars.length - 1; i > 0; i--) {
      const j = getSecureRandom(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    const password = chars.join('');
    els.password.textContent = password;
    updateStrength(password, allChars.length);
  }

  function updateStrength(password, poolSize) {
    const entropy = password.length * Math.log2(poolSize);
    let percent, color, label;

    if (entropy < 40) {
      percent = 20; color = 'var(--strength-weak)'; label = 'Weak';
    } else if (entropy < 60) {
      percent = 40; color = 'var(--strength-fair)'; label = 'Fair';
    } else if (entropy < 80) {
      percent = 60; color = 'var(--strength-good)'; label = 'Good';
    } else if (entropy < 100) {
      percent = 80; color = 'var(--strength-strong)'; label = 'Strong';
    } else {
      percent = 100; color = 'var(--strength-max)'; label = 'Excellent';
    }

    els.strengthFill.style.width = percent + '%';
    els.strengthFill.style.backgroundColor = color;
    els.strengthLabel.textContent = `${label} (${Math.floor(entropy)} bits of entropy)`;
    els.strengthLabel.style.color = color;
  }

  async function copyToClipboard() {
    const text = els.password.textContent;
    if (!text || text === '—') return;

    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard');
    } catch {
      // Fallback for non-HTTPS contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('Copied to clipboard');
    }
  }

  let toastTimeout;
  function showToast(message) {
    clearTimeout(toastTimeout);
    els.toast.textContent = message;
    els.toast.classList.add('show');
    toastTimeout = setTimeout(() => els.toast.classList.remove('show'), 2000);
  }

  // Ensure at least one toggle stays checked
  function guardToggles(event) {
    const pools = getActiveCharsets();
    if (pools.length === 0) {
      event.target.checked = true;
      showToast('At least one character type required');
      return;
    }
    generatePassword();
  }

  // Event listeners
  els.generateBtn.addEventListener('click', generatePassword);
  els.copyBtn.addEventListener('click', copyToClipboard);

  els.lengthSlider.addEventListener('input', () => {
    els.lengthValue.textContent = els.lengthSlider.value;
    generatePassword();
  });

  els.uppercase.addEventListener('change', guardToggles);
  els.lowercase.addEventListener('change', guardToggles);
  els.numbers.addEventListener('change', guardToggles);
  els.symbols.addEventListener('change', guardToggles);

  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  // Generate on load
  generatePassword();
})();
