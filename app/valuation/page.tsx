'use client';
import { useEffect, useState } from 'react';
import type { ValuationResult } from '@/lib/types';
import { useSearchParams } from 'next/navigation';

export default function ValuationPage() {
  const search = useSearchParams();
  const [vin, setVin] = useState('');
  const [mileage, setMileage] = useState<string>('');
  const [zip, setZip] = useState('');
  const [condition, setCondition] = useState('good');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const qVin = search.get('vin') || '';
    const qMileage = search.get('mileage') || '';
    const qZip = search.get('zip') || '';
    const qCond = search.get('condition') || '';
    if (qVin) setVin(qVin);
    if (qMileage) setMileage(qMileage);
    if (qZip) setZip(qZip);
    if (qCond) setCondition(qCond);
  }, [search]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/valuation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vin: vin.trim(), mileage: mileage ? Number(mileage) : undefined, zip: zip.trim() || undefined, condition }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Request failed');
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='mx-auto max-w-2xl p-6 space-y-6'>
      <h1 className='text-2xl font-bold'>Vehicle Valuation</h1>
      <form onSubmit={handleSubmit} className='grid gap-4 rounded-2xl border p-4 shadow-sm'>
        <input className='w-full rounded-xl border p-2' placeholder='VIN' value={vin} onChange={(e) => setVin(e.target.value)} required />
        <div className='grid grid-cols-2 gap-3'>
          <input className='rounded-xl border p-2' placeholder='Mileage (optional)' inputMode='numeric' value={mileage} onChange={(e) => setMileage(e.target.value)} />
          <input className='rounded-xl border p-2' placeholder='ZIP (optional)' value={zip} onChange={(e) => setZip(e.target.value)} />
        </div>
        <div>
          <label className='block text-sm mb-1'>Condition</label>
          <select className='w-full rounded-xl border p-2' value={condition} onChange={(e) => setCondition(e.target.value)}>
            <option value='poor'>Poor</option>
            <option value='fair'>Fair</option>
            <option value='good'>Good</option>
            <option value='very_good'>Very Good</option>
            <option value='excellent'>Excellent</option>
          </select>
        </div>
        <button type='submit' disabled={loading} className='rounded-xl bg-black px-4 py-2 text-white disabled:opacity-60'>
          {loading ? 'Valuing...' : 'Get Valuation'}
        </button>
      </form>
      {error && <div className='rounded-xl border border-red-300 bg-red-50 p-3 text-sm'>{error}</div>}
      {result && (
        <div className='rounded-2xl border p-4 shadow-sm'>
          <div className='mb-2 text-sm text-gray-500'>As of {new Date(result.asOf).toLocaleString()}</div>
          <div className='grid grid-cols-2 gap-4'>
            <Metric label='Retail' value={formatUSD(result.retail)} />
            <Metric label='Private Party' value={result.privateParty ? formatUSD(result.privateParty) : '—'} />
            <Metric label='Trade-In' value={result.tradeIn ? formatUSD(result.tradeIn) : '—'} />
            <Metric label='Range' value={`${formatUSD(result.low ?? result.retail)} – ${formatUSD(result.high ?? result.retail)}`} />
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className='rounded-xl bg-gray-50 p-3'>
      <div className='text-xs text-gray-500'>{label}</div>
      <div className='text-lg font-semibold'>{value}</div>
    </div>
  );
}

function formatUSD(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}
