import {Pool} from "pg";
import {PostgresAuthRepository} from "./postgres-repository.js";
export function createPostgresAuthRepository(connectionString:string){
 const pool=new Pool({connectionString,max:5,idleTimeoutMillis:30000,connectionTimeoutMillis:5000,ssl:process.env.DATABASE_SSL==="true"?{rejectUnauthorized:true}:undefined});
 return{repository:new PostgresAuthRepository(pool),close:()=>pool.end()};
}