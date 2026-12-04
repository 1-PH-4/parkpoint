import { strings } from "../lib/strings";

// Placeholder until the real screen is built.
export default function BookingsPage(){
    return(
        <div className="h-full overflow-y-auto bg-surface-muted">
            <header className="border-b border-border bg-surface p-4">
                <h1 className="text-title-lg">{strings.bookings.title}</h1>
            </header>
        </div>
    )
}
