import { useRef } from "react";
import { CameraRegular } from "@fluentui/react-icons";

import CarIcon from "../../components/CarIcon";
import Input from "../../components/Input";
import { MAX_YEAR, MIN_YEAR } from "../../api/vehicles";
import { cardGradientClass } from "../../lib/cardGradient";
import { strings } from "../../lib/strings";

const t=strings.vehicles

// The photo with "Zmeniť fotku", then the fields in one card (8c). The draft belongs to the page; `errors` is {field:code}
// from validateVehicle; `onPhoto` gets the File the user picked (the page makes the object URL and releases the old one).
export default function VehicleForm({draft,errors,onChange,onPhoto}){
    const fileRef=useRef(null)
    const field=(name,message)=>({value:draft[name],onChange:(value)=>onChange({...draft,[name]:value}),error:errors[name]?message:undefined})
    const yearMessage=t.errors.year.replace("{min}",MIN_YEAR).replace("{max}",MAX_YEAR)

    return(
        <div className="flex flex-col gap-3.5 p-4">
            <article className={"relative h-45 overflow-hidden rounded-photo text-on-ink shadow-card "+(draft.photo?"bg-surface-sunken":cardGradientClass(draft.card_gradient))}>
                {draft.photo
                    ?<img src={draft.photo} alt="" className="size-full object-cover"/>
                    :<CarIcon size={64} aria-hidden="true" className="absolute inset-0 m-auto opacity-70"/>}
                <div aria-hidden="true" className="absolute inset-0 bg-photo-fade-card"/>
                <button
                    type="button"
                    onClick={()=>fileRef.current.click()}
                    className="absolute right-3 bottom-3 flex h-9 items-center gap-1.5 rounded-full bg-surface pr-3.5 pl-3 text-label text-ink shadow-photo-button active:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    <CameraRegular fontSize={18} aria-hidden="true"/>
                    {t.changePhoto}
                </button>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    tabIndex={-1}
                    aria-hidden="true"
                    className="hidden"
                    onChange={(event)=>{
                        const file=event.target.files[0]
                        event.target.value=""
                        if(file&&file.type.startsWith("image/")) onPhoto(file)
                    }}
                />
            </article>
            <section className="flex flex-col gap-3.5 rounded-lg border border-border bg-surface p-4 shadow-card">
                <div className="grid grid-cols-2 items-start gap-3">
                    <Input label={t.brand} {...field("brand",t.errors.brand)}/>
                    <Input label={t.model} {...field("model",t.errors.model)}/>
                </div>
                <Input label={t.plate} {...field("plate",t.errors.plate)} onChange={(value)=>onChange({...draft,plate:value.toUpperCase()})}/>
                <div className="grid grid-cols-2 items-start gap-3">
                    <Input label={t.color} {...field("color")}/>
                    <Input label={t.year} inputMode="numeric" maxLength={4} {...field("year",yearMessage)}/>
                </div>
            </section>
        </div>
    )
}
