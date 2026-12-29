import { EditRegular } from "@fluentui/react-icons";

import Avatar from "../../components/Avatar";
import Input from "../../components/Input";
import useProfile from "../../hooks/useProfile";
import { strings } from "../../lib/strings";

const t=strings.editProfile

// The photo with its edit button, then the four fields in one card (7c). The draft belongs to the page;
// `errors` is {field:code} from validateProfile. The photo is not part of the draft: it has its own save in the photo sheet.
export default function EditProfileForm({draft,errors,onChange,onChangePhoto}){
    const profile=useProfile()
    const field=(name,message)=>({value:draft[name],onChange:(value)=>onChange({...draft,[name]:value}),error:errors[name]?message:undefined})

    return(
        <div className="flex flex-col gap-5 p-4">
            <div className="flex justify-center">
                <div className="relative size-24">
                    <span className="flex rounded-full bg-surface-sunken"><Avatar size={96} photo={profile.photo_url} firstName={profile.first_name} lastName={profile.last_name}/></span>
                    {/* 44px target around a 36px button, so it still sits on the photo's corner. */}
                    <button
                        type="button"
                        aria-label={t.changePhoto}
                        onClick={onChangePhoto}
                        className="press absolute -right-1 -bottom-1 flex size-touch items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        <span className="flex size-9 items-center justify-center rounded-full border border-border-control bg-surface shadow-card">
                            <EditRegular fontSize={18} aria-hidden="true"/>
                        </span>
                    </button>
                </div>
            </div>
            <section className="flex flex-col gap-3.5 rounded-lg border border-border bg-surface p-4 shadow-card">
                <div className="grid grid-cols-2 items-start gap-3">
                    <Input label={t.firstName} {...field("first_name",t.errors.firstName)}/>
                    <Input label={t.lastName} {...field("last_name",t.errors.lastName)}/>
                </div>
                <Input label={t.email} inputMode="email" {...field("email",t.errors.email)}/>
                <Input label={t.phone} inputMode="tel" {...field("phone",t.errors.phone)}/>
            </section>
        </div>
    )
}
