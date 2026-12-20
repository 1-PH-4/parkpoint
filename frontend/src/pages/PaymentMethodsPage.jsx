import { useState } from "react";
import { PaymentRegular } from "@fluentui/react-icons";
import { useNavigate } from "react-router-dom";

import { deletePaymentMethod, setDefaultPaymentMethod } from "../api/paymentMethods";
import CardListScreen from "../components/CardListScreen";
import ConfirmSheet from "../components/ConfirmSheet";
import { useOnline } from "../features/map/useMapData";
import PaymentCard from "../features/payments/PaymentCard";
import { methodName } from "../features/payments/methodName";
import useBack from "../hooks/useBack";
import usePaymentMethods from "../hooks/usePaymentMethods";
import { strings } from "../lib/strings";

const t=strings.payments

// Platobné karty, 9a and 9b: dark cards, the row menu (Nastaviť ako predvolenú, Odstrániť metódu) and the pinned "Pridať platobnú metódu".
// Customer mode only. The list comes from the payment-method store, so the booking summary shows the default one.
export default function PaymentMethodsPage(){
    const online=useOnline()
    const navigate=useNavigate()
    const goBack=useBack("/profile")
    const {methods,status,retry}=usePaymentMethods()
    const [menuId,setMenuId]=useState(null)
    const [deleting,setDeleting]=useState(null)

    return(
        <CardListScreen
            title={t.title}
            onBack={goBack}
            addLabel={t.add}
            onAdd={()=>navigate("/profile/payment-methods/new")}
            status={status}
            online={online}
            errorText={t.error}
            offlineText={t.offline}
            onRetry={retry}
            isEmpty={!methods.length}
            empty={{icon:PaymentRegular,title:t.empty,hint:t.emptyHint}}
            sheet={deleting&&(
                <ConfirmSheet
                    title={t.confirmTitle}
                    cancelLabel={t.confirmCancel}
                    confirmLabel={t.confirmYes}
                    onAnswer={(yes)=>{
                        if(yes) deletePaymentMethod(deleting.id)
                        setDeleting(null)
                    }}
                >
                    <p>{t.confirmText.replace("{name}",methodName(deleting))}</p>
                </ConfirmSheet>
            )}
        >
            {methods.map((method)=>(
                <PaymentCard
                    key={method.id}
                    method={method}
                    menuOpen={menuId===method.id}
                    onMenu={()=>setMenuId(menuId===method.id?null:method.id)}
                    onCloseMenu={()=>setMenuId(null)}
                    onMakeDefault={()=>{setMenuId(null);setDefaultPaymentMethod(method.id)}}
                    onDelete={()=>{setMenuId(null);setDeleting(method)}}
                />
            ))}
        </CardListScreen>
    )
}
