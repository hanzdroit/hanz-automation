import type { UserRole } from "./roles.js";
export interface AuthUser { id:string; username:string; passwordHash:string; role:UserRole; isActive:boolean }
export interface AuthSession { id:string; userId:string; tokenDigest:string; expiresAt:Date }
export interface AuthRepository {
 findUserByUsername(normalizedUsername:string):Promise<AuthUser|null>;
 findUserById(id:string):Promise<AuthUser|null>;
 countUsers():Promise<number>;
 createUser(user:AuthUser):Promise<void>;
 createFirstAdministrator(user:AuthUser):Promise<boolean>;
 listUsers():Promise<Array<Omit<AuthUser,"passwordHash">>>;
 updateUser(id:string,changes:{role?:UserRole;isActive?:boolean;passwordHash?:string}):Promise<boolean>;
 createSession(session:AuthSession):Promise<void>;
 findSessionByDigest(tokenDigest:string):Promise<(AuthSession&{user:AuthUser})|null>;
 deleteSessionByDigest(tokenDigest:string):Promise<void>;
 deleteSessionsForUser(userId:string):Promise<void>;
 deleteExpiredSessions(now:Date):Promise<number>;
}
