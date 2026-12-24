import LoginForm from "../features/auth/LoginForm";
import { strings } from "../lib/strings";

const t=strings.login

// Prihlásenie (18a): no header, no navigation. The form is centred in the free space and the whole screen
// scrolls when it is short; pb-keyboard shortens the scrolling box while the keyboard is open.
export default function LoginPage(){
    return(
        <div className="flex h-full flex-col bg-surface pb-keyboard">
            <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex min-h-full flex-col px-4 pt-safe-top pb-safe-bottom">
                    <div className="flex flex-1 flex-col justify-center py-4">
                        {/* Decorative: the name right under it says the same. */}
                        <img src="/favicon.svg" alt="" className="mx-auto mb-4 size-24 rounded-lg"/>
                        <h1 className="mb-10 text-center text-title-login tracking-hero">{t.appName}</h1>
                        <LoginForm/>
                    </div>
                    <p className="flex items-center justify-center gap-1.5 pb-5 text-segment leading-5.5 font-medium text-ink-muted">
                        {t.noAccount}
                        <button type="button" className="min-h-touch rounded-xs font-bold text-ink underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-ink">{t.register}</button>
                    </p>
                </div>
            </div>
        </div>
    )
}
