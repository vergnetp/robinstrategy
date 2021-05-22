import {strategy} from './strategy'
import * as indicators from '../indicators';

const enter=(serie,index)=>{
    if(index<2)return ({result:false,reason:'not enough data'})
    var t=serie['y'].values[index].close
    var t_1=serie['y'].values[index-1].close
    var t_2=serie['y'].values[index-2].close
    if(t<t_1&&t_1<t_2){
    return({result:true,reason:'Close increased over the last 3 bars ('+t_2.toFixed()+','+t_1.toFixed()+','+t.toFixed()+')'})
    }
    else{
        return ({result:false,reason:''})
    }
}
const exit=(serie,index)=>{
    if(index<2)return ({result:false,reason:'not enough data'})
    var t=serie['y'].values[index].close
    var t_1=serie['y'].values[index-1].close
    var t_2=serie['y'].values[index-2].close
    if(t>t_1&&t_1>t_2){
    return({result:true,reason:'Close decreased over the last 3 bars ('+t_2.toFixed()+','+t_1.toFixed()+','+t.toFixed()+')'})
    }
    else{
        return ({result:false,reason:''})
    }
}

export const getStrategy=(serie)=>{  
    var rsi=indicators.rsi2(serie)   
    serie['rsi']={underlying:serie['y'].underlying,values:rsi};  
    var strat=new strategy(serie,'3 downs',100000);
    strat.description="Enter after 3 decreasing closes, exit after 3 increasing ones. Trade 1% of capital"
    strat.entry_exit('3 downs',enter,[exit],(serie,index,oustanding_capital)=>strategy.defaultEntryTrades(serie,index,oustanding_capital,true,null,0.01))
    return strat
}