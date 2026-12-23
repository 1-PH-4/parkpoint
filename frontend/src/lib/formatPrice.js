const formatter = new Intl.NumberFormat('sk-SK', {
    style: 'currency',
    currency: 'EUR'
});

export function formatPrice(price){
    return formatter.format(price);
}


// Number only ("0,90"), for the places where the unit ("€ / hod") is written next to it in a smaller style.
const amountFormatter = new Intl.NumberFormat("sk-SK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

export function formatAmount(price){
    return amountFormatter.format(price);
}
