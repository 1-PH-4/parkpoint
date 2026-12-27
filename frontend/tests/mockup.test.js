// Run with `npm test`. Vite loads the .jsx files, React renders them to a string: no extra dependency.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { createServer } from "vite";

let server
const load=(path)=>server.ssrLoadModule(path)
const render=(component,props)=>renderToStaticMarkup(createElement(component,props))

before(async()=>{
    server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:"custom",logLevel:"error"})
})
after(()=>server.close())

test("search pill: one line in all four states, only the address can shrink",async()=>{
    const {default:MapHeader}=await load("/src/features/map/MapHeader.jsx")
    const {strings}=await load("/src/lib/strings.js")
    // The text of the pill's line, and the whole markup.
    const pill=(placeName,filter)=>{
        const html=render(MapHeader,{placeName,filter})
        assert.ok(!html.includes("text-search-sub")&&!html.includes(strings.map.searchPlaceholder))
        return{html,text:html.match(/<button[^>]*>.*?<\/button>/)[0].replace(/<svg.*?<\/svg>|<[^>]+>/g,"")}
    }
    const today={date:"2026-12-14",from:"12:00",to:"14:00"}
    const later={...today,date:"2026-12-28"}

    assert.equal(pill(null,null).text,strings.map.searchTitle)
    assert.equal(pill(null,today).text,"Dnes · 12:00 – 14:00")
    assert.equal(pill(null,later).text,"28. 12. · 12:00 – 14:00")
    assert.equal(pill("Hlavná 68",null).text,"Hlavná 68")
    assert.equal(pill("Hlavná 68",today).text,"Hlavná 68 · Dnes 12:00 – 14:00")
    const both=pill("Hlavná 68",later)
    assert.equal(both.text,"Hlavná 68 · 28. 12. 12:00 – 14:00")
    // The filter button: a divider before it; orange and renamed only with an applied filter.
    const button=(filter)=>pill(null,filter).html.match(/<span aria-hidden="true" class="[^"]*bg-search-divider"><\/span>(<button[^>]*>)/)[1]
    assert.ok(button(null).includes(`aria-label="${strings.map.filters}"`)&&button(null).includes("text-ink")&&!button(null).includes("text-accent"))
    assert.ok(button(today).includes(`aria-label="${strings.map.filtersOn}"`)&&button(today).includes("text-accent"))
    assert.match(both.html,/class="truncate">Hlavná 68<\/span><span class="shrink-0 whitespace-pre"> · /)
})

test("time wheel with min: earlier rows are listed in grey, the value and aria agree",async()=>{
    const {default:TimeWheel}=await load("/src/components/TimeWheel.jsx")
    const {clampTime}=await load("/src/lib/timeWindow.js")
    assert.equal(clampTime("08:00","09:30"),"09:30")
    assert.equal(clampTime("10:00","09:30"),"10:00")
    assert.equal(clampTime("08:00"),"08:00")

    // A value before the minimum is shown as the minimum.
    const html=render(TimeWheel,{label:"Od",value:"08:00",min:"09:30",onChange:()=>{}})
    assert.deepEqual([...html.matchAll(/aria-valuenow="(\d+)"/g)].map((m)=>m[1]),["9","30"])
    assert.deepEqual([...html.matchAll(/aria-valuemin="(\d+)"/g)].map((m)=>m[1]),["9","30"])
    // Hours 00 to 08 and the minute 00.
    assert.equal(html.match(/text-ink-placeholder/g).length,10)
    assert.ok(!render(TimeWheel,{label:"Od",value:"08:00",onChange:()=>{}}).includes("text-ink-placeholder"))
})

test("avatar: flat colour from the normalised full name",async()=>{
    const {avatarColorClass}=await load("/src/lib/cardGradient.js")
    assert.equal(avatarColorClass("Daniel Drevený"),"bg-card-ocean-from")
    assert.equal(avatarColorClass("Jana Horváthová"),"bg-card-burgundy-from")
    assert.equal(avatarColorClass("Marek Kováč"),"bg-card-indigo-from")
    assert.equal(avatarColorClass("  daniel   DREVENÝ ".normalize("NFD")),"bg-card-ocean-from")

    const {default:Avatar}=await load("/src/components/Avatar.jsx")
    const html=render(Avatar,{firstName:"Daniel",lastName:"Drevený"})
    assert.match(html,/text-on-ink bg-card-ocean-from/)
    assert.ok(!html.includes("shadow"))
})

