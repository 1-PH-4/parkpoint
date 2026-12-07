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

function Section({title,children}){
    return(
        <section className="flex flex-col gap-2">
            <h3 className="text-heading">{title}</h3>
            {children}
        </section>
    )
}

export default function FilterSheet({filters,onClose}){
    const {draft,update,apply}=filters
    const text=strings.filters

    return(
        <BottomSheet handle title={strings.map.filters} onClose={onClose}>
            <div className="flex flex-col gap-6">
                <Section title={text.term}>
                    <PickerField label={text.date} value={text.today}/>
                    <div className="grid grid-cols-2 gap-3">
                        <PickerField label={text.from} value={draft.from}/>
                        <PickerField label={text.to} value={draft.to}/>
                    </div>
                </Section>
                <Section title={text.price}>
                    <div className="grid grid-cols-2 gap-2">
                        <Input label={text.from} suffix={text.currency} inputMode="decimal" value={draft.priceFrom} onChange={(value)=>update("priceFrom",value)}/>
                        <Input label={text.to} suffix={text.currency} inputMode="decimal" value={draft.priceTo} onChange={(value)=>update("priceTo",value)}/>
                    </div>
                </Section>
                <Section title={text.type}>
                    <SegmentedControl label={text.type} options={typeOptions} value={draft.type} onChange={(value)=>update("type",value)}/>
                </Section>
                <Section title={text.height}>
                    {/* The section heading is the visible label, so the field has only an aria label. */}
                    <div className="grid grid-cols-2 gap-3">
                        <Input ariaLabel={text.height} suffix={text.meters} inputMode="decimal" value={draft.height} onChange={(value)=>update("height",value)}/>
                    </div>
                </Section>
            </div>
            <div className="mt-4 flex flex-col">
                <Button onClick={()=>{apply();onClose()}}>{strings.map.applyFilters}</Button>
            </div>
        </BottomSheet>
    )
}
