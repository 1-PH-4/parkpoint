import { pickCardGradient } from "../lib/cardGradient";
import { MOCK_NOW } from "./mock/now";
import { mockPaymentMethods, mockPaymentMethodsMode } from "./mock/paymentMethods";
import { simulateSave } from "./ownerSave";

// The customer's saved payment methods: one store for Platobné metódy and for the booking summary (it shows the default one).
// The store keeps ONLY brand, last four digits and expiry. The full card number and the CVV never enter it.
// shortcut: in memory and mock only, lost on reload; becomes the Stripe customer's payment methods with the backend.
// Same pattern as vehicles.js: a module variable, a set of listeners, a NEW array on every change.
// Card numbers have exactly 16 digits (the prototype accepts no other length). Rules: exactly one default method, the first added is the default, deleting the default makes the first remaining one the default.
let methods=mockPaymentMethodsMode==="empty"?[]:mockPaymentMethods
const listeners=new Set()
const emit=()=>listeners.forEach((listener)=>listener())

export const getPaymentMethodList=()=>methods
// The default method (the booking summary pays with it), or undefined when there is none.
export const getDefaultPaymentMethod=()=>methods.find((method)=>method.is_default)

export function subscribePaymentMethods(listener){
    listeners.add(listener)
    return()=>listeners.delete(listener)
}

// The first load of the list: the screen shows its loading and error states from it.
export async function getPaymentMethods(signal){
    await Promise.resolve()
    signal.throwIfAborted()
    if(mockPaymentMethodsMode==="error") throw new Error("Mock payment methods request failed")
    return methods
}

// The card brand from the first digits: Visa 4, Mastercard 51-55 and 2221-2720, American Express 34 and 37, Discover 6011 and 65.
// Any other number gives "other". The result is a key; the name shown on screen comes from strings.js.
export function brandFromNumber(digits){
    const first2=Number(digits.slice(0,2))
    const first4=Number(digits.slice(0,4))
    if(digits.startsWith("4")) return "visa"
    if((first2>=51&&first2<=55)||(first4>=2221&&first4<=2720)) return "mastercard"
    if(first2===34||first2===37) return "amex"
    if(digits.startsWith("6011")||first2===65) return "discover"
    return "other"
}

// The prototype shows only two brands. A number that starts like Visa or Mastercard keeps that brand; any other number
// (the team types made-up numbers) gets one of the two at random, so the cards in the list look like real ones.
function visaOrMastercard(digits){
    const brand=brandFromNumber(digits)
    if(brand==="visa"||brand==="mastercard") return brand
    return Math.random()<0.5?"visa":"mastercard"
}

// Luhn check: from the right, double every second digit (subtract 9 when it passes 9); the sum must end in 0.
function luhn(digits){
    let sum=0
    for(let i=0;i<digits.length;i++){
        let n=Number(digits[digits.length-1-i])
        if(i%2===1){
            n*=2
            if(n>9) n-=9
        }
        sum+=n
    }
    return sum%10===0
}

// The rules of the add-a-card form. Returns {field:code} for every wrong field; an empty object means valid.
// A card is valid up to the end of its expiry month, judged by the mock clock.
export function validateCard(fields){
    const errors={}
    const digits=fields.number.replace(/\s/g,"")
    if(!/^\d{16}$/.test(digits)||!luhn(digits)) errors.number="invalid"
    const match=/^(0[1-9]|1[0-2])\/(\d{2})$/.exec(fields.expiry)
    const now=new Date(MOCK_NOW)
    if(!match||2000+Number(match[2])<now.getFullYear()||(2000+Number(match[2])===now.getFullYear()&&Number(match[1])<now.getMonth()+1)) errors.expiry="invalid"
    if(!/^\d{3,4}$/.test(fields.cvv)) errors.cvv="invalid"
    if(!fields.name.trim()) errors.name="required"
    return errors
}

// Check the card fields and keep only brand, last four digits and expiry.
// shortcut: raw card fields exist only in the prototype; the real app uses Stripe Elements and never touches card numbers.
// This function is the only place that reads them: nothing of the number (apart from the last four digits), the CVV or the
// name is stored, logged or returned. A failed save (mockOwnerSaveMode) throws and changes nothing.
export async function addPaymentMethod(fields){
    if(Object.keys(validateCard(fields)).length) throw Object.assign(new Error("Invalid card"),{code:"invalid"})
    const digits=fields.number.replace(/\s/g,"")
    const kept={
        brand:visaOrMastercard(digits),
        last4:digits.slice(-4),
        expiry:fields.expiry,
    }
    await simulateSave()
    methods=[
        ...methods,
        {
            id:Math.max(0,...methods.map((method)=>method.id))+1,
            ...kept,
            card_gradient:pickCardGradient(methods.map((method)=>method.card_gradient)),
            is_default:methods.length===0,
        },
    ]
    emit()
}

export function setDefaultPaymentMethod(id){
    methods=methods.map((method)=>({...method,is_default:method.id===id}))
    emit()
}

export function deletePaymentMethod(id){
    const removed=methods.find((method)=>method.id===id)
    if(!removed) return
    methods=methods.filter((method)=>method!==removed)
    if(removed.is_default&&methods.length) methods=methods.map((method,index)=>({...method,is_default:index===0}))
    emit()
}