test("signing out clears the stored recent searches",async()=>{
    const store=new Map()
    globalThis.localStorage={
        getItem:(key)=>store.get(key)??null,
        setItem:(key,value)=>store.set(key,value),
        removeItem:(key)=>store.delete(key),
    }
    const {default:useRecentSearches,clearRecentSearches}=await load("/src/features/map/useRecentSearches.js")
    store.set("parkpoint.recentSearches",JSON.stringify([{name:"Hlavná 1",position:[21.26,48.72]}]))
    const Names=()=>createElement("p",null,useRecentSearches().recent.map((place)=>place.name).join())

    assert.equal(render(Names),"<p>Hlavná 1</p>")
    clearRecentSearches()
    assert.equal(store.size,0)
    assert.equal(render(Names),"<p></p>") // a map screen opened afterwards starts empty
})

test("Detail miesta: district only, never the street address; loading, error and a missing spot",async()=>{
    const {default:View}=await load("/src/features/spots/SpotDetailView.jsx")
    const {mockSpots}=await load("/src/api/mock/spots.js")
    const {MemoryRouter}=await import("react-router-dom")
    const {strings}=await load("/src/lib/strings.js")
    const t=strings.spotDetail
    const render=(props)=>renderToStaticMarkup(createElement(MemoryRouter,null,createElement(View,props)))
    const spot={...mockSpots[0],address:"Tajná 12"}

    const ready=render({status:"ready",spot,saved:true})
    assert.ok(ready.includes(t.detailTitle)&&ready.includes(spot.name)&&ready.includes(spot.district))
    assert.ok(!ready.includes("Tajná 12"))
    assert.ok(ready.includes(t.whenFree)&&ready.includes(t.owner)&&ready.includes(strings.map.reserve))
    assert.match(ready,/aria-pressed="true"/)

    assert.ok(render({status:"loading"}).includes(t.loading))
    assert.ok(render({status:"error"}).includes(t.loadError))
    const missing=render({status:"missing"})
    assert.ok(missing.includes(t.gone)&&!missing.includes(strings.map.reserve))
})

test("a saved card opens Detail miesta, and a spot that no longer exists is not found",async()=>{
    const {default:SavedCard}=await load("/src/features/bookings/SavedCard.jsx")
    const {getSpot}=await load("/src/api/spots.js")
    const {mockSpots}=await load("/src/api/mock/spots.js")
    const {MemoryRouter}=await import("react-router-dom")
    const html=renderToStaticMarkup(createElement(MemoryRouter,null,createElement(SavedCard,{spot:mockSpots[0]})))
    assert.ok(html.includes('href="/spots/'+mockSpots[0].id+'/detail"'))
    assert.equal(await getSpot(999999),null)
})

test("publishing needs at least one availability window",async()=>{
    const {emptyDraft,hasAvailability}=await load("/src/api/ownerSpotDraft.js")
    const {strings}=await load("/src/lib/strings.js")
    assert.equal(hasAvailability(emptyDraft),false)
    assert.equal(hasAvailability({weekly_windows:{mon:null,tue:null}}),false)
    assert.equal(hasAvailability({weekly_windows:{mon:{from:"08:00",to:"10:00"},tue:null}}),true)
    assert.equal(strings.owner.wizard.price.availabilityMissing,"Najprv nastavte dostupnosť miesta.")
})

test("the booking form has no list of taken times",async()=>{
    const {strings}=await load("/src/lib/strings.js")
    const {readFile}=await import("node:fs/promises")
    const form=await readFile(new URL("../src/features/booking/BookingForm.jsx",import.meta.url),"utf8")
    assert.equal(strings.booking.alreadyTaken,undefined)
    assert.ok(!/alreadyTaken|getBusyRanges/.test(form))
})

test("taken times are not offered to the time picker",async()=>{
    const {getBusyRanges,getFreeIntervals}=await load("/src/api/availability.js")
    const {mockSpots}=await load("/src/api/mock/spots.js")
    const {APP_NOW}=await load("/src/api/clock.js")
    const {localDate,sevenDays}=await load("/src/lib/formatDate.js")
    let checked=0
    for(const spot of mockSpots) for(const {date} of sevenDays(localDate(APP_NOW))){
        for(const [from,to] of getBusyRanges(spot,date)){
            checked++
            assert.ok(getFreeIntervals(spot,date,APP_NOW).every(([a,b])=>b<=from||a>=to))
        }
    }
    assert.ok(checked>0)
})

