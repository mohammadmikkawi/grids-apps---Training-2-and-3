export type Session={token:string;role:string;branchId:number};
export type Branch={id:number;name:string};
export type Product={id:number;name:string;quantity:number;expiryDate:string;branchId:number;branchName:string};
export type Draft=Omit<Product,'id'|'branchName'>;
const base=process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5050';
export async function api<T>(path:string,token?:string,method='GET',body?:unknown):Promise<T>{
 const response=await fetch(base+'/api/'+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 if(!response.ok) throw new Error(`Request failed (${response.status})`);
 if(response.status===204)return undefined as T;
 return response.json();
}
// Compare calendar dates, not hours remaining in the current day.
export function daysLeft(date:string){const now=new Date();return Math.round((Date.parse(date+'T00:00:00Z')-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);}
