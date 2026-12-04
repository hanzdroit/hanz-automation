import {createServer,type IncomingMessage,type ServerResponse} from "node:http";
import type {AuthService} from "./auth/service.js";
import {SESSION_COOKIE_NAME,buildSessionCookie,buildExpiredSessionCookie} from "./auth/session.js";
import {hasPermission,isUserRole} from "./auth/roles.js";
import {SESSION_TTL_SECONDS} from "./auth/service.js";
import type {AuthRepository} from "./auth/repository.js";
const API_VERSION="0.1.0";
type WorkflowSummary={id:string;name:string;description:string;status:"planned"|"ready";triggers:Array<"manual"|"automatic">};
const workflows:WorkflowSummary[]=[{id:"crown-quotation",name:"Crown Quotation Automation",description:"Find a matching enquiry email, extract its details, and prepare a quotation form.",status:"planned",triggers:["manual","automatic"]}];
function sendJson(res:ServerResponse,status:number,body:unknown,headers:Record<string,string>={}){res.writeHead(status,{"content-type":"application/json; charset=utf-8","cache-control":"no-store",...headers});res.end(JSON.stringify(body))}
function pathOf(req:IncomingMessage){return new URL(req.url??"/","http://localhost").pathname}
async function readBody(req:IncomingMessage):Promise<Record<string,unknown>>{let raw="";for await(const chunk of req){raw+=chunk.toString();if(raw.length>16_384)throw new Error("body_too_large")}const parsed=JSON.parse(raw||"{}");if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("invalid_body");return parsed as Record<string,unknown>}
function cookies(req:IncomingMessage){const out:Record<string,string>={};for(const part of (req.headers.cookie??"").split(";")){const i=part.indexOf("=");if(i>0)out[part.slice(0,i).trim()]=decodeURIComponent(part.slice(i+1).trim())}return out}
function secureRequest(req:IncomingMessage){return req.headers["x-forwarded-proto"]==="https"||(req.socket as {encrypted?:boolean}).encrypted===true}
function sameOrigin(req:IncomingMessage){const origin=req.headers.origin;if(!origin)return false;try{const u=new URL(origin);const host=req.headers.host;if(!host||u.host!==host)return false;return u.protocol===(secureRequest(req)?"https:":"http:")}catch{return false}}
function publicUser(user:{id:string;username:string;role:string;isActive:boolean}){return{id:user.id,username:user.username,role:user.role,isActive:user.isActive}}
export function createAppServer(options:{auth?:AuthService;repository?:AuthRepository;bootstrapToken?:string}={}){
 const auth=options.auth;const repository=options.repository;
 return createServer(async(req,res)=>{
  const path=pathOf(req),method=req.method??"GET";
  try{
   if(method==="GET"&&path==="/health"){sendJson(res,200,{status:"ok",service:"hanz-automation-api",version:API_VERSION,timestamp:new Date().toISOString(),authentication:auth?"enabled":"not_configured"});return}
   if(method==="GET"&&path==="/"){sendJson(res,200,{name:"Hanz Automation API",version:API_VERSION,health:"/health"});return}
   if(path.startsWith("/api/v1/auth/")||path.startsWith("/api/v1/admin/")){
    if(!auth||!repository){sendJson(res,503,{error:"authentication_not_configured"});return}
    if(method!=="GET"&&!sameOrigin(req)){sendJson(res,403,{error:"origin_check_failed"});return}
    const cookie=cookies(req)[SESSION_COOKIE_NAME],current=cookie?await auth.authenticate(cookie):null;
    if(method==="POST"&&path==="/api/v1/auth/bootstrap"){
     if(!options.bootstrapToken||req.headers["x-bootstrap-token"]!==options.bootstrapToken){sendJson(res,404,{error:"not_found"});return}
     const body=await readBody(req);if(typeof body.username!=="string"||typeof body.password!=="string"){sendJson(res,400,{error:"invalid_request"});return}
     await auth.bootstrapAdministrator(body.username,body.password);sendJson(res,201,{status:"administrator_created"});return;
    }
    if(method==="POST"&&path==="/api/v1/auth/login"){
     const body=await readBody(req);if(typeof body.username!=="string"||typeof body.password!=="string"){sendJson(res,400,{error:"invalid_credentials"});return}
     let session:null|{token:string;expiresAt:Date}=null;try{session=await auth.login(body.username,body.password)}catch{session=null}
     if(!session){sendJson(res,401,{error:"invalid_credentials"});return}
     const user=await auth.authenticate(session.token);if(!user){sendJson(res,401,{error:"invalid_credentials"});return}
     sendJson(res,200,{user:publicUser(user),expiresAt:session.expiresAt.toISOString()},{"set-cookie":buildSessionCookie(session.token,SESSION_TTL_SECONDS,secureRequest(req))});return;
    }
    if(method==="POST"&&path==="/api/v1/auth/logout"){if(cookie)await auth.logout(cookie);sendJson(res,200,{status:"signed_out"},{"set-cookie":buildExpiredSessionCookie(secureRequest(req))});return}
    if(method==="GET"&&path==="/api/v1/auth/me"){if(!current){sendJson(res,401,{error:"unauthenticated"});return}sendJson(res,200,{user:publicUser(current)});return}
    if(path.startsWith("/api/v1/admin/")){
     if(!current||!hasPermission(current.role,"users:manage")){sendJson(res,403,{error:"forbidden"});return}
     if(method==="GET"&&path==="/api/v1/admin/users"){sendJson(res,200,{items:await auth.listUsers()});return}
     if(method==="POST"&&path==="/api/v1/admin/users"){
      const body=await readBody(req);if(typeof body.username!=="string"||typeof body.password!=="string"||!isUserRole(body.role)){sendJson(res,400,{error:"invalid_request"});return}
      await auth.createUser(body.username,body.password,body.role);sendJson(res,201,{status:"user_created"});return;
     }
     const match=path.match(/^\/api\/v1\/admin\/users\/([0-9a-f-]+)$/i);
     if(method==="PATCH"&&match){
      const body=await readBody(req),changes:{role?:"administrator"|"operator"|"viewer";isActive?:boolean;password?:string}={};
      if(body.role!==undefined){if(!isUserRole(body.role)){sendJson(res,400,{error:"invalid_role"});return}if(match[1]===current.id&&body.role!=="administrator"){sendJson(res,400,{error:"cannot_demote_current_account"});return}changes.role=body.role}
      if(body.isActive!==undefined){if(typeof body.isActive!=="boolean"){sendJson(res,400,{error:"invalid_is_active"});return}if(match[1]===current.id&&body.isActive===false){sendJson(res,400,{error:"cannot_disable_current_account"});return}changes.isActive=body.isActive}
      if(body.password!==undefined){if(typeof body.password!=="string"){sendJson(res,400,{error:"invalid_password"});return}changes.password=body.password}
      if(!Object.keys(changes).length){sendJson(res,400,{error:"no_changes"});return}
      const updated=await auth.updateUser(match[1],changes);sendJson(res,updated?200:404,updated?{status:"user_updated"}:{error:"user_not_found"});return;
     }
    }
    sendJson(res,404,{error:"not_found"});return;
   }
   if(path.startsWith("/api/v1/")){
    if(path==="/api/v1/workflows"&&method==="GET"){
     if(!auth||!repository){sendJson(res,503,{error:"authentication_not_configured"});return}
     const token=cookies(req)[SESSION_COOKIE_NAME],user=token?await auth.authenticate(token):null;
     if(!user){sendJson(res,401,{error:"unauthenticated"});return}
     if(!hasPermission(user.role,"runs:read")){sendJson(res,403,{error:"forbidden"});return}
     sendJson(res,200,{items:workflows,total:workflows.length});return;
    }
   }
   sendJson(res,404,{error:"not_found",message:"The requested API route does not exist."});
  }catch(error){
   const message=error instanceof Error?error.message:"internal_error";
   if(message==="invalid_username"||message==="bootstrap_already_completed"||message==="last_active_administrator"||message==="username_exists"||message.startsWith("Password must")){sendJson(res,message==="username_exists"?409:400,{error:message});return}
   if(message==="body_too_large"||message==="invalid_body"){sendJson(res,400,{error:message});return}
   console.error("Request failed:",message);sendJson(res,500,{error:"internal_error"});
  }
 });
}
