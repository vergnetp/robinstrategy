import {getHistoSerie} from './series'
import {strategy} from './strategy'

const enter=(serie,index)=>{
    return(Math.random()>0.5)
}
const exit=(serie,index)=>{
    return(Math.random()>0.5)
}

export const test=async(serie)=>{
    var strat=new strategy(serie,'test',100000);
    strat.entry_exit('random',enter,[exit],(serie,index)=>strategy.defaultEntryTrades(serie,index,100000,true,10000))
    console.log('signals',strat.candidates)
    console.log('trades',strat.trades)
    console.log('open trades',strat.openTrades)
    var statements=strat.computeStatements();
    console.log('statement',strat.computeBuyAndHoldStatements(),statements)
    return statements
}