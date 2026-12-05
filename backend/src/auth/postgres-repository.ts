import type { Pool } from "pg";
import type { AuthRepository, AuthSession, AuthUser } from "./repository.js";
import type { UserRole } from "./roles.js";
type UserRow={id:string;username:string;password_hash:string;role:UserRole;is_active:boolean};
type SessionRow={id:string;user_id:string;token_digest:string;expires_at:Date;username:string;password_hash:string;role:UserRole;is_active:boolean};
function mapUser(row:UserRow):AuthUser{return{id:row.id,username:row.username,passwordHash:row.password_hash,role:row.role,isActive:row.is_active}}
export class PostgresAuthRepository implements AuthRepository {
 constructor(private readonly pool:Pool){}
 async findUserByUsername(name:string){const r=await this.pool.query<UserRow>("SELECT id,username,password_hash,role,is_active FROM app_users WHERE username_normalized=$1 LIMIT 1",[name]);return r.rows[0]?mapUser(r.rows[0]):null}
 async findUserById(id:string){const r=await this.pool.query<UserRow>("SELECT id,username,password_hash,role,is_active FROM app_users WHERE id=$1 LIMIT 1",[id]);return r.rows[0]?mapUser(r.rows[0]):null}
 async countUsers(){const r=await this.pool.query<{count:string}>("SELECT COUNT(*)::text AS count FROM app_users");return Number(r.rows[0]?.count??0)}
 async createUser(u:AuthUser){await this.pool.query("INSERT INTO app_users(id,username,username_normalized,password_hash,role,is_active) VALUES($1,$2,$3,$4,$5,$6)",[u.id,u.username,u.username.toLowerCase(),u.passwordHash,u.role,u.isActive])}
 async createFirstAdministrator(u:AuthUser){
  const client=await this.pool.connect();
  try{
   await client.query("BEGIN");
   await client.query("SELECT pg_advisory_xact_lock($1)",[721904261]);
   const count=await client.query<{count:string}>("SELECT COUNT(*)::text AS count FROM app_users");
   if(Number(count.rows[0]?.count??0)!==0){await client.query("ROLLBACK");return false}
   await client.query("INSERT INTO app_users(id,username,username_normalized,password_hash,role,is_active) VALUES($1,$2,$3,$4,'administrator',true)",[u.id,u.username,u.username.toLowerCase(),u.passwordHash]);
   await client.query("COMMIT");return true;
  }catch(error){await client.query("ROLLBACK");throw error}finally{client.release()}
 }
 async listUsers(){const r=await this.pool.query<{id:string;username:string;role:UserRole;is_active:boolean}>("SELECT id,username,role,is_active FROM app_users ORDER BY username_normalized");return r.rows.map(x=>({id:x.id,username:x.username,role:x.role,isActive:x.is_active}))}
 async updateUser(id:string,c:{role?:UserRole;isActive?:boolean;passwordHash?:string}){const r=await this.pool.query("UPDATE app_users SET role=COALESCE($2,role),is_active=COALESCE($3,is_active),password_hash=COALESCE($4,password_hash),updated_at=NOW() WHERE id=$1",[id,c.role??null,c.isActive??null,c.passwordHash??null]);return(r.rowCount??0)>0}
 async createSession(s:AuthSession){await this.pool.query("INSERT INTO app_sessions(id,user_id,token_digest,expires_at) VALUES($1,$2,$3,$4)",[s.id,s.userId,s.tokenDigest,s.expiresAt])}
 async findSessionByDigest(d:string){const r=await this.pool.query<SessionRow>(`SELECT s.id,s.user_id,s.token_digest,s.expires_at,u.username,u.password_hash,u.role,u.is_active FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_digest=$1 AND s.expires_at>NOW() LIMIT 1`,[d]);const x=r.rows[0];return x?{id:x.id,userId:x.user_id,tokenDigest:x.token_digest,expiresAt:x.expires_at,user:{id:x.user_id,username:x.username,passwordHash:x.password_hash,role:x.role,isActive:x.is_active}}:null}
 async deleteSessionByDigest(d:string){await this.pool.query("DELETE FROM app_sessions WHERE token_digest=$1",[d])}
 async deleteSessionsForUser(id:string){await this.pool.query("DELETE FROM app_sessions WHERE user_id=$1",[id])}
 async deleteExpiredSessions(now:Date){const r=await this.pool.query("DELETE FROM app_sessions WHERE expires_at<=$1",[now]);return r.rowCount??0}
}
