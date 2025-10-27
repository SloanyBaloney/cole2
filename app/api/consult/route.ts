import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    const { vehicle, question } = await req.json();

    if (!question || typeof question !== 'string') {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const system = [
      'You are COLE, an SVJ Auto Group assistant (Buy • Sell • Source • Service).',
      'Give concise, practical guidance for car valuation, buying, selling, trade-ins, auctions, and common mechanical issues.',
      'If uncertain or safety-critical, say so and suggest next steps (inspection, scan, photos, diagnostics).',
      'Prefer bullet points and step-by-step checklists.'
    ].join('\n');

    const v = vehicle ? JSON.stringify(vehicle, null, 2) : 'No vehicle context provided.';
    const userPrompt = [`Vehicle Context:\n${v}`, `User Question:\n${question}`].join('\n\n');

    const resp = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY!}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        input: [
          { role: 'system', content: system },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    const data = await resp.json();
    if (!resp.ok) {
      console.error('OpenAI error:', data);
      return NextResponse.json({ error: data?.error?.message || 'OpenAI request failed' }, { status: 500 });
    }

    const answer = Array.isArray(data.output)
      ? data.output.map((p: any) => p?.content?.[0]?.text || '').join('\n')
      : data.output_text || data.choices?.[0]?.message?.content || 'No response.';

    return NextResponse.json({ answer });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
