/**
 * return date string in user friendly format (yyyy-mm-dd)
 *
 * @param {any} date as a string, or date  object, or unix time in seconds or ms
 */
export function formatUnix(d){
    if(!d)return d
    d=toUnix(d)  
    var date=new Date(d)
    var dateString = new Date(date.getTime() - (date.getTimezoneOffset() * 60000 ))
                .toISOString()
                .split("T")[0];
    return dateString;
}

/**
 * return time string formated as ISO (yyyy-mm-ddThh:mm:ss)
 *
 * @param {any} date as a string, or date  object, or unix time in seconds or ms
 */
export function toISO(d){ 
    if(!d)return d
    d=toUnix(d)  
    d=new Date(d)
    return d.toISOString()
}

/**
 * return unix time in ms
 *
 * @param {any} date as a string, or date  object, or unix time in seconds or ms
 */
export function toUnix(d){
    if(!d)return d
    if(typeof(d)==='string')d= new Date(d)
    if(typeof(d)==='object')d=d
    if(typeof(d)==='number'){if((d+'').length==='1621923015'.length)return d*1000;return d}
    return d.getTime()
}

function cleanDate(s,month_offset=0,time_zone=null){ 
    // todo timezone plus maybe new Date from string (more efficient)
     var year=parseFloat(s.slice(0,4))
     var month=parseFloat(s.slice(4,6))-1
     var day=parseFloat(s.slice(6,8))
     var hour=parseFloat(s.slice(9,11))
     var minutes=parseFloat(s.slice(11,13))
     var seconds=parseFloat(s.slice(13,15))
     var res=new Date(year,month,day,hour,minutes,seconds).getTime();
     return res;
 }