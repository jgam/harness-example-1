import { describe, expect, it } from 'vitest';
import { equityData } from '../data/equityData';
import { calculateEquity, currency, displayDate, number, scheduleWithStatus } from './equity';

describe('equity calculations', () => {
  it('reconciles the baseline award totals and values', () => {
    const result = calculateEquity(equityData);
    expect(result.vested).toBe(50000); expect(result.unvested).toBe(50000); expect(result.available).toBe(50000);
    expect(result.vested + result.unvested).toBe(equityData.award.total); expect(result.vestedValue).toBe(2125000); expect(result.unvestedValue).toBe(2125000); expect(result.progress).toBe(50);
  });
  it('marks past vesting events vested and future events upcoming', () => {
    expect(scheduleWithStatus(equityData.schedule, '2026-08-20').map(({ status }) => status)).toEqual(['Vested', 'Vested', 'Upcoming', 'Upcoming']);
  });
  it('updates all market values when the illustrative price changes', () => {
    const result = calculateEquity(equityData, 50);
    expect(result.vestedValue).toBe(2500000); expect(result.unvestedValue).toBe(2500000);
  });
  it('exposes correct next and final vesting events', () => {
    const result = calculateEquity(equityData);
    expect(result.next.date).toBe('2027-02-20'); expect(result.next.quantity).toBe(25000); expect(result.final.date).toBe('2028-02-20');
  });
  it('formats user-facing values consistently', () => {
    expect(number(100000)).toBe('100,000'); expect(currency(2125000)).toBe('$2,125,000'); expect(displayDate('2027-02-20')).toBe('Feb 20, 2027');
  });
});
