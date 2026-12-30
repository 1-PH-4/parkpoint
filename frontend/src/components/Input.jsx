import { useId } from "react";

// Text field from design.md, with an optional label above and unit at the right.
// Focus draws a 2px edge: the border grows by 1px while the padding shrinks by 1px, so the content does not move.
// `error` (a text) turns the edge red and shows the text under the field (11h). The text sits outside the <label>,
// otherwise it would become part of the field's accessible name.
// `type` and `autoComplete` are for special fields (a masked CVV, card fields the browser may fill in).
// `trailing` is a control inside the box at the right (the eye of a password). It sits inside the <label>, so pass
// `ariaLabel` with it, otherwise its name becomes part of the field's name.
// `onBlur` is called when the user leaves the field (a form uses it to show an error only after the field was visited).
export default function Input({label,ariaLabel,value,onChange,onBlur,suffix,inputMode,placeholder,maxLength,error,type="text",autoComplete,trailing}){
    const errorId=useId()
    const edge=error
        ?"border-2 border-danger p-0"
        :"border border-border-control p-px focus-within:border-2 focus-within:border-border-selected focus-within:p-0"
    return(
        <div className="flex min-w-0 flex-col gap-2">
            <label className="flex min-w-0 flex-col gap-2 text-label">
                {label}
                <span className={"flex h-12 items-center rounded-md bg-surface-raised shadow-card "+edge}>
                    <input
                        type={type}
                        autoComplete={autoComplete}
                        inputMode={inputMode}
                        aria-label={ariaLabel}
                        aria-invalid={error?true:undefined}
                        aria-describedby={error?errorId:undefined}
                        value={value}
                        placeholder={placeholder}
                        maxLength={maxLength}
                        onChange={(event)=>onChange(event.target.value)}
                        onBlur={onBlur}
                        className="h-full min-w-0 flex-1 bg-transparent px-4 text-body text-ink outline-none placeholder:text-ink-placeholder"
                    />
                    {trailing}
                    {suffix&&<span className="pr-4 text-body-sm text-ink-muted">{suffix}</span>}
                </span>
            </label>
            {error&&<span id={errorId} className="text-caption text-danger">{error}</span>}
        </div>
    )
}
