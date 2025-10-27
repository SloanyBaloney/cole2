import { NextRequest, NextResponse } from 'next/server';
import { ValuationResult, Vehicle } from '@/lib/types';

const USE_MOCK = process.env.USE_MOCK_VALUATION === 'true';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { vin, mileage, zip, condition, year, make, model, trim } = body as Vehicle;

    if (!vin) {
      return NextResponse.json({ error: 'VIN is required' }, { status: 400 });
    }

    const vehicle: Vehicle = {
      vin,
      mileage: mileage ? Number(mileage) : undefined,
      zip,
      condition: (condition as Vehicle['condition']) || 'good',
      year, make, model, trim,
    };

    const result = USE_MOCK ? await mockValuation(vehicle) : await providerValuation(vehicle);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}

async function mockValuation(v: Vehicle): Promise<ValuationResult> {
  const nowYear = new Date().getFullYear();
  const base = 25000 - Math.max(0, (nowYear - (v.year ?? 2016))) * 1200;
  const mileageAdj = v.mileage ? -Math.min(15000, Math.floor(v.mileage / 5000) * 250) : 0;
  const conditionMap: Record<NonNullable<Vehicle['condition']>, number> = { poor: -3000, fair: -1500, good: 0, very_good: 800, excellent: 1500 };
  const conditionAdj = conditionMap[(v.condition ?? 'good') as NonNullable<Vehicle['condition']>] ?? 0;
  const regionalAdj = v.zip ? 150 : 0;

  const retail = Math.max(2000, Math.round(base + mileageAdj + conditionAdj + regionalAdj));
  const privateParty = Math.round(retail * 0.92);
  const tradeIn = Math.round(retail * 0.8);

  return {
    vin: v.vin,
    asOf: new Date().toISOString(),
    retail,
    privateParty,
    tradeIn,
    low: Math.round(tradeIn * 0.9),
    high: Math.round(retail * 1.1),
    currency: 'USD',
    method: 'mock',
    breakdown: { base: Math.round(base), mileageAdj, conditionAdj, regionalAdj, optionsAdj: 0, marketDelta: 0 },
    notes: [
      'Mock valuation (set USE_MOCK_VALUATION=false to switch to provider).',
      v.condition ? `Condition: ${v.condition}` : 'Condition: assumed good',
    ],
  };
}

async function providerValuation(_v: Vehicle): Promise<ValuationResult> {
  throw new Error('No valuation provider configured yet.');
}
