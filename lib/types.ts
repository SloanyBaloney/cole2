export type Vehicle = {
  vin: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  mileage?: number;
  zip?: string;
  condition?: 'poor' | 'fair' | 'good' | 'very_good' | 'excellent';
};

export type ValuationBreakdown = {
  base: number;
  mileageAdj?: number;
  conditionAdj?: number;
  regionalAdj?: number;
  optionsAdj?: number;
  marketDelta?: number;
};

export type ValuationResult = {
  vin: string;
  asOf: string;
  retail: number;
  privateParty?: number;
  tradeIn?: number;
  low?: number;
  high?: number;
  currency: 'USD';
  method: 'mock' | 'provider';
  breakdown?: ValuationBreakdown;
  notes?: string[];
};
