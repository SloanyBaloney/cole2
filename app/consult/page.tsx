'use client';
import { useState } from 'react';

type Vehicle = {
  vin: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  mileage?: number;
  zip?: string;
  condition?: 'poor' | 'fair' | 'good' | 'very_good' | 'excellent';
};

export default function ConsultPage() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [vin, setVin] = useState('');
  const [mileage, setMileage] = useState('');
  const [zip, setZip] = useState('');
  const [condition, setCondition] = useState('good');

  async function askCole(e: React.FormEvent) {
    e.preventDefault();
    setAnswer(null);
    setLoading(true);
    const vehicle: Vehicle | null = vin
      ? { vin, mileage: mileage ? Number(mileage) : undefined, zip: zip || undefined, condition: condition as Vehicle['condition'] }
      : null;

    try {
      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, vehicle }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Request failed');
      setAnswer(data.answer);
    } catch (err: any) {
      setAnswer(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className='mx-auto max-w-2xl p-6 space-y-6'>
      <h1 className='text-2xl font-bold'>Consult COLE</h1>
      <form onSubmit={askCole} className='grid gap-3 rounded-2xl border p-4 shadow-sm'>
        <label className='text-sm font-medium'>Your question</label>
        <textarea className='min-h-[120px] w-full rounded-xl border p-3' placeholder='Ask about valuation strategy, buying/selling, trade-ins, auctions, or common issues...' value={question} onChange={(e) => setQuestion(e.target.value)} required />
        <details className='rounded-xl border p-3'>
          <summary className='cursor-pointer text-sm font-medium'>Optional: Vehicle context (VIN, mileage, zip, condition)</summary>
          <div className='mt-3 grid gap-2'>
            <input className='rounded-xl border p-2' placeholder='VIN' value={vin} onChange={(e) => setVin(e.target.value)} />
            <div className='grid grid-cols-2 gap-2'>
              <input className='rounded-xl border p-2' placeholder='Mileage' value={mileage} onChange={(e) => setMileage(e.target.value)} />
              <input className='rounded-xl border p-2' placeholder='ZIP' value={zip} onChange={(e) => setZip(e.target.value)} />
            </div>
            <select className='rounded-xl border p-2' value={condition} onChange={(e) => setCondition(e.target.value)}>
              <option value='poor'>Poor</option>
              <option value='fair'>Fair</option>
              <option value='good'>Good</option>
              <option value='very_good'>Very Good</option>
              <option value='excellent'>Excellent</option>
            </select>
          </div>
        </details>
        <button type='submit' disabled={loading} className='mt-2 rounded-xl bg-black px-4 py-2 text-white disabled:opacity-60'>
          {loading ? 'Thinking...' : 'Ask COLE'}
        </button>
      </form>
      {answer && (
        <div className='rounded-2xl border bg-gray-50 p-4 whitespace-pre-wrap'>
          {answer}
        </div>
      )}
    </div>
  );
}
