import {xirr} from 'node-irr';
import {formatUnix} from '../../Utils'

function standardDeviation(values){
    var avg = average(values);
    
    var squareDiffs = values.map(function(value){
      var diff = value - avg;
      var sqrDiff = diff * diff;
      return sqrDiff;
    });
    
    var avgSquareDiff = average(squareDiffs);
  
    var stdDev = Math.sqrt(avgSquareDiff);
    return stdDev;
  }
  
  function average(data){
    var sum = data.reduce(function(sum, value){
      return sum + value;
    }, 0);
  
    var avg = sum / data.length;    
    return avg;
  }

  function correlation(values,values2){
    var avg = average(values);
    var avg2 = average(values2);

    var squareDiffs = values.map(function(value,i){
      var diff = values[i] - avg;
      var diff2 = values2[i] - avg2;
      var sqrDiff = diff * diff2;
      return sqrDiff;
    });
    
    var avgSquareDiff = average(squareDiffs);
    var std=standardDeviation(values)
    var std2=standardDeviation(values2)

    var stdDev = avgSquareDiff/(std*std2);
    return stdDev;
  }
  
  


// todo: use that!
const getPrice=(serie,startingIndex,stop=null,limit=null,long=true)=>{
    var index=startingIndex+1;    
    if(index>serie.length-1)return {price:null,index:null};
    var price=serie[index].open;
    
    //ignore stop and limit for now
    return {price:price,index:index}
}

export class strategy{
    constructor(serie,title,initial_capital=1000,description='',start_date=null,end_date=null, currency='EUR',slippage=0, commission_type='%', commission_value=0.01){
        this.title=title
        this.initial_capital=initial_capital
        this.start_date=strategy.unixDate(start_date)
        this.end_date=strategy.unixDate(end_date)
        this.currency=currency
        this.slippage=slippage
        this.commision_type=commission_type;
        this.commision_value=commission_value;
        this.serie=serie;
        this.candidates=[];    
        this.description=description;         
        this.openTrades=[]; 
        this.trades=[]; 
        if(this.serie&&this.serie['y']&&this.serie['y'].values&&this.serie['y'].values.length>0&&this.serie['y'].values[0]&&this.serie['y'].values[0].date){
            try{
            this.capital=[{date:this.serie['y'].values[0].date,outstanding_capital:initial_capital}]; 
            if(!this.start_date)this.start_date=strategy.unixDate(this.serie['y'].values[0].date)
            if(!this.end_date)this.end_date=strategy.unixDate(this.serie['y'].values[this.serie['y'].values.length-1].date) 
            }
            catch(err){console.log('error with this serie:',err,serie )}
        }      
    }

    static unixDate(date){
        //todo improve that
        return date
    }

    checkDate(date){   
        var uDate=strategy.unixDate(date)    
        return ((this.start_date&&uDate>=this.start_date)||!this.start_date) && ((this.end_date&&uDate<=this.end_date)||!this.end_date)
    }

    entry_exit(entry_exit_id,defineEntryConditions=(serie,index)=>{return{result:true,reason:''}},defineExitConditions=[(serie,index)=>{return{result:true,reason:''}}],defineEntryTrades=strategy.defaultEntryTrades,defineExitTrades=(s,c,i,o)=>strategy.unwindTrades(s,c,i,o,false)){
        if(!this.serie||!this.serie['y']||!this.serie['y'].values||this.serie['y'].values.length<2){
            return 
        }
        // for now only one is allowed (will need a dico of entry_exit and process them all chronologically)
        this.openTrades=[];
        var trade_id=0;// more of a bulk_id
        this.results=this.serie['y'].values.forEach((val,i)=>{            
            var entrySignal=defineEntryConditions(this.serie,i)                     
            if(entrySignal.result && this.checkDate(val.date)){    
                var entryEvent={entry_exit_id:entry_exit_id,type:'entry signal',index:i,reason:entrySignal.reason};                           
                this.candidates.push(entryEvent)
                var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                var newTrades=defineEntryTrades(this.serie,i,lastCapital)                
                if(newTrades){
                    trade_id++;                                   
                    newTrades.forEach((trade,j)=>{                        
                        newTrades[j]={trade_id:trade_id,...trade,event:entryEvent}
                        this.capital.push({date:trade.date,outstanding_capital:lastCapital+trade.cashflow})
                    })
                    this.openTrades=this.openTrades.concat(newTrades)
                    this.trades=this.trades.concat(newTrades) 
                }
            }
            if(!entrySignal.result && this.checkDate(val.date)){
                var exitTrades=null;
                defineExitConditions.forEach(f=>{
                    var exitSignal=f(this.serie,i)
                    if(exitSignal.result){     
                        var exitEvent={entry_exit_id:entry_exit_id,type:'exit signal',index:i,reason:exitSignal.reason}           
                        this.candidates.push(exitEvent)
                        if(this.openTrades.length>0){
                            var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                            exitTrades=(defineExitTrades(this.serie,i,lastCapital,this.openTrades))  
                            if(exitTrades) {                                              
                                exitTrades.forEach((trade,i)=>{
                                    exitTrades[i]={type:'exit',...trade,event:exitEvent}
                                    var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                                    this.capital.push({date:trade.date,outstanding_capital:lastCapital+trade.cashflow})
                                })       
                                this.openTrades=[];               
                                this.trades=this.trades.concat(exitTrades)   
                            }
                        }
                    } 
                })
            }
        })       
    }
    
