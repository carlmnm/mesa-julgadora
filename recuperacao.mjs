import {randomBytes,createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const code=randomBytes(24).toString('hex');
const digest=createHash('sha256').update(code).digest('hex');
const expires=Date.now()+15*60_000;
const wrangler=fileURLToPath(new URL('./node_modules/wrangler/bin/wrangler.js',import.meta.url));
const result=spawnSync(process.execPath,[wrangler,'secret','put','ADMIN_RECOVERY','--name','mesa-julgadora'],{
  input:JSON.stringify({digest,expires}),stdio:['pipe','inherit','inherit']
});
if(result.status!==0) {
  console.error('Não foi possível emitir o código. Verifique o login do Wrangler e a conta da Cloudflare.');
  process.exit(1);
}
console.log('Em https://sessetembro.xrls.com.br/ abra “Recuperar acesso de administrador”.');
console.log('Código privado de uso único, válido até',new Date(expires).toLocaleString('pt-BR'));
console.log(code);
