// Provider-independent boundary. No network calls, checkout sessions or paid credentials in V27.
export type Checkout = {userId:string;reference:string;amountMinor:number;currency:'NGN'|'USD';interval:'monthly'|'annual'};
export interface BillingProvider {
 initialize(input:Checkout):Promise<{url:string;reference:string}>;
 verify(reference:string):Promise<{verified:boolean;amountMinor:number;currency:string;userId:string;reference:string}>;
 cancel(reference:string):Promise<void>;
 refund(reference:string):Promise<void>;
}
export class DisabledProvider implements BillingProvider {
 private disabled():never {throw new Error('Payments are not active. No money has been charged.');}
 async initialize(_input:Checkout):Promise<{url:string;reference:string}>{void _input;return this.disabled();}
 async verify(_reference:string):Promise<{verified:boolean;amountMinor:number;currency:string;userId:string;reference:string}>{void _reference;return this.disabled();}
 async cancel(_reference:string):Promise<void>{void _reference;this.disabled();}
 async refund(_reference:string):Promise<void>{void _reference;this.disabled();}
}
export function matchesPayment(expected:Checkout,verified:Awaited<ReturnType<BillingProvider['verify']>>){
 return verified.verified&&verified.reference===expected.reference&&verified.userId===expected.userId&&verified.currency===expected.currency&&verified.amountMinor===expected.amountMinor;
}
export async function validHmac(payload:string,signature:string,secret:string,algorithm:'SHA-256'|'SHA-512'){
 if(!secret||!new RegExp(`^[a-fA-F0-9]{${algorithm==='SHA-512'?128:64}}$`).test(signature))return false;
 const encoder=new TextEncoder(),key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:algorithm},false,['verify']);
 const bytes=Uint8Array.from(signature.match(/../g)!,x=>parseInt(x,16));
 return crypto.subtle.verify('HMAC',key,bytes,encoder.encode(payload));
}
