import assert from 'node:assert/strict';
import { test } from 'node:test';

import hours from '../src/data/hours.json' with { type: 'json' };
import { bookingDays, clockLabel, hoursLabel, isOpen, momentIn, rowFor, slotsFor, statusLabel } from '../src/lib/hours.js';

const at = (day, time) => {
  const [h, m] = time.split(':').map(Number);
  return { day, minutes: h * 60 + m };
};

test('every day of the week appears once', () => {
  assert.deepEqual(hours.week.flatMap((row) => row.days).sort(), [0, 1, 2, 3, 4, 5, 6]);
});

test('labels times and hours', () => {
  assert.equal(clockLabel(12 * 60 + 30), '12:30 pm');
  assert.equal(hoursLabel(rowFor(hours, 2)), '10 am to 7 pm');
  assert.equal(hoursLabel(rowFor(hours, 6)), '9 am to 4 pm');
  assert.equal(hoursLabel(rowFor(hours, 1)), 'Closed');
});

test('knows when the salon is open', () => {
  assert.equal(isOpen(hours, at(2, '09:59')), false);
  assert.equal(isOpen(hours, at(2, '10:00')), true);
  assert.equal(isOpen(hours, at(6, '16:00')), false);
  assert.equal(isOpen(hours, at(1, '12:00')), false);
});

test('says whether the salon is open and when it opens next', () => {
  assert.deepEqual(statusLabel(hours, at(3, '13:00')), { open: true, text: 'Open today until 7 pm' });
  assert.equal(statusLabel(hours, at(3, '08:00')).text, 'Closed now, opens today at 10 am');
  assert.equal(statusLabel(hours, at(4, '20:00')).text, 'Closed now, opens tomorrow at 9 am');
  assert.equal(statusLabel(hours, at(6, '17:00')).text, 'Closed now, opens Tuesday at 10 am');
});

test('offers start times that end by closing', () => {
  const saturday = slotsFor(hours, 6, 60, 30).map((s) => s.label);
  assert.equal(saturday[0], '9 am');
  assert.equal(saturday.at(-1), '3 pm');
  assert.deepEqual(slotsFor(hours, 1, 30, 30), []);
  assert.equal(slotsFor(hours, 6, 180, 30).at(-1).label, '1 pm');
});

test('books from an hour ahead and skips closed days', () => {
  // Saturday 1:20 pm: a one-hour visit can start from 2:30 and must end by the 4 pm close.
  const days = bookingDays(hours, at(6, '13:20'), { length: 60, step: 30, lead: 60, count: 3 });
  assert.deepEqual(days.map((d) => d.label), ['Today', 'Tuesday', 'Wednesday']);
  assert.deepEqual(days[0].slots.map((s) => s.label), ['2:30 pm', '3 pm']);
  assert.equal(days[1].slots[0].label, '10 am');
  // Saturday 2:20 pm: nothing fits today, so the list starts on Tuesday.
  const late = bookingDays(hours, at(6, '14:20'), { length: 60, step: 30, lead: 60, count: 1 });
  assert.deepEqual(late.map((d) => d.label), ['Tuesday']);
});

test('reads the clock in Richmond time', () => {
  // 2026-12-02 is a Wednesday; 18:30 UTC is 1:30 pm in Richmond (EST, UTC-5).
  assert.deepEqual(momentIn('America/New_York', new Date('2026-12-02T18:30:00Z')), at(3, '13:30'));
  // 03:00 UTC on Thursday is still Wednesday evening in Richmond.
  assert.deepEqual(momentIn('America/New_York', new Date('2026-12-03T03:00:00Z')), at(3, '22:00'));
});
