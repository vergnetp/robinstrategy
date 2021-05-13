import {getHistoSerie} from './series'
import {strategy} from './strategy'

const enter=(serie,index)=>{
    return(Math.random()>0.5)
}
const exit=(serie,index)=>{
    return(Math.random()>0.5)
}

export const test=async()=>{
    var {serie}=await getHistoSerie()
    serie={'y':{underlying:'EUR/GBP',values:serie.slice(0,100)}}
    var strat=new strategy(serie,'test');
    strat.entry_exit('random',enter,[exit])
    console.log('signals',strat.candidates)
    console.log('trades',strat.trades)
    console.log('open trades',strat.openTrades)
    console.log('statement',strat.computeBuyAndHoldStatements(),strat.computeStatements())
    return strat.computeStatements()
}