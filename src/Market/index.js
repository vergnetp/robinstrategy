import * as alpha from './alphavantage';
import * as alpaca from './alpaca';

const provider=alpha

export const getQuotes=provider.getQuotes
export const getStocks=provider.getStocks