// What the user types is shaped as it is typed: digits only, number in groups of four, expiry as MM/RR.
export const formatNumber=(text)=>text.replace(/\D/g,"").slice(0,16).replace(/(\d{4})(?=\d)/g,"$1 ")
export const formatExpiry=(text)=>{
    const digits=text.replace(/\D/g,"").slice(0,4)
    return digits.length>2?digits.slice(0,2)+"/"+digits.slice(2):digits
}
export const formatCvv=(text)=>text.replace(/\D/g,"").slice(0,4)
