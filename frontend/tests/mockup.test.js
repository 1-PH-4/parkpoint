// Run with `npm test`. Vite loads the .jsx files, React renders them to a string: no extra dependency.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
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
    // Hours 00 to 08 and the minutes 00, 10 and 20.
    assert.equal(html.match(/text-ink-placeholder/g).length,12)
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
    assert.ok(inside.includes("bg-surface-button")&&!inside.includes("bg-ink-fill ")&&!inside.includes("aria-label"))

    const outside=button("2027-01-03")
    assert.ok(outside.includes("bg-ink-fill text-on-ink")&&!outside.includes("bg-surface-button"))
    assert.ok(outside.includes(strings.booking.otherDate+", vybraný nedeľa 3. 1."))
})

test("term length: real minutes, also across midnight and on the nights the clocks change",async()=>{
    const {termMinutes}=await load("/src/lib/formatDate.js")
    assert.equal(termMinutes("2026-12-14",60,240),180)
    assert.equal(termMinutes("2026-12-14",1410,1470),60) // 23:30 to 00:30 of the next day
    assert.equal(termMinutes("2027-10-31",60,240),240) // the clocks go back: 4 real hours
    assert.equal(termMinutes("2027-03-28",60,240),120) // the clocks go forward: 2 real hours
    assert.equal(termMinutes("2027-10-30",1380,1680),360) // Saturday 23:00 to Sunday 04:00, across the change
})