    static unwindTrades(serie,index,outstanding_capital,entry_trades,close=true){
        var exit_trades=[]
        entry_trades.forEach(trade=>{
            var k=Object.keys(serie).find(key=>serie[key].underlying===trade.underlying)
            if(!k){console.log('WARNING: Cannot unwind trades as '+trade.underlying+' is not found in the series');return[]}
            exit_trades.push({
                trade_id:trade.trade_id,
                underlying:trade.underlying,
                date:serie[k].values[index].date,
                trade_date:trade.date,
                trade_price:trade.price,
                price:(close?serie[k].values[index].close:serie[k].values[index].open),
                qty:-trade.qty,
                cashflow:-trade.qty*(close?serie[k].values[index].close:serie[k].values[index].open )            
            })
        })       
       return exit_trades;
    }

    static makeTrade(date,underlying,qty,price){
        return {date:date,underlying:underlying,qty:qty,price:price,cashflow:price*qty}
    }
   
    static defaultEntryTrades(serie,index,outstanding_capital,long=true,qty=1,percent_capital=null){        
        index=index+1;
        // TODO use stop/limit
        if (index>serie['y'].values.length-1)return null;
        var date=serie['y'].values[index].date;
        var price=serie['y'].values[index].open;
        var underlying=serie['y'].underlying;
        if(!qty||percent_capital) qty=percent_capital*outstanding_capital/price;
        qty=Math.abs(qty);        
        if (long){
            qty=-qty;    
            if(outstanding_capital+qty*price<0){qty=-Math.floor(outstanding_capital/price)}
        }    
        if(qty===0)return null
        return [strategy.makeTrade(date,underlying,qty,price)]
    }

    close(id=null,index=null){
        var ids=[id]
        if(!id) ids=this.openTrades.map(t=>t.trade_id)        
        ids.forEach(id=>{
            if(!index) {
                if(this.end_date){
                    index=this.serie['y'].values.indexOf(v=>strategy.unixDate(v.date)===this.end_date)
                }
                if(!index||index<0){
                    index=this.serie['y'].values.length-1;
                }
            }
            var exitTrades=strategy.unwindTrades(this.serie,index,null,this.openTrades)
            exitTrades.forEach((trade,i)=>{
                exitTrades[i]={type:'close',...trade,event:{id:id,type:'close',index:index}}
                var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                this.capital.push({date:trade.date,outstanding_capital:lastCapital+trade.cashflow})
            })       
            this.openTrades=[];               
            this.trades=this.trades.concat(exitTrades) 
        })
    } 

    computeBuyAndHoldStatements(){
        if(!this.serie||!this.serie['y']||!this.serie['y'].values||this.serie['y'].values.length<2){
            return null
        }
        var first=this.serie['y'].values[0]
        var last=this.serie['y'].values[this.serie['y'].values.length-1]
        var roi=last.close/first.close-1;
        var profit=roi*this.initial_capital;
        var cashflows=[];
        cashflows.push({date:formatUnix(first.date),amount:-this.initial_capital});
        cashflows.push({date:formatUnix(last.date),amount:this.initial_capital/first.close*last.close});
        var trade1={id:'Buy and hold',date:first.date,underlying:this.serie['y'].underlying,qty:-this.initial_capital/first.close,price:first.close,cashflow:-this.initial_capital}
        var trade2={id:'Buy and hold',date:last.date,underlying:this.serie['y'].underlying,qty:this.initial_capital/first.close,price:last.close,cashflow:this.initial_capital/first.close*last.close}
        var irr=xirr(cashflows);
        return {id:'Buy and hold',trades:[trade1,trade2],profit:profit,roi:roi,irr:irr}
    }

