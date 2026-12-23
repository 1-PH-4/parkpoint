import { mockSignInMode } from "./mock/auth";

// Mock sign-in: a short wait, then success or failure. No session, no route is protected.
// shortcut: no real authentication; becomes the backend endpoints. The password is never stored or logged.
async function simulateSignIn(){
    await new Promise((resolve)=>setTimeout(resolve,600))
    if(mockSignInMode==="failed") throw new Error("Sign-in failed")
}

export async function signIn(_email,_password){
    await simulateSignIn()
}

export async function signInWithGoogle(){
    await simulateSignIn()
}
