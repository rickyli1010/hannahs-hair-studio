// Opening hours, worked out in Richmond time.
// A "moment" is { day, minutes }: day 0 is Sunday, minutes count from midnight.

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Monday first, the way a salon's week reads.
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

export const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function rowFor(hours, day) {
  const row = hours.week.find((entry) => entry.days.includes(day));
  if (!row) throw new Error(`hours.json has no row for day ${day}.`);
  return row;
}

// "9 am", "12:30 pm".
export function clockLabel(minutes) {
  const hours = Math.floor(minutes / 60) % 24;
  const rest = minutes % 60;
  const suffix = hours < 12 ? 'am' : 'pm';
  const shown = hours % 12 === 0 ? 12 : hours % 12;
  return rest ? `${shown}:${String(rest).padStart(2, '0')} ${suffix}` : `${shown} ${suffix}`;
}

// "10 am to 7 pm", or "Closed".
export function hoursLabel(row) {
  if (!row.open) return 'Closed';
  return `${clockLabel(toMinutes(row.open))} to ${clockLabel(toMinutes(row.close))}`;
}

export function isOpen(hours, now) {
  const row = rowFor(hours, now.day);
  return Boolean(row.open) && now.minutes >= toMinutes(row.open) && now.minutes < toMinutes(row.close);
}

// The current moment on the salon's own clock, whatever the visitor's time zone.
export function momentIn(timeZone, date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  );
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return { day, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

// "Today", "Tomorrow", then the weekday name, which is clear within a week.
export function dayLabel(ahead, day) {
  if (ahead === 0) return 'Today';
  if (ahead === 1) return 'Tomorrow';
  return DAY_NAMES[day];
}

// "Open today until 7 pm", or when the salon opens next.
export function statusLabel(hours, now) {
  if (isOpen(hours, now)) {
    const close = toMinutes(rowFor(hours, now.day).close);
    return { open: true, text: `Open today until ${clockLabel(close)}` };
  }
  for (let ahead = 0; ahead < 8; ahead += 1) {
    const day = (now.day + ahead) % 7;
    const row = rowFor(hours, day);
    if (!row.open) continue;
    const opens = toMinutes(row.open);
    if (ahead === 0 && now.minutes >= opens) continue;
    const when = ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : DAY_NAMES[day];
    return { open: false, text: `Closed now, opens ${when} at ${clockLabel(opens)}` };
  }
  return { open: false, text: 'Closed now' };
}

// Start times for an appointment of `length` minutes on `day`, every `step` minutes,
// that end by closing and start no earlier than `after`.
export function slotsFor(hours, day, length, step, after = 0) {
  const row = rowFor(hours, day);
  if (!row.open) return [];
  const slots = [];
  for (let start = toMinutes(row.open); start + length <= toMinutes(row.close); start += step) {
    if (start >= after) slots.push({ start, label: clockLabel(start) });
  }
  return slots;
}

// The next `count` days with a free start time, beginning today on the salon's clock.
export function bookingDays(hours, now, { length, step, lead, count = 6 }) {
  const days = [];
  for (let ahead = 0; ahead < 14 && days.length < count; ahead += 1) {
    const day = (now.day + ahead) % 7;
    const after = ahead === 0 ? now.minutes + lead : 0;
    const slots = slotsFor(hours, day, length, step, after);
    if (slots.length) days.push({ day, ahead, label: dayLabel(ahead, day), slots });
  }
  return days;
}
