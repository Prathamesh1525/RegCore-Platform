import axios from 'axios';

export interface LiveFxRates {
  base: string;
  rates: Record<string, number>;
  lastUpdated: string;
}

// Fallback rates if external API rate limit is reached
let cachedRates: LiveFxRates = {
  base: 'USD',
  rates: { USD: 1.0, EUR: 0.92, GBP: 0.78, JPY: 142.5 },
  lastUpdated: new Date().toISOString(),
};

export const fetchLiveFxRates = async (): Promise<LiveFxRates> => {
  try {
    // Open Access ECB Exchange Rate API
    const response = await axios.get('https://open.er-api.com/v6/latest/USD');
    if (response.data && response.data.rates) {
      cachedRates = {
        base: 'USD',
        rates: response.data.rates,
        lastUpdated: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.warn('⚠️ [MarketData] External API unavailable, using cached rates.');
  }
  return cachedRates;
};