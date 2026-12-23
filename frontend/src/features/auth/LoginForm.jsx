import { EyeOffRegular, EyeRegular } from "@fluentui/react-icons";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { signIn, signInWithGoogle } from "../../api/auth";
import { isEmail } from "../../api/profile";
import googleLogo from "../../assets/google.svg";
import Button from "../../components/Button";
import Input from "../../components/Input";
import MessageBlock from "../../components/MessageBlock";
import { strings } from "../../lib/strings";

const t=strings.login

// The fields and both sign-in buttons of Prihlásenie (18a). Field errors show after a submit and follow the typing.
export default function LoginForm(){
    const navigate=useNavigate()
    const [email,setEmail]=useState("")
    const [password,setPassword]=useState("")
    const [visible,setVisible]=useState(false)
    const [submitted,setSubmitted]=useState(false)
    const [pending,setPending]=useState(null) // "email" | "google"
    const [failed,setFailed]=useState(null) // "email" | "google"
    const emailOk=isEmail(email)
    const Eye=visible?EyeOffRegular:EyeRegular

    const run=async(method,action)=>{
        setPending(method)
        setFailed(null)
        try{
            await action()
            navigate("/map",{replace:true})
        }catch{
            setFailed(method)
            setPending(null)
        }
    }

    const submit=(event)=>{
        event.preventDefault() // otherwise the browser reloads the page
        if(pending) return
        setSubmitted(true)
        if(emailOk&&password) run("email",()=>signIn(email.trim(),password))
    }

    return(
        // noValidate: our own messages instead of the browser's bubbles.
        <form noValidate onSubmit={submit} className="flex flex-col">
            <Input label={t.email} type="email" autoComplete="email" placeholder={t.emailPlaceholder} value={email} onChange={setEmail} error={submitted&&!emailOk?t.errors.email:undefined}/>
            <div className="mt-3.5">
                <Input
                    label={t.password}
                    ariaLabel={t.password}
                    type={visible?"text":"password"}
                    autoComplete="current-password"
                    placeholder={t.passwordPlaceholder}
                    value={password}
                    onChange={setPassword}
                    error={submitted&&!password?t.errors.password:undefined}
                    trailing={
                        <button
                            type="button"
                            aria-label={visible?t.hidePassword:t.showPassword}
                            // Keeps the focus in the field, so the on-screen keyboard stays open.
                            onPointerDown={(event)=>event.preventDefault()}
                            onClick={()=>setVisible(!visible)}
                            className="flex size-touch shrink-0 items-center justify-center rounded-full text-ink-muted focus-visible:outline-2 focus-visible:outline-ink"
                        >
                            <Eye fontSize={22} aria-hidden="true"/>
                        </button>
                    }
                />
            </div>
            <button type="button" className="flex min-h-touch items-center self-end rounded-xs text-label focus-visible:outline-2 focus-visible:outline-ink">{t.forgot}</button>
            {failed==="email"&&<div className="mb-3"><MessageBlock kind="error">{t.errors.signIn}</MessageBlock></div>}
            <Button type="submit" busy={pending==="email"} busyLabel={t.submit} disabled={pending==="google"}>{t.submit}</Button>
            <div className="my-3 flex items-center gap-3 text-body-sm text-ink-soft">
                <span aria-hidden="true" className="h-px flex-1 bg-border"/>
                {t.or}
                <span aria-hidden="true" className="h-px flex-1 bg-border"/>
            </div>
            {failed==="google"&&<div className="mb-3"><MessageBlock kind="error">{t.errors.google}</MessageBlock></div>}
            <Button variant="google" busy={pending==="google"} busyLabel={t.google} disabled={pending==="email"} onClick={()=>run("google",signInWithGoogle)}>
                <img src={googleLogo} alt="" className="size-5.5"/>
                {t.google}
            </Button>
        </form>
    )
}
