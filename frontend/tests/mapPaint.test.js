import assert from "node:assert/strict"
import { test } from "node:test"

import { paint, repaint } from "../src/features/map/mapPaint.js"

test("map: a theme change repaints every painted layer",()=>{
    const set={}
    const map={setPaintProperty:(id,property,value)=>{set[id+" "+property]=value}}
    const light={water:"blue",urban:"white",rock:"grey"}
    const dark={water:"navy",urban:"black",rock:"slate"}

    repaint(map,dark) // nothing painted yet
    paint(map,light,"water","fill-color",(colors)=>colors.water)
    paint(map,light,"land","fill-color",(colors)=>["match",["get","class"],"quarry",colors.rock,colors.urban])
    const first=structuredClone(set)

    repaint(map,dark)
    assert.equal(set["water fill-color"],"navy")
    assert.deepEqual(set["land fill-color"],["match",["get","class"],"quarry","slate","black"])

    repaint(map,light)
    assert.deepEqual(set,first)
    assert.deepEqual(set["water fill-color-transition"],{duration:0}) // no 300 ms fade
})
