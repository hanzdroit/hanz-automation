import {createPostgresAuthRepository} from "./postgres.js";
import {AuthService} from "./service.js";
export function createAuthService(connectionString:string){
 const db=createPostgresAuthRepository(connectionString);
 return{repository:db.repository,auth:new AuthService(db.repository),close:db.close};
}