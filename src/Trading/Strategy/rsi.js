import {strategy} from './strategy'
import * as indicators from '../Indicators';

const enter=(serie,index)=>{  
    if(index<2)return({result:false,reason:''})
    var t=serie['rsi'].values[index]
    var t_1=serie['rsi'].values[index-1]
    if(t&&t_1&&t_1<30&&t>30)return({result:true,reason:'rsi rised above 30'}) 
    return({result:false,reason:''})
}

const exit=(serie,index)=>{
    if(index<2)return({result:false,reason:''})
    var t=serie['rsi'].values[index]
    var t_1=serie['rsi'].values[index-1]    
    if(t&&t_1&&t_1>70&&t<70)return({result:true,reason:'rsi fell below 70'}) 
    return({result:false,reason:''})
}

export const getStrategy=(serie)=>{  
    var rsi=indicators.rsi2(serie)   
    serie['rsi']={underlying:serie['y'].underlying,values:rsi};  
    var strat=new strategy(serie,'rsi',100000);
    strat.description="Enter if rsi<0.3 and exit if rsi>0.7. Trade 10% of capital"
    strat.entry_exit('rsi',enter,[exit],(serie,order_time,oustanding_capital)=>strategy.defaultEntryTrades(serie,order_time,oustanding_capital,true,null,0.1))
    return strat
}