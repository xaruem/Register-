// ===== LANGUAGE SYSTEM =====
let currentLang = 'ru';

function setLang(lang) {
  currentLang = lang;

  document.querySelectorAll('[data-' + lang + ']').forEach(el => {
    const val = el.getAttribute('data-' + lang);
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.placeholder = val;
    } else {
      el.innerHTML = val;
    }
  });

  // Активная кнопка языка — в HTML кнопки внутри div.nav-lang
  document.querySelectorAll('.nav-lang button').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('onclick').includes("'" + lang + "'"));
  });
}

// ===== PHONE INPUT =====
function initPhoneInput() {
  const phoneInput = document.getElementById('f-phone');
  if (!phoneInput) return;

  const PREFIX = '+998';

  if (!phoneInput.value.startsWith(PREFIX)) {
    phoneInput.value = PREFIX;
  }

  phoneInput.addEventListener('input', function () {
    let digits = this.value.replace(/\D/g, '');
    if (digits.startsWith('998')) digits = digits.slice(3);
    digits = digits.substring(0, 9);
    this.value = PREFIX + digits;
  });

  phoneInput.addEventListener('keydown', function (e) {
    if (
      (e.key === 'Backspace' || e.key === 'Delete') &&
      this.selectionStart <= PREFIX.length &&
      this.selectionEnd <= PREFIX.length
    ) {
      e.preventDefault();
    }
  });

  phoneInput.addEventListener('click', function () {
    if (this.selectionStart < PREFIX.length) {
      this.setSelectionRange(this.value.length, this.value.length);
    }
  });

  phoneInput.addEventListener('focus', function () {
    if (!this.value.startsWith(PREFIX)) this.value = PREFIX;
    setTimeout(() => {
      this.setSelectionRange(this.value.length, this.value.length);
    }, 0);
  });
}

// ===== FAQ =====
// В HTML: button.faq-question с onclick="toggleFaq(this)"
// class "open" вешается на button и на соседний div.faq-answer
function toggleFaq(btn) {
  const item   = btn.closest('.faq-item');
  const answer = item.querySelector('.faq-answer');
  const isOpen = btn.classList.contains('open');

  // Закрываем все
  document.querySelectorAll('.faq-item').forEach(i => {
    i.querySelector('.faq-question').classList.remove('open');
    i.querySelector('.faq-answer').classList.remove('open');
  });

  // Открываем текущий, если он не был открыт
  if (!isOpen) {
    btn.classList.add('open');
    answer.classList.add('open');
  }
}

// ===== FORM SUBMISSION via Telegram Bot =====
// В HTML кнопка вызывает sendToTelegram()
async function sendToTelegram() {
  const nameEl  = document.getElementById('f-name');
  const phoneEl = document.getElementById('f-phone');
  const msgEl   = document.getElementById('f-message');

  const name    = nameEl.value.trim();
  const phone   = phoneEl.value.trim();
  const message = msgEl.value.trim();

  if (!name) {
    alert(currentLang === 'uz' ? 'Исмингизни киритинг' : 'Введите ваше имя');
    return;
  }

  const PREFIX = '+998';
  if (!phone || phone === PREFIX || phone.length < PREFIX.length + 9) {
    alert(currentLang === 'uz' ? 'Телефон рақамини тўлиқ киритинг' : 'Введите полный номер телефона');
    return;
  }

  const text = `🔔 Новая заявка с сайта Business Law Consulting\n\n👤 Имя: ${name}\n📞 Телефон: ${phone}\n💬 Сообщение: ${message || '—'}`;

  const TOKEN   = '8830532011:AAGJ6A7LZmmWT1c2Qi2YxZRJHpOd62FNN1w';
  const CHAT_ID = '-5102240344';

  // Блокируем кнопку
  const btn = document.querySelector('.form-submit');
  if (btn) btn.disabled = true;

  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text, parse_mode: 'HTML' })
    });

    const data = await res.json();

    if (data.ok) {
      nameEl.value  = '';
      phoneEl.value = PREFIX;
      msgEl.value   = '';

      // Скрываем форму, показываем сообщение об успехе
      const form    = document.getElementById('contact-form');
      const success = document.getElementById('form-success');
      if (form)    form.style.display    = 'none';
      if (success) success.style.display = 'block';
    } else {
      alert('Ошибка отправки. Позвоните нам: +998 90 888-44-66');
    }
  } catch (e) {
    alert('Ошибка соединения. Позвоните нам: +998 90 888-44-66');
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ===== SMOOTH SCROLLING =====
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  initPhoneInput();
});