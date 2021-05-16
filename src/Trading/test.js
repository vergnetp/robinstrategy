import {strategy} from './strategy'
import * as indicators from './indicators';

const enter=(serie,index)=>{
    return({result:serie['rsi'].values[index]!==null&&(serie['rsi'].values[index]<30),reason:'rsi: '+serie['rsi'].values[index]+'<30'})
}
const exit=(serie,index)=>{
    return({result:serie['rsi'].values[index]!==null&&(serie['rsi'].values[index]>70),reason:'rsi: '+serie['rsi'].values[index]+'>70'})
}

export const test=async(serie)=>{    
    var rsi=indicators.rsi(serie)
    serie['rsi']={underlying:serie['y'].underlying,values:rsi};
    console.log('pppp',serie)
    var strat=new strategy(serie,'test',100000);
    strat.entry_exit('random',enter,[exit],(serie,index)=>strategy.defaultEntryTrades(serie,index,100000,true,10000))
    console.log('signals',strat.candidates)
    console.log('trades',strat.trades)
    console.log('open trades',strat.openTrades)
    var statements=strat.computeStatements();
    console.log('statement',strat.computeBuyAndHoldStatements(),statements) 
    return statements
}