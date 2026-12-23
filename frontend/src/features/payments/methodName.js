import { strings } from "../../lib/strings";

// "Visa ···· 4242".
export const methodName=(method)=>strings.payments.brands[method.brand]+" ···· "+method.last4
