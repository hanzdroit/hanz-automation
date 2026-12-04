import {createAppServer} from "./app.js";
import {createAuthService} from "./auth/runtime.js";
const PORT=Number.parseInt(process.env.PORT??"3000",10);
const runtime=process.env.DATABASE_URL?createAuthService(process.env.DATABASE_URL):null;
if(!runtime)console.warn("Authentication disabled: DATABASE_URL is not configured.");
if(process.env.NODE_ENV==="production"&&(!process.env.DATABASE_URL||!process.env.BOOTSTRAP_ADMIN_TOKEN)){
 console.warn("Production startup requires DATABASE_URL and a one-time BOOTSTRAP_ADMIN_TOKEN before initial setup.");
}
const server=createAppServer({auth:runtime?.auth,repository:runtime?.repository,bootstrapToken:process.env.BOOTSTRAP_ADMIN_TOKEN});
server.listen(PORT,"0.0.0.0",()=>console.log(`Hanz Automation API listening on port ${PORT}`));
function shutdown(signal:string){console.log(`${signal} received; shutting down API server.`);server.close(error=>{if(error){console.error("API shutdown failed:",error);process.exitCode=1}void runtime?.close()})}
process.on("SIGINT",()=>shutdown("SIGINT"));process.on("SIGTERM",()=>shutdown("SIGTERM"));
