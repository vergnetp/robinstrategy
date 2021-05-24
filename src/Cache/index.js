//TODO use localstorage on fail. or memory
export class Cache{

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
            if(request.result)console.log(key+' found in the cache')
            resolve(request.result); 
            }
        })
    }
}
