# cole2

This project was generated from a bootstrap script. It's a minimal Next.js (App Router) TypeScript app with two features: Valuation and Consult, plus a small test suite.

Quick start

```bash
cd cole2
npm install
npm run dev
```

Add environment variables (for consult/OpenAI usage):

```bash
echo "OPENAI_API_KEY=sk-your-real-key-here" > .env.local
echo "USE_MOCK_VALUATION=true" >> .env.local
echo "VALUATION_PROVIDER=mock" >> .env.local
```

Run tests:

```bash
npm run test
```

Notes
- The `app` routes use Next.js App Router conventions and expect Next 14+.
- A small CLI is included under `src/bin/cole2.ts`; build it with `npm run cli:build` and run with `npm run cli:start`.
