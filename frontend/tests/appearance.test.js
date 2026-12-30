// The appearance store without a browser: `window`, `document` and `localStorage` are small stand-ins.
import assert from "node:assert/strict";
import { test } from "node:test";

let copy=0
// A fresh copy of the module for each case, because it reads the storage when it is imported.
async function start({stored,blocked=false,phoneDark=false}={}){
    const saved=new Map(stored===undefined?[]:[["parkpoint.appearance",stored]])
    const fail=()=>{throw new Error("blocked")}
    const media={matches:phoneDark,addEventListener:(type,listener)=>{media.change=listener}}
    const root={dataset:{},classList:{add(){},remove(){}}}
    const meta={setAttribute:(name,value)=>{meta[name]=value}}
    const globals={
        window:{matchMedia:()=>media},
        document:{documentElement:root,querySelector:()=>meta},
        localStorage:blocked?{getItem:fail,setItem:fail}:{getItem:(key)=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},
    }
    for(const [name,value] of Object.entries(globals)) Object.defineProperty(globalThis,name,{value,configurable:true,writable:true})
    const store=await import("../src/api/appearance.js?copy="+(copy++))
    return{store,root,meta,media,saved}
}

test("appearance: nothing stored follows the phone",async()=>{
    const {store,root,meta}=await start({phoneDark:true})
    assert.equal(store.getAppearance(),"system")
    assert.equal(root.dataset.theme,"dark")
    assert.equal(meta.content,"#1e1e1e")
})

test("appearance: a stored choice wins over the phone, and a new one is stored",async()=>{
    const {store,root,meta,saved}=await start({stored:"light",phoneDark:true})
    assert.equal(store.getAppearance(),"light")
    assert.equal(root.dataset.theme,"light")
    assert.equal(meta.content,"#ffffff")
    // The attribute is already there when a listener runs.
    let seen
    store.subscribeAppearance(()=>{seen=root.dataset.theme})
    store.setAppearance("dark")
    assert.equal(seen,"dark")
    assert.equal(saved.get("parkpoint.appearance"),"dark")
})

test("appearance: an unknown stored value counts as system",async()=>{
    const {store,root}=await start({stored:"purple"})
    assert.equal(store.getAppearance(),"system")
    assert.equal(root.dataset.theme,"light")
})

test("appearance: blocked storage still starts and switches",async()=>{
    const {store,root}=await start({blocked:true})
    assert.equal(store.getAppearance(),"system")
    store.setAppearance("dark")
    assert.equal(store.getAppearance(),"dark")
    assert.equal(root.dataset.theme,"dark")
})

test("appearance: a change of the phone setting counts only with system",async()=>{
    const {store,root,media}=await start()
    media.matches=true
    media.change()
    assert.equal(root.dataset.theme,"dark")
    store.setAppearance("light")
    media.change()
    assert.equal(root.dataset.theme,"light")
})
