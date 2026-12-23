import { CheckmarkCircleRegular, ErrorCircleRegular } from "@fluentui/react-icons";

// The message block of design.md (11i): where a result happened, in words, never as a toast alone.
// kind "success" (green surface, check) or "error" (red surface, alert). An error is announced at once (role="alert").
export default function MessageBlock({kind,children}){
    const error=kind==="error"
    const Icon=error?ErrorCircleRegular:CheckmarkCircleRegular
    return(
        <div role={error?"alert":"status"} className={"flex gap-3 rounded-md p-4 text-body-sm "+(error?"bg-danger-surface":"bg-success-surface")}>
            <Icon fontSize={20} aria-hidden="true" className={"shrink-0 "+(error?"text-danger":"text-success")}/>
            <span>{children}</span>
        </div>
    )
}
