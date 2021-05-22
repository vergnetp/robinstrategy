function cleanDate(s,month_offset=0,time_zone=null){ 
   // todo timezone plus maybe new Date from string (more efficient)
    var year=parseFloat(s.slice(0,4))
    var month=parseFloat(s.slice(4,6))-1
    var day=parseFloat(s.slice(6,8))
    var hour=parseFloat(s.slice(9,11))
    var minutes=parseFloat(s.slice(11,13))
    var seconds=parseFloat(s.slice(13,15))
    var res=new Date(s).getTime();
    return res;
}

class Cache{

    static _cache=null;

    static async _Init(){
        if(!Cache._cache){
            return new Promise((resolve) =>{
            var request = indexedDB.open("RobinStrategy");
            request.onerror = function(event) {
                console.log("Why didn't you allow my web app to use IndexedDB?!");            
            };            
            request.onsuccess=event=>{Cache._cache = event.target.result; resolve()}
            request.onupgradeneeded = function(event) {                
                Cache._cache = event.target.result;               
                var objectStore=Cache._cache.createObjectStore("cache")
                objectStore.transaction.oncomplete= function(event) {
                    resolve();
                }
            };})
        }
        return new Promise((resolve) =>resolve())
    }
    static async setItem(key,value){
        await Cache._Init();       
        var transaction = Cache._cache.transaction(["cache"], "readwrite");
        var objectStore = transaction.objectStore("cache");
        var request = objectStore.add(value,key);
        request.onsuccess = function(event) {
            console.log(event.target.result+' cached');
        };
    }

    static async getItem(key,callback){
        await Cache._Init();
        return new Promise((resolve) =>{           
        var transaction = Cache._cache.transaction(["cache"]);
        var objectStore = transaction.objectStore("cache");        
        var request = objectStore.get(key);
        request.onerror = function(event) {
            console.log(key+' not found in the cache')
            resolve(null)
          };
        request.onsuccess = function(event) {
            console.log(key+' found in the cache:',request.result)
            resolve(request.result); 
            }
        })
    }
}

export  async function getQuotes(symbol,interval='Daily',asset='stock',force_reload=false,start_date=null,end_date=null){  
    console.log(symbol+'_'+interval+' requested') 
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
    var uri="https://www.alphavantage.co/query?function="+text+"&outputsize=full&apikey=AEKU4ASEJT4DN5CA";    
    var response=await fetch(uri)
    var json=await response.json();    
    var time_zone=json["Meta Data"]["6. Time Zone"] 
    var label=(asset==='FX'?'Time Series FX':"Time Series")+" ("+interval+")"
    var data=json[label]
    
    var ohlc=[];var volume=[];var serie=[];   
    Object.keys(data).forEach(d=>{
        var newDate=cleanDate(d,0,time_zone)
        var tokens=data[d];
        if((start_date===null||(newDate>=start_date))&&(end_date===null||(newDate<=end_date))){
            var open=parseFloat(tokens['1. open']);var high=parseFloat(tokens['2. high']);var low=parseFloat(tokens['3. low']);var close=parseFloat(tokens['4. close']);
            var vol=parseFloat(tokens['5. volume']) 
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

export const getHistoSerie=async (underlying='EUR/GBP',fileName='FX_EURGBP, 5.csv')=>{   
    var file=await fetch(fileName)  
    var text=await file.text()     
    var lines=text.split('\n'); 
    var cutoff=null;//cleanDate('20210101 050500')
    var cutoff2=null;//cleanDate('20210514 050500')
    //lines=lines.slice(0,1000)  // todo: dynamic load
    var ohlc=[];var volume=[];var serie=[];
    var oldDate=0;
    lines.forEach((l,i)=>{
        if(l&&l!==''){
            var tokens=l.split(','); 
            var newDate=parseFloat(tokens[0])*1000 
           
            if((newDate>oldDate)&&(cutoff===null||(newDate>=cutoff))&&(cutoff2===null||(newDate<=cutoff2))){               
                oldDate=newDate;
                var open=parseFloat(tokens[1]);var high=parseFloat(tokens[2]);var low=parseFloat(tokens[3]);var close=parseFloat(tokens[4]);
                var vol=Math.abs(parseFloat(tokens[1])-parseFloat(tokens[4]))*1000//parseFloat(tokens[5]) 
                serie.push({date:newDate,open:open,high:high,low:low,close:close,volume:vol})
                ohlc.push([newDate,open,high,low,close])                
                volume.push([newDate, vol])               
            }
        }
    });   
    return {'y':{underlying:underlying,values:serie,ohlc:ohlc,volume:volume}}
}

