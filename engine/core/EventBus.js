(function eventBus(){

    "use strict";

    const listeners=new Map();

    function on(name,callback){

        if(typeof callback!=="function"){
            throw new TypeError(
                "Callback must be a function."
            );
        }

        if(!listeners.has(name)){
            listeners.set(
                name,new Set()
            );
        }

        listeners.get(name).add(
            callback
        );

        return ()=>off(
            name,callback
        );
    }

    function off(name,callback){

        const set=listeners.get(name);

        if(!set)return;

        set.delete(callback);

        if(!set.size){
            listeners.delete(name);
        }
    }

    function once(name,callback){

        const unsubscribe=on(
            name,

            payload=>{
                unsubscribe();
                callback(payload);
            }
        );

        return unsubscribe;
    }

    function emit(name,payload){

        const set=listeners.get(name);

        if(!set)return 0;

        let delivered=0;

        for(const callback of [...set]){

            try{
                callback(payload);
                delivered++;
            }catch(error){
                console.error(
                    "[EVENT ERROR]",
                    name,
                    error
                );
            }
        }

        return delivered;
    }

    window.ArtsBackEvents=
        Object.freeze({
            on,
            off,
            once,
            emit,

            count(name){
                return listeners.get(
                    name
                )?.size||0;
            }
        });
})();