test("free cancellation: the day stands before the time, today has no day",async()=>{
    const {freeCancelText}=await load("/src/lib/freeCancel.js")
    const text=(start)=>freeCancelText(start,"2026-12-27T08:00:00+01:00")
    assert.equal(text("2026-12-27T10:30:00+01:00"),"Zadarmo zrušíte do 09:30")
    assert.equal(text("2026-12-28T17:00:00+01:00"),"Zadarmo zrušíte do zajtra 16:00")
    assert.equal(text("2026-12-31T09:30:00+01:00"),"Zadarmo zrušíte do štv 31. 12. 08:30")
    assert.equal(text("2026-12-27T08:30:00+01:00"),null)
    // Exactly 60 minutes before the start it is no longer free, the same boundary as the server.
    assert.equal(text("2026-12-27T09:00:00+01:00"),null)
    assert.equal(text("2026-12-27T09:01:00+01:00"),"Zadarmo zrušíte do 08:01")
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

test("edit price: the recommendation is always shown, \"Použiť\" is off at the recommended price",async()=>{
    const {default:Page}=await load("/src/pages/OwnerSpotPricePage.jsx")
    const {getOwnerSpots,getRecommendedPrice,updateOwnerSpot}=await load("/src/api/ownerSpots.js")
    const {strings}=await load("/src/lib/strings.js")
    const spot=getOwnerSpots()[0]
    const screen=()=>renderToStaticMarkup(createElement(MemoryRouter,{initialEntries:["/s/"+spot.id]},
        createElement(Routes,null,createElement(Route,{path:"/s/:id",element:createElement(Page)}))))
    // The opening tag of "Použiť".
    const use=()=>screen().match(new RegExp("<button[^>]*>(?="+strings.owner.priceScreen.use+"</button>)"))[0]

    await updateOwnerSpot(spot.id,{price:getRecommendedPrice(spot)+0.5})
    assert.ok(use().includes('aria-disabled="false"'))
    // The same price with a rounding error.
    await updateOwnerSpot(spot.id,{price:getRecommendedPrice(spot)+0.000001})
    assert.ok(use().includes('aria-disabled="true"'))
})

test("10-minute times: default start, a passing start, the buffer and short gaps",async()=>{
    const {nextStart,followClock}=await load("/src/features/map/useFilters.js")
    const {freeIntervals}=await load("/src/lib/timeRules.js")
    const {isLongEnough}=await load("/src/lib/timeWindow.js")
    const at=(minutes)=>({date:"2026-12-14",minutes})

    assert.deepEqual(nextStart(at(9*60+11)),{date:"2026-12-14",from:"09:20"})
    assert.deepEqual(nextStart(at(23*60+55)),{date:"2026-12-15",from:"00:00"})
    const draft={date:"2026-12-14",from:"09:20",to:"12:20"}
    assert.equal(followClock(draft,at(9*60+19)),draft)
    assert.deepEqual(followClock(draft,at(9*60+20)),{date:"2026-12-14",from:"09:30",to:"12:30"})

    // 11:30 to 12:00 takes 11:20 to 12:10; no buffer at the edges of the window 09:00 to 17:00.
    assert.deepEqual(freeIntervals([[540,1020]],[[690,720]]),[[540,680],[730,1020]])
    // A reservation at the start of the window, then one that leaves a 20-minute gap after it.
    assert.deepEqual(freeIntervals([[540,1020]],[[540,600],[640,700]]),[[710,1020]])
    // A gap of exactly 30 minutes stays.
    assert.deepEqual(freeIntervals([[540,1020]],[[540,600],[650,700]]),[[610,640],[710,1020]])

    assert.ok(isLongEnough({from:"09:00",to:"09:30"})&&isLongEnough({from:"23:50",to:"00:20"}))
    assert.ok(!isLongEnough({from:"09:00",to:"09:20"})&&!isLongEnough({from:"09:00",to:"09:00"}))
})

test("10-minute times: midnight, offered starts and ends, blocks, earliest and refused owner windows",async()=>{
    const {getFreeIntervals,bookableStarts,bookableEnds}=await load("/src/api/availability.js")
    const {mockSpotCalendar}=await load("/src/api/mock/spotCalendar.js")
    const {freeIntervals}=await load("/src/lib/timeRules.js")
    const {replaceWeeklySchedule}=await load("/src/api/ownerAvailability.js")

    // Tuesday 20:00 to 02:00; a reservation and a block on Wednesday, both past midnight.
    mockSpotCalendar[999]={one_off_windows:[],reservations:[{date:"2026-12-16",from:"00:00",to:"01:00"}],blocks:[]}
    const spot={id:999,weekly_windows:{tue:{from:"20:00",to:"02:00"}}}
    const free=()=>getFreeIntervals(spot,"2026-12-15","2026-12-14T09:11:00+01:00")
    assert.deepEqual(free(),[[1200,1430],[1510,1560]]) // stops at 23:50, resumes at 01:10
    mockSpotCalendar[999].blocks.push({date:"2026-12-16",from:"01:30",to:"02:00"})
    assert.deepEqual(free(),[[1200,1430]]) // the 20 minutes left before the block are too short
    delete mockSpotCalendar[999]

    assert.deepEqual(bookableStarts([[545,600]]),[550,560,570])
    assert.deepEqual(bookableEnds([[540,600]],540),[570,580,590,600])
    // A block takes no buffer; nothing before `earliest` counts.
    assert.deepEqual(freeIntervals([[540,1020]],[],[[600,660]],560),[[560,600],[660,1020]])

    const save=(from,to)=>replaceWeeklySchedule(999,[{day:"mon",from,to}])
    await assert.rejects(save("09:05","10:00"),{reason:"invalid_window"})
    await assert.rejects(save("09:00","09:20"),{reason:"invalid_window"})
    await save("09:10","09:40")
})

test("booking timeline: move and resize keep 30 minutes and never cross an occupied time",async()=>{
    const {changeTerm,stepTerm,moveTo,fitTerm,occupiedRanges}=await load("/src/lib/timeline.js")
    // Window 17:00 to 21:00, occupied 18:00 to 19:00.
    const free=[[1020,1080],[1140,1260]]
    const term={from:1030,to:1060}
    assert.deepEqual(occupiedRanges([[1020,1260]],free),[[1080,1140]])
    assert.deepEqual(changeTerm(free,term,"move",500),{from:1050,to:1080})
    assert.deepEqual(changeTerm(free,term,"move",-500),{from:1020,to:1050})
    assert.deepEqual(changeTerm(free,term,"start",500),term) // already 30 minutes
    assert.deepEqual(changeTerm(free,term,"start",-500),{from:1020,to:1060})
    assert.deepEqual(changeTerm(free,term,"end",500),{from:1030,to:1080})
    assert.deepEqual(changeTerm(free,term,"end",-500),term)

    // A tap: into another free interval, shortened to it, never on an occupied time.
    assert.deepEqual(moveTo(free,term,1256),{from:1230,to:1260})
    assert.deepEqual(moveTo(free,{from:1140,to:1260},1025),{from:1020,to:1080})
    assert.equal(moveTo(free,term,1100),null)

    // The keyboard: at the edge of a free interval an arrow jumps to the next or previous one, keeping the length.
    assert.deepEqual(stepTerm(free,term,"move",10),{from:1040,to:1070})
    assert.deepEqual(stepTerm(free,{from:1050,to:1080},"end",10),{from:1140,to:1170})
    assert.deepEqual(stepTerm(free,{from:1140,to:1170},"start",-10),{from:1050,to:1080})
    // Only the 30 minute minimum blocks these: no jump.
    assert.deepEqual(stepTerm(free,{from:1140,to:1170},"end",-10),{from:1140,to:1170})
    assert.deepEqual(stepTerm(free,{from:1020,to:1050},"start",10),{from:1020,to:1050})
    assert.deepEqual(stepTerm(free,{from:1020,to:1050},"start",-10),{from:1020,to:1050}) // nothing before

    // A free interval after midnight cannot be reached on this date, so it is not drawn as free.
    assert.deepEqual(occupiedRanges([[1380,1620]],[[1380,1430],[1510,1620]]),[[1430,1620]])

    // A term that still fits stays; a passed start moves on to where the length fits.
    assert.deepEqual(fitTerm(free,term),term)
    assert.deepEqual(fitTerm([[1060,1080],[1140,1260]],term),{from:1140,to:1170})

    // Over midnight: the end may pass 1440, the start may not.
    const night=[[1380,1560]]
    assert.deepEqual(changeTerm(night,{from:1400,to:1430},"move",500),{from:1430,to:1460})
    assert.equal(changeTerm(night,{from:1400,to:1500},"start",500).from,1430)
})

test("owner timeline: axis across midnight, buffers, reservation state, shortened surname",async()=>{
    const {daySegments,axisLayout,bufferStrips,minutesFrom,reservationState}=await load("/src/lib/dayAxis.js")
    const {ownerCustomer}=await load("/src/api/ownerReservations.js")
    // 22:00 to 01:00 seen from the next day starts yesterday.
    assert.equal(minutesFrom("2026-12-17","2026-12-16T22:00:00+01:00"),-120)

    // 17:00 to 02:00: one long segment on its day, the 00:00 to 02:00 tail and a second window on the next.
    const night=[[1020,1560]]
    assert.deepEqual(daySegments(night,[],[[1320,1500]]),night)
    const next=daySegments([[1020,1140]],night,[[-120,60]])
    assert.deepEqual(next,[[0,120],[1020,1140]])
    assert.equal(axisLayout(next).hourPx,96) // 4 hours in total
    assert.equal(axisLayout(night).hourPx,64)
    assert.equal(axisLayout(next).y(1020),2*96+50)
    // A reservation outside every window still gets its place.
    assert.deepEqual(daySegments([],[],[[600,660]]),[[600,660]])

    // Ten minutes on both sides, never outside a segment, a shared strip once.
    assert.deepEqual(bufferStrips([[600,660],[670,720]],[[600,780]]),[[660,670],[720,730]])

    const r={starts_at:"2026-12-14T09:00:00+01:00",ends_at:"2026-12-14T10:30:00+01:00"}
    assert.equal(reservationState(r,"2026-12-14T08:59:00+01:00"),"next")
    assert.equal(reservationState(r,"2026-12-14T09:11:00+01:00"),"live")
    assert.equal(reservationState(r,"2026-12-14T10:30:00+01:00"),"done")

    const server={first_name:"Jana",last_name:"Horváthová",phone:"+421 900 234 567",avatar_color:"burgundy"}
    const seen=ownerCustomer(server,r.ends_at,"2027-01-13T10:29:00+01:00")
    assert.deepEqual(seen,{first_name:"Jana",last_initial:"H",avatar_color:"burgundy",phone:server.phone})
    assert.equal(ownerCustomer(server,r.ends_at,"2027-01-13T10:30:00+01:00").phone,null)
})

test("booking timeline: no windows left today gives [] and the time screen still renders",async()=>{
    const {getAxisWindows}=await load("/src/api/availability.js")
    const {default:TimeScreen}=await load("/src/features/booking/TimeScreen.jsx")
    const spot={id:998,price:2,weekly_windows:{mon:{from:"08:00",to:"10:00"}}}
    const axisWindows=getAxisWindows(spot,"2026-12-14","2026-12-14T10:00:00+01:00")
    assert.deepEqual(axisWindows,[])

    const booking={term:{date:"2026-12-14",from:540,to:600},intervals:[],axisWindows,tick:()=>{}}
    const Layout=()=>createElement(Outlet,{context:{spot,booking,online:true,askTimeFocus:()=>{}}})
    assert.doesNotThrow(()=>renderToStaticMarkup(createElement(MemoryRouter,null,createElement(Routes,null,
        createElement(Route,{element:createElement(Layout)},createElement(Route,{path:"/",element:createElement(TimeScreen)}))))))
})
