import * as utils from '../../Utils'
import {xirr} from 'node-irr';

export function computeBuyAndHoldStatements(start_price,end_price,start_date,end_date,initial_capital,risk_free_rate){
    var roi=end_price/start_price-1;
    var profit=roi*initial_capital;
    var cashflows=[];
    cashflows.push({date:utils.formatUnix(start_date),amount:-initial_capital});
    cashflows.push({date:utils.formatUnix(end_date),amount:initial_capital/start_price*end_price});
    var irr=xirr(cashflows);
    return {id:'Buy and hold',trades:[],profit:profit,roi:roi,irr:irr}
}

function computeTradeStatements(trades,trade_id,initial_capital,risk_free_rate){ 
    var matching_trades=trades.filter(t=>t.trade_id===trade_id).sort((a,b)=>a.date-b.date);//should be sorted already..
    var first=matching_trades[0];
    var last=matching_trades[matching_trades.length-1];
    var cf1=0;var cf2=0;
    var cashflows=[];
    matching_trades.forEach(t=>{
        if(t.date===first.date)cf1+=t.cashflow
        if(t.date===last.date)cf2+=t.cashflow
        cashflows.push({date:utils.formatUnix(t.date),amount:t.cashflow});
    });
    var profit=cf2+cf1;
    var roi=-cf2/cf1-1;
    var irr=xirr(cashflows);
    var bh_roi=(last.price*last.qty+first.price*first.qty)/(first.price*first.qty)
    return {id:trade_id,start_date:first.date,end_date:last.date,trades:matching_trades,profit:profit,roi:roi,irr:irr,bh_roi:bh_roi,
        annualized_roi:utils.get_annualized_excess_return(profit/initial_capital,first.date,last.date,risk_free_rate)}        
}

export function computeStatements(trades,start_date,end_date,start_price,end_price,initial_capital,currency,risk_free_rate){   
    var trade_ids=[]    
    trades.forEach(t=>{if(!trade_ids.includes(t.trade_id))trade_ids.push(t.trade_id)})
    var statements=trade_ids.map(trade_id=>{
        var tradeStatement=computeTradeStatements(trades,trade_id,initial_capital,risk_free_rate)            
        return tradeStatement;
    });
    var profit=0;var losses=0;var gains=0;
    var nbWins=0;var nbLosses=0;
    var maxGain=0;var maxLoss=0;  
    var cashflows=[];      
    statements.forEach(s=>{
        if(s.profit>=0){gains+=s.profit;nbWins++;maxGain=(s.profit>maxGain?s.profit:maxGain);}else{losses+=s.profit;nbLosses++;maxLoss=(s.profit<maxLoss?s.profit:maxLoss);}
        profit+=s.profit;
        s.trades.forEach(t=>
        cashflows.push({date:utils.formatUnix(t.date),amount:t.cashflow})
        )
    })
    var irr=null;//xirr(cashflows);
    var roi=profit/initial_capital;
    var rois=statements.map(s=>s.annualized_roi)
    if(roi!==utils.get_average(rois))console.log('problem',roi,utils.get_average(rois))
    var volatility=utils.get_volatility(rois)        
    var sharpe=utils.get_sharpe(rois);
    console.log('uuu',sharpe)
    var nbDays=Math.ceil((end_date-start_date)/(1000*60*60*24))
    return {BH:computeBuyAndHoldStatements(start_price,end_price,start_date,end_date,initial_capital),start_date:start_date,end_date:end_date,nbDays:nbDays,nbTrades:nbLosses+nbWins,initial_capital:initial_capital,currency:currency,irr:irr,profit:profit,roi:roi,gains:gains,losses:losses,nbWins:nbWins,nbLosses:nbLosses,maxLoss:maxLoss,maxGain:maxGain,volatility:volatility,sharpe:sharpe,statements:statements,trades:trades};
}   
