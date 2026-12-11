import { ErrorCircleRegular } from "@fluentui/react-icons";

import Button from "../../components/Button";
import { strings } from "../../lib/strings";

// Inline error block from design.md (Four states): icon, one sentence, one retry button.
export default function ErrorBlock({text,onRetry}){
    return(
        <div role="alert" className="pointer-events-auto flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-4 text-center shadow-card motion-safe:animate-pop-in">
            <ErrorCircleRegular fontSize={32} aria-hidden="true"/>
            <p className="text-body-sm">{text}</p>
            <Button variant="text" onClick={onRetry}>{strings.common.retry}</Button>
        </div>
    )
}
