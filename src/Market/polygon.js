import {Cache} from '../Cache';
import * as config from '../Configs/polygon';
import * as utils from '../Utils';
import * as alpaca from './alpaca'
let api_key=null;
async function getAPIKey(){
    if(!api_key)api_key=await config.getAPIKey();
    return api_key
}

export async function getStockSplit(symbol,api_key){    
    var config={}
    var uri='https://api.polygon.io/v2/reference/splits/'+symbol+'?&apiKey='+api_key
    var response=await fetch(uri,config)
    var json=await response.json(); 
    if(json.status==='ERROR'){console.log('Polygon issue when getting stock splits for '+symbol+':',json.error);return null}
    var results=json.results
    if(!results){console.log('Unknown Polygon issue when getting stock splits for '+symbol);return []}
    var res=results.map(r=>{return{ date:r.exDate,ratio:r.ratio}})
    return res;
}

function saveSplits(symbol,splits){    
    var json={symbol:symbol,splits:splits}
    Cache.setItem('Splits_'+symbol,json)
}

export async function runScript(){
    var api_keys=await getAPIKey()
    var symbols=await (await alpaca.getStocks())
    const f=async (j)=>{
        var symbol=symbols.pop()
        if(!symbol){clearInterval(int0);clearInterval(int1);clearInterval(int2);clearInterval(int3);console.log('script completed');return}
        var splits=await getStockSplit(symbol.value,api_keys[j])
        if(!splits){symbols.push(symbol);return}
        if(splits.length>0)saveSplits(symbol.value,splits)        
    }
    var int0=setInterval(f,14000,0)
    var int1=setInterval(f,14000,1)
    var int2=setInterval(f,14000,2)
    var int3=setInterval(f,14000,3)
}

export async function getStocks(status='active',asset_class='us_equity'){

}

export  async function getQuotes(symbol,interval='Daily',asset='stock',force_reload=false,start_date=null,end_date=null){  

}