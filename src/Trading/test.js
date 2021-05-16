import {strategy} from './strategy'
import * as indicators from './indicators';

/* const enter=(serie,index)=>{
    return({result:(index>0)&&serie['rsi'].values[index]!==null&&(serie['rsi'].values[index]<30&&(serie['rsi'].values[index-1]>30)),reason:'rsi: '+serie['rsi'].values[index]+'<30 at index '+index})
}
const exit=(serie,index)=>{
    return({result:(index>0)&&serie['rsi'].values[index]!==null&&(serie['rsi'].values[index]>70&&(serie['rsi'].values[index-1]<70)),reason:'rsi: '+serie['rsi'].values[index]+'>70 at index '+index})
} */

const enter=(serie,index)=>{
    return({result:(index>0)&&(serie['y'].values[index].close<0.858&&(serie['y'].values[index-1].close>0.858)),reason:'close: '+serie['y'].values[index].close+'<0.858 at index '+index})
}
const exit=(serie,index)=>{
    return({result:(index>0)&&(serie['y'].values[index].close>0.86&&(serie['y'].values[index-1].close<0.86)),reason:'close: '+serie['y'].values[index].close+'>0.86 at index '+index})
}

export const test=async(serie)=>{    
    var orsi=indicators.rsi(serie)
    var rsi=indicators.rsi2(serie)
    console.log(orsi,rsi)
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