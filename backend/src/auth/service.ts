import {randomUUID} from "node:crypto";
import type {AuthRepository,AuthUser} from "./repository.js";
import type {UserRole} from "./roles.js";
import {hashPassword,verifyPassword,validateNewPassword} from "./password.js";
import {createSessionToken,digestSessionToken} from "./session.js";
export const SESSION_TTL_SECONDS=8*60*60;
export class AuthService {
 constructor(private readonly repository:AuthRepository){}
 async bootstrapAdministrator(username:string,password:string){
  const name=normalizeUsername(username);validateNewPassword(password);
  if(await this.repository.countUsers()!==0)throw new Error("bootstrap_already_completed");
  const user:AuthUser={id:randomUUID(),username:name,passwordHash:await hashPassword(password),role:"administrator",isActive:true};
  await this.repository.createUser(user);
  if(await this.repository.countUsers()!==1)throw new Error("bootstrap_race_detected");
 }
 async createUser(username:string,password:string,role:UserRole){
  const name=normalizeUsername(username);validateNewPassword(password);
  if(await this.repository.findUserByUsername(name))throw new Error("username_exists");
  await this.repository.createUser({id:randomUUID(),username:name,passwordHash:await hashPassword(password),role,isActive:true});
 }
 async login(username:string,password:string){
  const user=await this.repository.findUserByUsername(normalizeUsername(username));
  if(!user||!user.isActive||!(await verifyPassword(password,user.passwordHash)))return null;
  const token=createSessionToken(),expiresAt=new Date(Date.now()+SESSION_TTL_SECONDS*1000);
  await this.repository.createSession({id:randomUUID(),userId:user.id,tokenDigest:digestSessionToken(token),expiresAt});
  return{token,expiresAt};
 }
 async authenticate(token:string){const s=await this.repository.findSessionByDigest(digestSessionToken(token));return s&&s.user.isActive?s.user:null}
 async logout(token:string){await this.repository.deleteSessionByDigest(digestSessionToken(token))}
 listUsers(){return this.repository.listUsers()}
 async updateUser(id:string,c:{role?:UserRole;isActive?:boolean;password?:string}){
  if(c.password)validateNewPassword(c.password);
  const passwordHash=c.password?await hashPassword(c.password):undefined;
  const ok=await this.repository.updateUser(id,{role:c.role,isActive:c.isActive,passwordHash});
  if(ok&&(c.isActive===false||c.password))await this.repository.deleteSessionsForUser(id);
  return ok;
 }
}
export function normalizeUsername(value:string){
 const name=value.trim().toLowerCase();
 if(!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(name))throw new Error("invalid_username");
 return name;
}