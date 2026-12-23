import { CheckmarkCircleRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import BottomSheet from "../../components/BottomSheet";
import Button from "../../components/Button";
import { formatPrice } from "../../lib/formatPrice";
import { strings } from "../../lib/strings";

const t=strings.confirmed

// 2d: the payment went through. The sheet cannot be dismissed (scrim, Escape and drag do nothing): the only way on is
// "Pokračovať", which opens the map with the booked spot. `replace` so Back never returns to a paid summary.
export default function ConfirmedSheet({reservation}){
    const navigate=useNavigate()
    return(
        <BottomSheet handle ariaLabel={t.title} onDismiss={()=>{}} onClose={()=>{}}>
            <div className="flex flex-col gap-5 pt-1">
                <div className="flex flex-col items-center gap-3">
                    <CheckmarkCircleRegular fontSize={80} aria-hidden="true" className="text-success"/>
                    <div className="flex flex-col items-center gap-1">
                        <h2 className="text-center text-title">{t.title}</h2>
                        <p className="text-center text-body-sm text-ink-muted">{t.paid.replace("{amount}",formatPrice(reservation.amount))}</p>
                    </div>
                </div>
                <Button onClick={()=>navigate("/map?reservation="+reservation.id,{replace:true})}>{t.continue}</Button>
            </div>
        </BottomSheet>
    )
}
