import { WifiOffRegular } from "@fluentui/react-icons";

// The offline banner under the header of a screen (design.md, Screen patterns and states): `ink` with `on-ink` text.
export default function OfflineBanner({children}){
    return(
        <div role="status" className="flex flex-none items-center gap-3 bg-ink-fill px-4 py-3 text-body-sm text-on-ink">
            <WifiOffRegular fontSize={20} aria-hidden="true" className="shrink-0"/>
            {children}
        </div>
    )
}
