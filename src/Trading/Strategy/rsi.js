import {strategy} from './strategy'
import * as indicators from '../Indicators';

const enter=(serie,index)=>{  
    var rsi=serie['rsi'].values[index]
    if(rsi&&rsi<30)return({result:true,reason:'rsi<0.3'}) 
    return({result:false,reason:''})

 
}
const exit=(serie,index)=>{
    var rsi=serie['rsi'].values[index]
    if(rsi&&rsi>70)return({result:true,reason:'rsi<0.7'}) 
    return({result:false,reason:''})
}

export const getStrategy=(serie)=>{  
    var rsi=indicators.rsi2(serie)   
    serie['rsi']={underlying:serie['y'].underlying,values:rsi};  
    var strat=new strategy(serie,'rsi',100000);
    strat.description="Enter if rsi<0.3 and exit if rsi>0.7. Trade 1% of capital"
    strat.entry_exit('rsi',enter,[exit],(serie,index,oustanding_capital)=>strategy.defaultEntryTrades(serie,index,oustanding_capital,true,null,0.01))
    return strat
}