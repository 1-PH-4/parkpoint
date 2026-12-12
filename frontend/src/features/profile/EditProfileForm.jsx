import { useState } from "react";
import { EditRegular } from "@fluentui/react-icons";

import { mockUser } from "../../api/mock/users";
import Avatar from "../../components/Avatar";
import Input from "../../components/Input";
import { strings } from "../../lib/strings";

const t=strings.editProfile

// The photo with its edit button, then the four fields. Nothing is validated or saved yet (UI only).
// shortcut: starts from mockUser; becomes a call in src/api/ with the backend.
export default function EditProfileForm({onChangePhoto}){
    const [form,setForm]=useState({
        first_name:mockUser.first_name,
        last_name:mockUser.last_name,
        email:mockUser.email,
        phone:mockUser.phone,
    })
    const field=(name)=>({value:form[name],onChange:(value)=>setForm({...form,[name]:value})})

    return(
        <div className="flex flex-col gap-6 px-4 pt-4 pb-6">
            <div className="flex justify-center">
                <div className="relative size-24">
                    <span className="flex rounded-full bg-surface-sunken"><Avatar size={96}/></span>
                    {/* 44px target around a 36px button, so it still sits on the photo's corner. */}
                    <button
                        type="button"
                        aria-label={t.changePhoto}
                        onClick={onChangePhoto}
                        className="absolute -right-1 -bottom-1 flex size-touch items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <span className="flex size-9 items-center justify-center rounded-full border border-border-control bg-surface shadow-card">
                            <EditRegular fontSize={18} aria-hidden="true"/>
                        </span>
                    </button>
                </div>
            </div>
            <div className="flex flex-col gap-4">
                <div className="flex gap-3">
                    <div className="flex min-w-0 flex-1 flex-col"><Input label={t.firstName} {...field("first_name")}/></div>
                    <div className="flex min-w-0 flex-1 flex-col"><Input label={t.lastName} {...field("last_name")}/></div>
                </div>
                <Input label={t.email} inputMode="email" {...field("email")}/>
                <Input label={t.phone} inputMode="tel" {...field("phone")}/>
            </div>
        </div>
    )
}
