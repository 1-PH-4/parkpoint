import { setAppearance } from "../../api/appearance";
import useAppearance from "../../hooks/useAppearance";
import { strings } from "../../lib/strings";
import ThemePreview from "./ThemePreview";

const t=strings.settings

// Vzhľad (7g): three radio options. Native radio inputs give the arrow keys and the screen reader wording for free.
export default function AppearancePicker(){
    const value=useAppearance()
    return(
        <div role="radiogroup" aria-label={t.appearance} className="flex justify-between gap-3 rounded-lg border border-border bg-surface px-4 pt-4.5 pb-4 shadow-card">
            {Object.entries(t.themes).map(([theme,label])=>{
                const checked=theme===value
                return(
                    <label key={theme} className="press flex w-25 min-w-0 cursor-pointer flex-col items-center rounded-md has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-ink">
                        <input type="radio" name="appearance" value={theme} checked={checked} onChange={()=>setAppearance(theme)} className="sr-only"/>
                        <span className={"block w-full overflow-hidden rounded-preview "+(checked?"outline-2 outline-offset-2 outline-accent":"border border-border")}>
                            <ThemePreview theme={theme}/>
                        </span>
                        <span className="mt-3.5 text-segment">{label}</span>
                        <span aria-hidden="true" className={"mt-2 flex size-5 items-center justify-center rounded-full border-2 "+(checked?"border-accent":"border-border-strong")}>
                            {checked&&<span className="size-2.5 rounded-full bg-accent"/>}
                        </span>
                    </label>
                )
            })}
        </div>
    )
}
