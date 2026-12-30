import { LockClosedRegular } from "@fluentui/react-icons";

import Input from "../../components/Input";
import { strings } from "../../lib/strings";

const t=strings.owner.codeScreen
export const MAX_DESCRIPTION=200

// The two fields of 15b, shared with the wizard step 6c: the entry code (only when `hasCode`, the entry method is "code") and the
// optional description. The code is the owner's own secret: it appears only on owner screens, never to a customer before the server releases it.
// `placeholder` is the grey hint inside the empty description (the wizard draws one; the edit screen has none).
export default function CodeFields({hasCode,code,onCode,description,onDescription,placeholder}){
    return(
        <>
            {hasCode&&(
                <div className="flex flex-col gap-2 px-4">
                    <Input
                        label={<span className="flex items-center gap-1.5">{t.code}<LockClosedRegular fontSize={16} aria-hidden="true" className="text-ink-soft"/></span>}
                        inputMode="numeric"
                        value={code}
                        onChange={onCode}
                    />
                    <p className="text-caption text-ink-soft">{t.codeHint}</p>
                </div>
            )}
            <div className="flex flex-col gap-2 px-4">
                <label className="flex flex-col gap-2 text-label">
                    {t.description}
                    <span className="flex rounded-md border border-border-control bg-surface-raised p-px shadow-card focus-within:border-2 focus-within:border-border-selected focus-within:p-0">
                        <textarea
                            value={description}
                            maxLength={MAX_DESCRIPTION}
                            rows={4}
                            placeholder={placeholder}
                            onChange={(event)=>onDescription(event.target.value)}
                            className="min-h-24 w-full resize-none bg-transparent px-4 py-3 text-body text-ink outline-none placeholder:text-ink-placeholder"
                        />
                    </span>
                </label>
                <p className="text-caption text-ink-soft">{t.descriptionHint}</p>
            </div>
        </>
    )
}
