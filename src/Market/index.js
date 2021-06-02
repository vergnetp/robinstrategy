import * as alpha from './alphavantage';
import * as alpaca from './alpaca';
import * as polygon from './polygon';

const provider=alpaca

export const getQuotes=provider.getQuotes
export const getStocks=provider.getStocks
export const runScript=polygon.runScript