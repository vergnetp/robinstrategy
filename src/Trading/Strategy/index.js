import * as ups from './ups'
import * as downs from './downs'

export const strategies={
    '3 ups':ups.getStrategy,
    '3 downs':downs.getStrategy
}
