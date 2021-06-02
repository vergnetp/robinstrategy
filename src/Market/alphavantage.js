import {Cache} from '../Cache';
import * as config from '../Configs/alphavantage';
import * as utils from '../Utils';

let api_key=null;
async function getAPIKey(){
    if(!api_key)api_key=await config.getAPIKey();
    return api_key
}

export async function getStocks(status='active',asset_class='us_equity'){
    return fetch('./stocks.csv').then(blob=>blob.text().then(csv=>{
        var stocks=[]
        var lines=csv.split('\n')//.slice(0,20);
        lines.forEach(line=>{
            var tokens=line.split(' - ');
            var symbol=tokens[0]
            var name=tokens[1]
            stocks.push({value:symbol,name:name})
        })
        return stocks
    }))
}
export  async function getQuotes(symbol,interval='Daily',asset='stock',force_reload=false,start_date=null,end_date=null){  
    console.log('alphavantage: '+symbol+'_'+interval+' requested') 
    var ret=await Cache.getItem(symbol+'_'+interval)    
    if(!force_reload&&ret)return ret
    var fct=asset==='FX'?'FX':'TIME_SERIES'    
    var type=interval==='Daily'?'_DAILY':"_INTRADAY&interval="+interval
    var ticker="&symbol="+symbol
    if(asset==='FX'){
        var tokens=symbol.split('/')
        type=type+"&from_symbol="+tokens[0]+"&to_symbol="+tokens[1]
    }
    if(asset!=='FX'&&interval==='Daily')type=type+"_ADJUSTED"
    var text=fct+type+ticker
    var uri="https://www.alphavantage.co/query?function="+text+"&outputsize=full&apikey="+await getAPIKey(); 
    var config={       
    }  
    console.log(uri)
    var response=await fetch(uri,config)
    var json=await response.json();  
    var error=json["Error Message"]
    if(json["Error Message"]) {console.log('Alphavantage error for '+symbol+'/'+interval+':',error);return null;};
    console.log(error) 
    try{
    var time_zone=json["Meta Data"]["6. Time Zone"] 
    }
    catch(err){
        console.log('Alphavantage error for '+symbol+'/'+interval+':','unknown error (too many call?)');return null;
    }
    var label=(asset==='FX'?'Time Series FX':"Time Series")+" ("+interval+")"
    var data=json[label]    
    var ohlc=[];var volume=[];var serie=[];   
    Object.keys(data).forEach(d=>{
        var newDate=utils.toUnix(d)
        var tokens=data[d];
        if((start_date===null||(newDate>=start_date))&&(end_date===null||(newDate<=end_date))){
            var open=parseFloat(tokens['1. open']);var high=parseFloat(tokens['2. high']);var low=parseFloat(tokens['3. low']);var close=parseFloat(tokens['4. close']);
            var vol=parseFloat(tokens['5. volume']) 
            vol=vol?vol:0
            serie.push({date:newDate,open:open,high:high,low:low,close:close,volume:vol})
            ohlc.push([newDate,open,high,low,close])                
            volume.push([newDate, vol])
        }
    })
    serie.sort((a,b)=>a.date-b.date)
    ohlc.sort((a,b)=>a[0]-b[0])
    volume.sort((a,b)=>a[0]-b[0])
    var serie={'y':{underlying:symbol,values:serie,ohlc:ohlc,volume:volume}};
    Cache.setItem(symbol+'_'+interval,serie)
    return serie
  };