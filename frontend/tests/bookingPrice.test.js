import assert from "node:assert/strict"
import { test } from "node:test"

import { calcPrice } from "../src/lib/bookingPrice.js"

// The same table as backend/app/tests/test_pricing.py: change both together, so the price the customer sees is the price the
// server charges. [hourly price in cents, minutes, base, fee, total, vat], all in cents. The fee is 12 %, VAT 23 % inside the
// total (the server does not compute VAT). Several cases are an exact half cent, which floats could round either way.
const cases=[
    [15,10,3,0,3,1], // 2.5 cents
    [30,10,5,1,6,1],
    [224,30,112,13,125,23],
    [3,10,1,0,1,0], // 0.5 cent
    [125,30,63,8,71,13], // 62.5 cents
    [250,60,250,30,280,52], // the 0,30 € fee of the mockup
    [199,90,299,36,335,63], // 298.5 cents
    [105,30,53,6,59,11], // 52.5 cents
    [350,150,875,105,980,183],
    [1,30,1,0,1,0], // 0.5 cent
    [200,240,800,96,896,168], // 01:00-04:00 on 31. 10. 2027: 4 real hours (the clocks go back)
    [200,120,400,48,448,84], // 01:00-04:00 on 28. 3. 2027: 2 real hours (the clocks go forward)
]

test("booking price: whole cents, the same as the server",()=>{
    for(const [price,minutes,base,fee,total,vat] of cases){
        const result=calcPrice(price/100,minutes)
        assert.deepEqual(
            [result.base,result.fee,result.total,result.vat],
            [base/100,fee/100,total/100,vat/100],
            price+" cents/h, "+minutes+" min",
        )
        assert.equal(result.hours,minutes/60)
    }
})

test("booking price: an empty booking costs nothing",()=>{
    assert.deepEqual(calcPrice(2.5,0),{hours:0,base:0,fee:0,total:0,vat:0})
})
