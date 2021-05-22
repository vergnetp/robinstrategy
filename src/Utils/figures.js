export const formatAmount=a=>{
    return new Intl.NumberFormat('en-IN', { maximumSignificantDigits: 3 }).format(a)
}

export const formatDays=(days,precise=true)=>{
    if(!days)return    
    if(days<31)return precise?days +' days':''
    if(days<365){
        var months=Math.floor(days/31)
        var ds=days-months*31;
        return months+' months '+formatDays(ds,precise)
    }
    var years=Math.floor(days/365)
    var ds=days-years*365;
    if(ds>=365){ds=364}
    var ret=formatDays(ds,false)  
    return years+' years '+ ret
}