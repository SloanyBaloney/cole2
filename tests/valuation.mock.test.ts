import { describe, it, expect } from 'vitest';
// We re-import the mockValuation logic by simulating inputs and comparing outputs
// Since route is server-only, we test the arithmetic invariants here.

type Vehicle = { year?: number; mileage?: number; zip?: string; condition?: 'poor' | 'fair' | 'good' | 'very_good' | 'excellent'; vin: string; };

function mockValuation(v: Vehicle) {
  const nowYear = new Date().getFullYear();
  const base = 25000 - Math.max(0, (nowYear - (v.year ?? 2016))) * 1200;
  const mileageAdj = v.mileage ? -Math.min(15000, Math.floor(v.mileage / 5000) * 250) : 0;
  const conditionMap = { poor: -3000, fair: -1500, good: 0, very_good: 800, excellent: 1500 } as const;
  const conditionAdj = conditionMap[(v.condition ?? 'good')];
  const regionalAdj = v.zip ? 150 : 0;
  const retail = Math.max(2000, Math.round(base + mileageAdj + conditionAdj + regionalAdj));
  const privateParty = Math.round(retail * 0.92);
  const tradeIn = Math.round(retail * 0.8);
  return { retail, privateParty, tradeIn };
}

describe('mockValuation', () => {
  it('returns numbers within expected relationships', () => {
    const { retail, privateParty, tradeIn } = mockValuation({ vin: 'TESTVIN1234567890', year: 2018, mileage: 60000, zip: '06103', condition: 'good' });
    expect(retail).toBeGreaterThanOrEqual(2000);
    expect(privateParty).toBe(Math.round(retail * 0.92));
    expect(tradeIn).toBe(Math.round(retail * 0.8));
  });

  it('penalizes worse condition and high mileage', () => {
    const a = mockValuation({ vin: 'VINAAA', year: 2018, mileage: 20000, zip: '06103', condition: 'excellent' });
    const b = mockValuation({ vin: 'VINBBB', year: 2018, mileage: 120000, zip: '06103', condition: 'poor' });
    expect(a.retail).toBeGreaterThan(b.retail);
  });

  it('applies regional ZIP adjustment consistently (+150 when zip provided)', () => {
    const withZip = mockValuation({ vin: 'ZIPYES', year: 2016, mileage: 50000, zip: '06103', condition: 'good' });
    const noZip = mockValuation({ vin: 'ZIPNO ', year: 2016, mileage: 50000, condition: 'good' });
    // retail should be higher by ~150 (rounded at the end) — allow rounding tolerance of 1
    expect(Math.abs(withZip.retail - noZip.retail - 150)).toBeLessThanOrEqual(1);
  });

  it('never drops retail below the 2000 floor', () => {
    const veryOld = mockValuation({ vin: 'OLD', year: 1995, mileage: 300000, condition: 'poor' });
    expect(veryOld.retail).toBeGreaterThanOrEqual(2000);
  });
});
