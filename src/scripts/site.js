import business from '../data/business.json';
import hours from '../data/hours.json';
import { bookingDays, momentIn, statusLabel } from '../lib/hours.js';

const now = momentIn(business.timeZone);

// Open or closed, on Richmond time, wherever the visitor is.
const status = statusLabel(hours, now);
document.querySelectorAll('[data-status]').forEach((tag) => {
  tag.textContent = status.text;
  tag.classList.toggle('status--open', status.open);
  tag.hidden = false;
});

// Today's row in the hours lists.
document.querySelectorAll(`[data-weekday~="${now.day}"]`).forEach((row) => {
  row.setAttribute('aria-current', 'date');
});

// The booking picker: days and times follow the chosen service's length.
document.querySelectorAll('form[data-book]').forEach((form) => {
  const service = form.querySelector('[data-service]');
  const stylist = form.querySelector('[data-stylist]');
  const day = form.querySelector('[data-day]');
  const time = form.querySelector('[data-time]');
  const price = form.querySelector('[data-price]');
  const button = form.querySelector('button[type="submit"]');
  const help = form.querySelector('.form__help');
  const levels = JSON.parse(form.dataset.levels);
  let days = [];

  const chosen = () => service.selectedOptions[0];

  function fillDays() {
    const option = chosen();
    if (!option?.value) {
      day.replaceChildren(new Option('Choose a service first', ''));
      fillTimes();
      return;
    }
    days = bookingDays(hours, now, {
      length: Number(option.dataset.minutes),
      step: business.slotMinutes,
      lead: business.leadMinutes,
      count: 6
    });
    const keep = day.value;
    day.replaceChildren(new Option('Choose a day', ''), ...days.map((d) => new Option(d.label, String(d.ahead))));
    if (days.some((d) => String(d.ahead) === keep)) day.value = keep;
    fillTimes();
  }

  function fillTimes() {
    const picked = days.find((d) => String(d.ahead) === day.value);
    if (!picked) {
      time.replaceChildren(new Option('Choose a day first', ''));
      return;
    }
    const keep = time.value;
    time.replaceChildren(new Option('Choose a time', ''), ...picked.slots.map((s) => new Option(s.label, String(s.start))));
    if (picked.slots.some((s) => String(s.start) === keep)) time.value = keep;
  }

  function showPrice() {
    const option = chosen();
    if (!option?.value) {
      price.textContent = '';
      return;
    }
    const add = levels[stylist.selectedOptions[0].dataset.level] ?? 0;
    const who = stylist.value ? ` with ${stylist.selectedOptions[0].textContent.split(',')[0]}` : '';
    price.textContent = `From $${Number(option.dataset.from) + add}${who}`;
  }

  service.addEventListener('change', () => { fillDays(); showPrice(); });
  stylist.addEventListener('change', showPrice);
  day.addEventListener('change', fillTimes);

  // "Book with Rosa" and "Book" on a price line pick that stylist or service.
  document.querySelectorAll('[data-book-stylist], [data-book-service]').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.bookStylist !== undefined) stylist.value = link.dataset.bookStylist;
      if (link.dataset.bookService) {
        service.value = link.dataset.bookService;
        fillDays();
      }
      showPrice();
    });
  });

  button.disabled = false;
  help.textContent = '';
  const fields = [...form.querySelectorAll('input, select, textarea')];
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const bad = fields.filter((field) => !field.checkValidity());
    fields.forEach((field) => field.setAttribute('aria-invalid', String(bad.includes(field))));
    if (bad.length) {
      const label = form.querySelector(`label[for="${bad[0].id}"]`).firstChild.textContent.trim().toLowerCase();
      help.textContent = bad[0].tagName === 'SELECT'
        ? `Choose a ${label} first.`
        : `Fill in ${label.startsWith('your') ? label : `your ${label}`} first.`;
      bad[0].focus();
      return;
    }
    if (!form.dataset.endpoint) {
      const dayText = day.selectedOptions[0].textContent;
      const when = `${/^(Today|Tomorrow)$/.test(dayText) ? dayText.toLowerCase() : dayText} at ${time.selectedOptions[0].textContent}`;
      help.textContent = `Nothing was sent: this is a sample site and the form is not connected. A real salon would now text you to confirm ${when}.`;
    }
  });
});
