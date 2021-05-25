import * as utils from '../../Utils'
import * as stats from './statements'

/**
 * serie needs to have a 'y' key (will be used for iterating the serie while genrating signals): {'y':{underlying:'dummy',values[{date:unix in ms,open:100,high:120,low:90,close:110}]}}
 */
export class strategy{
    constructor(serie,title,initial_capital=1000,description='',start_date=null,end_date=null, currency='EUR',slippage=0, commission_type='%', commission_value=0.01,risk_free_rate=0){
        this.title=title
        this.initial_capital=initial_capital
        this.start_date=utils.toUnix(start_date)
        this.end_date=utils.toUnix(end_date)
        this.currency=currency
        this.slippage=slippage
        this.commision_type=commission_type;
        this.commision_value=commission_value;
        this.serie=serie;
        this.candidates=[];    
        this.description=description;         
        this.openTrades=[]; 
        this.trades=[]; 
        this.risk_free_rate=risk_free_rate;
        //if(this.serie&&this.serie['y']&&this.serie['y'].values&&this.serie['y'].values.length>0&&this.serie['y'].values[0]&&this.serie['y'].values[0].date){
            try{
            this.capital=[{date:this.serie['y'].values[0].date,outstanding_capital:initial_capital}]; 
            if(!this.start_date)this.start_date=utils.toUnix(this.serie['y'].values[0].date)
            if(!this.end_date)this.end_date=utils.toUnix(this.serie['y'].values[this.serie['y'].values.length-1].date) 
            }
            catch(err){console.log('error with this serie:',err,serie )}
        //}      
    }

    /**
     * Get the open (or close) of the next bar.
     * stop and limit can change that, but not implement yet
     * long: not sure... Not implemented
     * In real time trading, will be the result sent back from the broker
     */
    static getOrderResultFromSerie=(serie,underlying,order_time,close=false,stop=null,limit=null,long=true)=>{
        var key='y';
        if (underlying){
            var keys=Object.keys(serie).map(k=>{if(serie[k].underlying===underlying)return k})
            if(keys.length<1) {console.log('WARNING: could not find '+underlying+' in the series');return null;}
            key=keys[0]
        }       
        var length=serie[key].values.length 
        var values=serie[key].values
        var index=serie[key].values.findIndex((val,i)=>((i<length-1)&&values[i].date<=order_time&&values[i+1].date>order_time)); 
        if(serie[key].values[length-1]===order_time)index=length-2        
        if(index===-1){console.log('WARNING possible problem when trying to get an order:',index,underlying,order_time);return null}
        index+=1         
        var price=serie[key].values[index].open;
        if(close)var price=serie[key].values[index].close;    
        //todo: implement stop and limit 
        return {order_date:order_time,price:price,completion_time:serie[key].values[index].date,index:index/*only used for troubleshooting*/}
    }

    checkDate(date){   
        var uDate=utils.toUnix(date)    
        return ((this.start_date&&(uDate>=this.start_date))||!this.start_date) && ((this.end_date&&(uDate<this.end_date))||!this.end_date)
    }