test("other date button: black only for a date outside the seven days",async()=>{
    const {default:DatePopover}=await load("/src/features/booking/DatePopover.jsx")
    const {strings}=await load("/src/lib/strings.js")
    const button=(value)=>render(DatePopover,{value,today:"2026-12-27",dayState:()=>"free",onChange:()=>{}})

    // The seventh day is still inside.
    const inside=button("2027-01-02")
    assert.ok(inside.includes("bg-surface-button")&&!inside.includes("bg-ink ")&&!inside.includes("aria-label"))

    const outside=button("2027-01-03")
    assert.ok(outside.includes("bg-ink text-on-ink")&&!outside.includes("bg-surface-button"))
    assert.ok(outside.includes(strings.booking.otherDate+", vybraný nedeľa 3. 1."))
})

test("free cancellation: the day stands before the time, today has no day",async()=>{
    const {freeCancelText}=await load("/src/lib/freeCancel.js")
    const text=(start)=>freeCancelText(start,"2026-12-27T08:00:00+01:00")
    assert.equal(text("2026-12-27T10:30:00+01:00"),"Zadarmo zrušíte do 09:30")
    assert.equal(text("2026-12-28T17:00:00+01:00"),"Zadarmo zrušíte do zajtra 16:00")
    assert.equal(text("2026-12-31T09:30:00+01:00"),"Zadarmo zrušíte do štv 31. 12. 08:30")
    assert.equal(text("2026-12-27T08:30:00+01:00"),null)
})

test("no location permission: the card has the icon panel, both texts and no button",async()=>{
    const {default:RecommendedSpots}=await load("/src/features/map/RecommendedSpots.jsx")
    const {strings}=await load("/src/lib/strings.js")
    const html=render(RecommendedSpots,{status:"denied"})

    assert.match(html,/w-28[^"]*bg-surface-muted"><svg[^>]*aria-hidden="true"/)
    assert.ok(html.includes(strings.map.locationOff)&&html.includes(strings.map.locationOffHint))
    assert.ok(!html.includes("<button"))
})

test("day strip: one hidden black copy, gone when the date is outside the seven days",async()=>{
    const {default:DayStrip}=await load("/src/features/spots/DayStrip.jsx")
    const {sevenDays}=await load("/src/lib/formatDate.js")
    const days=sevenDays("2026-12-14").map((day)=>({...day,available:true,info:""}))
    const strip=(selected)=>render(DayStrip,{days,selected,onSelect:()=>{},label:"Dni"})
    const copy=(html)=>html.match(/<div aria-hidden="true"[^>]*>/)[0]

    const inside=strip("2026-12-16")
    assert.equal(inside.match(/aria-pressed="true"/g).length,1)
    assert.match(inside,/aria-pressed="true" aria-label="[^"]*16\. 12\./)
    assert.ok(copy(inside).includes("opacity-100")&&copy(inside).includes("calc(2 * "))

    const outside=strip("2026-12-31")
    assert.ok(!outside.includes('aria-pressed="true"')&&copy(outside).includes("opacity-0"))
})

test("edit price: the recommendation card only while the price differs",async()=>{
    const {default:Page}=await load("/src/pages/OwnerSpotPricePage.jsx")
    const {getOwnerSpots,getRecommendedPrice,updateOwnerSpot}=await load("/src/api/ownerSpots.js")
    const {strings}=await load("/src/lib/strings.js")
    const spot=getOwnerSpots()[0]
    const screen=()=>renderToStaticMarkup(createElement(MemoryRouter,{initialEntries:["/s/"+spot.id]},
        createElement(Routes,null,createElement(Route,{path:"/s/:id",element:createElement(Page)}))))
    const use=">"+strings.owner.priceScreen.use+"</button>"

    await updateOwnerSpot(spot.id,{price:getRecommendedPrice(spot)+0.5})
    assert.ok(screen().includes(use))
    // The same price with a rounding error.
    await updateOwnerSpot(spot.id,{price:getRecommendedPrice(spot)+0.000001})
    assert.ok(!screen().includes(use))
})
