function cleanDate(s){    
    var year=parseFloat(s.slice(0,4))
    var month=parseFloat(s.slice(4,6))-1
    var day=parseFloat(s.slice(6,8))
    var hour=parseFloat(s.slice(9,11))
    var minutes=parseFloat(s.slice(11,13))
    var seconds=parseFloat(s.slice(13,15))
    var res=new Date(year,month,day,hour,minutes,seconds).getTime();
    return res;
}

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