    static computeTradeStatements(trades,trade_id){ 
        var matching_trades=trades.filter(t=>t.trade_id===trade_id).sort((a,b)=>a.date-b.date);//should be sorted already..
        var first=matching_trades[0];
        var last=matching_trades[matching_trades.length-1];
        var cf1=0;var cf2=0;
        var cashflows=[];
        matching_trades.forEach(t=>{
            if(t.date===first.date)cf1+=t.cashflow
            if(t.date===last.date)cf2+=t.cashflow
            cashflows.push({date:formatUnix(t.date),amount:t.cashflow});
        });
        var profit=cf2+cf1;
        var roi=-cf2/cf1-1;
        var irr=xirr(cashflows);
        var bh_roi=(last.price*last.qty+first.price*first.qty)/(first.price*first.qty)
        return {id:trade_id,trades:matching_trades,profit:profit,roi:roi,irr:irr,bh_roi:bh_roi}        
    }

    computeStatements(){
        if(!this.serie||!this.serie['y']||!this.serie['y'].values||this.serie['y'].values.length<2){
            return null
        }  
        this.close();
        var trade_ids=[]
        this.trades.forEach(t=>{if(!trade_ids.includes(t.trade_id))trade_ids.push(t.trade_id)})
        var statements=trade_ids.map(trade_id=>{
            var tradeStatement=strategy.computeTradeStatements(this.trades,trade_id)            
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
            cashflows.push({date:formatUnix(t.date),amount:t.cashflow})
            )
        })
        var irr=null;//xirr(cashflows);
        var roi=profit/this.initial_capital;
        var rois=statements.map(s=>s.roi)// need to annualize and remove risk free rate
        if(roi!==average(rois))console.log('problem',roi,average(rois))
        var volatility=standardDeviation(rois)        
        var sharpe=roi/volatility;
        var bh_rois=statements.map(s=>s.bh_roi)// need to annualize and remove risk free rate
        var bh_roi=average(bh_rois)
        var bh_volatility=standardDeviation(bh_rois)        
        var bh_sharpe=bh_roi/bh_volatility;
        var correl=correlation(rois,bh_rois)
        var alpha=roi-correl*volatility/bh_volatility*bh_roi
        var nbDays=Math.ceil((this.end_date-this.start_date)/(1000*60*60*24))
        return {bh_roi:bh_roi,bh_volatility:bh_volatility,correl:correl,alpha:alpha,bh_sharpe:bh_sharpe,BH:this.computeBuyAndHoldStatements(),start_date:this.start_date,end_date:this.end_date,nbDays:nbDays,nbTrades:nbLosses+nbWins,initial_capital:this.initial_capital,currency:this.currency,irr:irr,profit:profit,roi:roi,gains:gains,losses:losses,nbWins:nbWins,nbLosses:nbLosses,maxLoss:maxLoss,maxGain:maxGain,volatility:volatility,sharpe:sharpe,statements:statements,trades:this.trades};
    }

    entry(id,when=(serie,index)=>false,long=true, qty=1, limit=null, stop=null, oca_name='', oca_type='', comment='', alert_message=''){
        
        this.results=this.serie.forEach((el,i)=>{
            if(when(this.serie,i)){                
                this.candidates.push({id:id,type:'entry',long:long,qty:qty,limit:limit,stop:stop,oca_name:oca_name,oca_type:oca_type,comment:comment,alert_message:alert_message,index:i})
            }
        })       
    }

    exit(id,when=(serie,index)=>false,long=false, qty=1, limit=null, stop=null, oca_name='', oca_type='', comment='', alert_message=''){
       
        this.results=this.serie.forEach((el,i)=>{
        if(when(this.serie,i)){
                this.candidates.push({id:id,type:'exit',long:long,qty:qty,limit:limit,stop:stop,oca_name:oca_name,oca_type:oca_type,comment:comment,alert_message:alert_message,index:i})
            }
        })       
    }

    run(){       
        this.candidates.sort((a,b)=>a.index-b.index);
        var remaining_capital=this.initial_capital;
        this.trades=[];var nbTrades=0;
        this.candidates.forEach(el=>{
            var {price,index}=getPrice(this.serie,el.index,this.stop,this.limit,el.long)  
            if(price) { 
                var cashflow=el.qty*price*(el.long?-1:1);//get min quantiy from sys (in case bankroll is %)
                if((el.long&&(-cashflow<=remaining_capital))||!el.long){
                    nbTrades++;
                    remaining_capital=remaining_capital+cashflow;
                    this.trades.push({cashflow:cashflow,number:nbTrades,date:this.serie[index].date,qty:el.qty,price:price,type:el.type+(el.long?' long':' short'),signal:el.id})
                }
            }
        })
    }

}


