import{SMA ,RSI} from 'technicalindicators';
// see https://www.npmjs.com/package/technicalindicators

export const rsi=(serie,length=14)=>{
    var y=serie['y'].values.map(el=>el.close);
    var results= RSI.calculate({values:y,period:length})
    var final= [];
    for(var i=0;i<length;i++)final.push(null);
    final=final.concat(results)
    return final;
}

// doesn't seem to work
const rsi_phil=(serie,length=14)=>{
var y=serie['y'].values;
var p=y.map(el=>0);
for(var i=1;i<y.length;i++){
    if(y[i-1].close)p[i]=(y[i].close-y[i-1].close)/y[i-1].close // what if zero?
}
var gains=y.map(el=>0)
var losses=y.map(el=>0)
var rsi=y.map(el=>0)
for(var i=length;i<y.length;i++){
    var nbGains=0;var nbLosses=0;
    for(var j=i-length;j<length+1;j++){
        if(p[j]>0){nbGains++;gains[i]+=p[j]}
        if(p[j]<0){nbLosses++;losses[i]+=p[j]}
        // what if 0%?
    }
    gains[i]=gains[i]/nbGains;
    losses[i]=losses[i]/nbLosses;
}
var i=length;
rsi[i]=100-(100/(1+gains[i]/losses[i]))
for(var i=length+1;i<y.length;i++){
    rsi[i]=100-(100/(1+(gains[i-1]*13+gains[i])/(-losses[i-1]*13+losses[i])))
}
return rsi;
}