import {Cache} from '../Cache';
import * as config from '../Configs/alpaca';
import * as utils from '../Utils';

let api_client=null;
async function getAPIClient(){
    if(!api_client)api_client=await config.getAPIClient();
    return api_client
}

let api_secret=null;
async function getAPISecret(){
    if(!api_secret)api_secret=await config.getAPISecret();
    return api_secret
}

export async function getStocks(status='active',asset_class='us_equity'){
    var config={       
        headers: {    
        'APCA-API-KEY-ID':await getAPIClient(),
        'APCA-API-SECRET-KEY':await getAPISecret()
    }} 
    var uri="https://api.alpaca.markets/v2/assets?status="+status+"&asset_class="+asset_class  
    var response=await fetch(uri,config)
    var json=await response.json();
    var message=json['message'];
    if(message){console.log('Alpaca error for list of stocks ('+status+'/'+asset_class+'):',message);return null;}
    var stocks=[]
    json.forEach(stock=>{        
        var symbol=stock.symbol
        var name=stock.name.slice(0,20)+(stock.name.length>20?'...':'')
        stocks.push({value:symbol,name:name})
    })
    return stocks
}
export  async function getQuotes(symbol,interval='Daily',asset='stock',force_reload=false,start_date=null,end_date=null){  
    console.log('alpaca: '+symbol+'_'+interval+' requested') 
    var ret=await Cache.getItem(symbol+'_'+interval)    
    if(!force_reload&&ret)return ret  
    if(['Daily','1min','60min'].indexOf(interval)===-1)return null; 
    var iso_interval='1Day';  
    if(interval==='1min')iso_interval='1Min';
    if(interval==='60min')iso_interval='1Hour';  
    var iso_start_date=utils.toISO(start_date||"2019-01-01T00:00:00Z")   
    var iso_end_date=utils.toISO(end_date||new Date(new Date().getTime() - 86400000))   // only return stale data (free plan)
    var config={       
        headers: {    
        'APCA-API-KEY-ID':await getAPIClient(),
        'APCA-API-SECRET-KEY':await getAPISecret()
    }} 
    var uri="https://data.alpaca.markets/v2/stocks/"+symbol+"/bars?start="+iso_start_date+"&end="+iso_end_date+"&timeframe="+iso_interval  
    var response=await fetch(uri,config)
    var json=await response.json();    
    var message=json['message'];
    if(message){console.log('Alpaca error for '+symbol+'/'+interval+':',message);return null;}
    var data=json['bars'];    
    var ohlc=[];var volume=[];var serie=[];   
    data.forEach(tokens=>{
        var newDate=utils.toUnix(tokens['t'])        
        if((start_date===null||(newDate>=start_date))&&(end_date===null||(newDate<=end_date))){
            var open=parseFloat(tokens['o']);var high=parseFloat(tokens['h']);var low=parseFloat(tokens['l']);var close=parseFloat(tokens['c']);
            var vol=parseFloat(tokens['v']) 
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