export const currency = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
export const number = (value) => new Intl.NumberFormat('en-US').format(value);
export const displayDate = (date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

export function scheduleWithStatus(schedule, asOfDate) {
  return schedule.map((event) => ({ ...event, status: event.date <= asOfDate ? 'Vested' : 'Upcoming' }));
}

export function calculateEquity(data, price = data.award.sharePrice) {
  const schedule = scheduleWithStatus(data.schedule, data.award.asOfDate);
  const vested = schedule.filter((event) => event.status === 'Vested').reduce((sum, event) => sum + event.quantity, 0);
  const unvested = data.award.total - vested;
  const available = vested - data.award.sold;
  const next = schedule.find((event) => event.status === 'Upcoming');
  const final = schedule.at(-1);
  return { schedule, vested, unvested, available, next, final, vestedValue: vested * price, unvestedValue: unvested * price, progress: (vested / data.award.total) * 100 };
}
