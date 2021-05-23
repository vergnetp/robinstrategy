import * as ups from './ups'
import * as downs from './downs'
import * as rsi from './rsi'
export const strategies={
    '3 ups':ups.getStrategy,
    '3 downs':downs.getStrategy,
    'rsi':rsi.getStrategy,
}
