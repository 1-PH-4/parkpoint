import Input from "../../components/Input";
import { strings } from "../../lib/strings";
import { formatCvv, formatExpiry, formatNumber } from "./cardFormat";
import { brandLogos } from "./brandLogos";

const t=strings.payments

// "Pridať platobnú kartu" (9c): the card fields in one card. The draft belongs to the page.
// shortcut: raw card fields exist only in the prototype; the real app uses Stripe Elements and never touches card numbers.
export default function CardForm({draft,errors,onChange}){
    const set=(name,format)=>({value:draft[name],onChange:(value)=>onChange({...draft,[name]:format?format(value):value})})
    return(
        <div className="flex flex-col gap-3 p-4">
            <h2 className="text-heading">{t.detailsTitle}</h2>
            <div className="flex flex-col gap-3.5 rounded-md bg-surface p-4 shadow-group">
                <Input
                    label={t.number}
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder={t.numberPlaceholder}
                    maxLength={19}
                    error={errors.number?t.errors.number:undefined}
                    suffix={<span className="-m-1 flex items-center gap-2 rounded-xs bg-fixed-white p-1"><img src={brandLogos.visa.src} alt="" className="h-3 w-auto"/><img src={brandLogos.mastercard.src} alt="" className="h-5 w-auto"/></span>}
                    {...set("number",formatNumber)}
                />
                <div className="grid grid-cols-2 items-start gap-3">
                    <Input label={t.expiry} inputMode="numeric" autoComplete="cc-exp" placeholder={t.expiryPlaceholder} maxLength={5} error={errors.expiry?t.errors.expiry:undefined} {...set("expiry",formatExpiry)}/>
                    <Input label={t.cvv} type="password" inputMode="numeric" autoComplete="off" placeholder={t.cvvPlaceholder} maxLength={4} {...set("cvv",formatCvv)}/>
                </div>
                <Input label={t.name} autoComplete="cc-name" placeholder={t.namePlaceholder} {...set("name")}/>
            </div>
        </div>
    )
}
