export function formatUnix(d){
    if(!d)return d
    var date=new Date(d)
    var dateString = new Date(date.getTime() - (date.getTimezoneOffset() * 60000 ))
                .toISOString()
                .split("T")[0];
    return dateString;
}