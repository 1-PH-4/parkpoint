import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import Input from "../../components/Input";
import SegmentedControl from "../../components/SegmentedControl";
import { strings } from "../../lib/strings";

const typeOptions=[
    {value:"outdoor",label:strings.filters.outdoor},
    {value:"covered",label:strings.filters.covered},
]

// Look-only until the date and time picker sheets exist (design.md, Open question 20).
function PickerField({label,value}){
    return(
        <div className="flex min-w-0 flex-col gap-2">
            <span className="text-label">{label}</span>
            <button type="button" aria-label={label+": "+value} className="flex h-12 items-center rounded-md border border-border-control bg-surface px-4 text-body shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                {value}
            </button>
        </div>
    )
}

export default function FilterSheet({filters,onClose}){
    const {draft,update,apply}=filters
    const text=strings.filters

    return(
        <BottomSheet handle title={text.title} onClose={onClose}>
            {(close)=>(
            <>
            {/* No section headings: every field has its own label (design.md, Filtre).
                The vehicle height field is hidden here; its value stays in useFilters until the team decides. */}
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <PickerField label={text.date} value={text.today}/>
                    <div className="grid grid-cols-2 gap-3">
                        <PickerField label={text.from} value={draft.from}/>
                        <PickerField label={text.to} value={draft.to}/>
                    </div>
                </div>
                <Input label={text.price} suffix={text.currency} inputMode="decimal" value={draft.priceMax} onChange={(value)=>update("priceMax",value)}/>
                <SegmentedControl label={text.type} options={typeOptions} value={draft.type} onChange={(value)=>update("type",value)}/>
            </div>
            {/* The last element of the body: it scrolls with the fields and is not pinned. */}
            <div className="mt-4 flex flex-col">
                <Button onClick={()=>{apply();close()}}>{strings.map.applyFilters}</Button>
            </div>
            </>
            )}
        </BottomSheet>
    )
}
