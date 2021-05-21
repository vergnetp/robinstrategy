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


export const sma=(x, y) =>{
    var sum=x.map(el=>0)
    for(var j=y-1;j<x.length;j++){
        for (var i = 0;i< y ;i++){
            sum[j] = sum[j] + x[j-i] / y
        }
    }
    return sum
}

export const rma=(src, length) =>{
var alpha = 1/length
var sum=src.map(el=>0)
for(var j=1;j<src.length;j++){
    sum[j] =  alpha * src[j] + (1 - alpha) * sum[j-1]
}
return sum;
}

export const rsi2=(x, y=14) => {
    var x=x['y'].values.map(el=>el.close);
    var u=x.map(el=>0)
    var d=x.map(el=>0)
    var rs=x.map(el=>0)
    for (var j=1;j<x.length;j++){
        u[j] = Math.max(x[j] - x[j-1], 0) // upward change
        d[j] = Math.max(x[j-1] - x[j], 0) // downward change
    }
    var ru=rma(u, y)    
    var rd= rma(d, y)
    for (j=1;j<x.length;j++){
        rs[j] = 100 - 100 / (1 +ru[j]/rd[j])
    }
    return rs;
}

export const ascending_channel=(x) => {
    var x=x['y'].values.map(el=>el);
    var result=x.map(el=>null)
    var bottom_first=null;var bottom_second=null; 
    function predict(a,b,c){
        var beta=(b.low-a.low)/(b.date-a.date)            
        var intercept=a.low;
        var forecast=intercept+beta*(c.date-a.date);
        return forecast;
    } 
    x.forEach((el,i)=>{
        if(!bottom_first||el.low<bottom_first.low){
            bottom_first={index:i,...el};
            bottom_second=null;                 
        }else{
            if(!bottom_second||el.low<bottom_second.low){
                bottom_second={index:i,...el} 
            }
            else{
                var min=Math.min(el.open,el.close)
                var forecast=predict(bottom_first,bottom_second,el)               
                if(el.low<bottom_second.low||min<forecast){
                    bottom_second={index:i,...el} 
                }else{
                    if(el.low<=forecast&&min>=forecast){                       
                        var beta=(bottom_second.low-bottom_first.low)/(bottom_second.date-bottom_first.date)
                        var intercept=bottom_first.low
                        var ob={tops:[],bottom_first:{...bottom_first},bottom_second:{...bottom_second},bottom_third:{index:i,...el},forecast:forecast,beta:beta,intercept:intercept}
                        
                        //we found a bottom trendline. Now let's work on the top trendline
                        var maxmax=0;var maxmax_date=null;var max_distance=0;
                        for(var j=bottom_first.index;j<i;j++){
                            var forecast=beta*x[j].date+intercept
                            var max=Math.max(x[j].open,x[j].close)
                            var distance=max-forecast;                           
                            if(distance>max_distance){
                                max_distance=distance;
                                maxmax_date=x[j].date;
                                maxmax=max;
                            }
                        }
                        if(maxmax_date){
                        for(var j=bottom_first.index;j<i;j++){
                                max=Math.max(x[j].open,x[j].close)
                                forecast=beta*(x[j].date-maxmax_date)+maxmax
                                if(forecast<=x[j].high&&forecast>=max){
                                    ob.tops.push({index:j,...x[j]})
                                }
                            }
                        }
                        result[i]={success:ob.tops.length>1,...ob,max:{date:maxmax_date,high:maxmax}}
                        bottom_first=null;
                    }
                }
            }
        }  
    })
    return result;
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