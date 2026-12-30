import BottomSheet from "../../components/BottomSheet";
import { strings } from "../../lib/strings";
import { DefaultPreview, SatellitePreview } from "./MapTypePreviews";

const t=strings.map

const options=[
    {value:"default",label:t.typeDefault,Preview:DefaultPreview},
    {value:"satellite",label:t.typeSatellite,Preview:SatellitePreview},
]

// "Typ mapy": two big radio options. Native radio inputs give the arrow keys and the screen reader wording for free.
export default function MapTypeSheet({value,onChange,onClosing,onClose}){
    return(
        <BottomSheet coverNav overMap handle title={t.type} onClosing={onClosing} onClose={onClose}>
            <div role="radiogroup" aria-label={t.type} className="grid grid-cols-2 gap-3">
                {options.map(({value:option,label,Preview})=>{
                    const checked=option===value
                    return(
                        <label key={option} className="press press-picture flex cursor-pointer flex-col items-center gap-2 rounded-md py-2 has-focus-visible:outline-2 has-focus-visible:outline-ink">
                            {/* Only the checked radio is in the Tab order; the arrows reach the other one. */}
                            <input type="radio" name="map-type" value={option} checked={checked} tabIndex={checked?0:-1} onChange={()=>onChange(option)} className="sr-only"/>
                            <span className={"flex size-22 overflow-hidden rounded-preview border border-border "+(checked?"outline-2 outline-offset-2 outline-ink":"")}>
                                <Preview/>
                            </span>
                            <span className={"text-body-sm "+(checked?"font-bold":"")}>{label}</span>
                        </label>
                    )
                })}
            </div>
        </BottomSheet>
    )
}