    entry_exit(entry_exit_id,defineEntryConditions=(serie,index)=>{return{result:true,reason:''}},defineExitConditions=[(serie,index)=>{return{result:true,reason:''}}],defineEntryTrades=strategy.defaultEntryTrades,defineExitTrades=(serie,order_time,outstanding_capital,open_trades)=>strategy.unwindTrades(serie,order_time,outstanding_capital,open_trades,false)){
        if(!this.serie||!this.serie['y']||!this.serie['y'].values||this.serie['y'].values.length<2){
            return 
        }
        // for now only one is allowed (will need a dico of entry_exit and process them all chronologically)
        this.openTrades=[];
        var trade_id=0;// more of a bulk_id
        this.results=this.serie['y'].values.forEach((val,i)=>{            
            var entrySignal=defineEntryConditions(this.serie,i)                     
            if(entrySignal && entrySignal.result && this.checkDate(val.date) && i<(this.serie['y'].values.length-1)){    
                var entryEvent={entry_exit_id:entry_exit_id,type:'entry signal',index:i,reason:entrySignal.reason,date:val.date};                           
                this.candidates.push(entryEvent)
                var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                var newTrades=defineEntryTrades(this.serie,val.date,lastCapital)                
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
            if((!entrySignal||!entrySignal.result) && this.checkDate(val.date) && i<(this.serie['y'].values.length-1)){
                var exitTrades=null;
                defineExitConditions.forEach(f=>{
                    var exitSignal=f(this.serie,i)
                    if(exitSignal && exitSignal.result){     
                        var exitEvent={entry_exit_id:entry_exit_id,type:'exit signal',index:i,reason:exitSignal.reason,date:val.date}           
                        this.candidates.push(exitEvent)
                        if(this.openTrades.length>0){
                            var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                            exitTrades=(defineExitTrades(this.serie,val.date,lastCapital,this.openTrades)) 
                            var unwound_ids=[] 
                            if(exitTrades) {                                              
                                exitTrades.forEach((trade,i)=>{
                                    unwound_ids.push(trade.trade_id)
                                    exitTrades[i]={type:'exit',...trade,event:exitEvent}
                                    var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
                                    this.capital.push({date:trade.date,outstanding_capital:lastCapital+trade.cashflow})
                                }) 
                                this.openTrades=this.openTrades.filter(t=>!unwound_ids.includes(t.trade_id));               
                                this.trades=this.trades.concat(exitTrades)   
                            }
                        }
                    } 
                })
            }
        })       
    }
    
    /**
     * unwind all trades by using the market open (or close) of the next bar 
     * Now is is more complicated for short positions: maybe we don't have enough capital to buy back the underlying 
     * But this is a big todo: handle short positions (margin etc)  
     */
    static unwindTrades(serie,order_time,outstanding_capital,trades,close=false){
        var exit_trades=[]
        trades.forEach(trade=>{
            var orderResult=strategy.getOrderResultFromSerie(serie,trade.underlying,order_time,close)
            if(orderResult){
                exit_trades.push({
                    trade_id:trade.trade_id,
                    underlying:trade.underlying,
                    date:orderResult.completion_time,
                    trade_date:trade.date,
                    trade_price:trade.price,
                    price:orderResult.price,
                    qty:-trade.qty,
                    cashflow:-trade.qty*orderResult.price,
                    index:orderResult.index/*only used for troubleshooting*/           
                })
            }
        })       
       return exit_trades;
    }

    static defineTrade(date,underlying,qty,price){
        return {date:date,underlying:underlying,qty:qty,price:price,cashflow:price*qty}
    }
   
    /**
     * Simply place an order on the 'y' serie
     * In real trading, in case of percent_capital, there is some circularity (need to know th e price to place the qty order...)
     * Real trading is a big todo
     */
    static defaultEntryTrades(serie,order_time,outstanding_capital,long=true,qty=1,percent_capital=null){  
        var underlying=serie['y'].underlying;          
        var orderResult=strategy.getOrderResultFromSerie(serie,underlying,order_time,false,null,null,long) 
        if(!orderResult)return [] 
        if(!qty||percent_capital) qty=percent_capital*outstanding_capital/orderResult.price;
        qty=Math.abs(qty);        
        if (long){
            qty=-qty;    
            if(outstanding_capital+qty*orderResult.price<0){qty=-Math.floor(outstanding_capital/orderResult.price)}
        }    
        if(qty===0)return null
        return [strategy.defineTrade(orderResult.completion_time,underlying,qty,orderResult.price)]
    }

    /**
     * Unwind all the open positions at the market close of the strategy end date
     */
    close(){          
        var exitTrades=strategy.unwindTrades(this.serie,this.end_date-1000,null,this.openTrades,true)       
        exitTrades.forEach((trade,i)=>{
            exitTrades[i]={type:'close',...trade,event:{id:trade.id,type:'close',index:trade.index/*only used for troubleshooting*/}}
            var lastCapital=this.capital[this.capital.length-1].outstanding_capital;
            this.capital.push({date:trade.date,outstanding_capital:lastCapital+trade.cashflow})
        })       
        this.openTrades=[];               
        this.trades=this.trades.concat(exitTrades)
    } 

    computeStatements(){
        var start_order=strategy.getOrderResultFromSerie(this.serie,null,this.start_date)||{price:0}
        var end_order=strategy.getOrderResultFromSerie(this.serie,null,this.end_date-1000)||{price:0}
        this.close();
        var statements=stats.computeStatements(this.trades,this.start_date,this.end_date,start_order.price,end_order.price,this.initial_capital,this.currency,this.risk_free_rate)
        this.statements=statements;
        return statements;
    }   

}