import { exportarTxt } from './urna-txt.mjs';
const schools = ["DeMolay", "Santa", "Campo", "Grupo", "Militar"];
const criteria = ["Figurino", "Sincronia", "Relevância", "Polêmica", "Fechação", "Cartazes", "Pelotão de Destaque", "Evolução", "Fanfarra", "Originalidade", "Aplausos"];
import { DurableObject } from 'cloudflare:workers';

async function hash(password,salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256);
}

export default {
  fetch(request, env) {
    return env.URNA.getByName('sessetembro').fetch(request);
  }
};

function respond(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers: {'Cache-Control':'no-store', ...headers} });
}
const error = (status, message) => respond({success:false, message}, status);
const cookie = (id, age) => ({
  'Set-Cookie': 'sid=' + id + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + age
});

export class Urna extends DurableObject {
  async fetch(req) {
    const url = new URL(req.url);
    const route = req.method + ' ' + url.pathname;
    const db = this.ctx.storage.kv;
    let body = {};
    if (req.method === 'POST') {
      if (req.headers.get('Origin') !== url.origin) return error(403,'Origem inválida');
      body = await req.json().catch(() => null);
      if (!body) return error(400,'Dados inválidos');
    }
    const year = db.get('year') ?? 2026;
    const config = db.get('config') ?? {schools,criteria};
    const closed = !!db.get('closed');
    const stamp = db.get('stamp') ?? 'initial';
    const visit = name => {
      const key = 'visit:'+year+':'+name;
      if (!closed && !db.get(key)) db.put(key,Date.now());
    };
    if (route === 'GET /api/status') return respond({encerrada:closed});
    if (route === 'GET /api/data') return respond({...config,year,stamp,closed});
    const accounts = () => ['charles', ...Array.from(db.list({prefix:'account:'}), ([k])=>k.slice(8)).filter(n=>n!=='charles')];
    const account = name => db.get('account:'+name) ??
      (name==='charles' && this.env.JURADOS ? {version:'bootstrap'} : null);
    const verify = async (name,record,password) => {
      if (!record || typeof password!=='string' || !password || password.length>128) return false;
      if (record.version==='bootstrap') return name==='charles' && JSON.parse(this.env.JURADOS).charles===password;
      const digest = await hash(password,record.version);
      return crypto.subtle.timingSafeEqual(digest,record.digest);
    };
    const now = Date.now();
    const sid = req.headers.get('Cookie')?.match(/(?:^|; *)sid=([a-f0-9-]{36})(?:;|$)/)?.[1];
    const key = 'session:' + sid;
    const session = db.get(key);
    if (route === 'POST /api/login') {
      const user = String(body.user || '').trim().toLowerCase();
      const limit = 'attempt:' + (req.headers.get('CF-Connecting-IP') || 'local');
      const attempts = db.get(limit);
      const window = attempts?.until > now ? attempts : {count:0,until:now+60000};
      if (window.count >= 12) return error(429,'Aguarde um minuto e tente novamente.');
      window.count++;
      db.put(limit,window);
      const record = account(user);
      if (!await verify(user,record,body.password) || record.version!==account(user)?.version)
        return error(401,'Usuário ou senha inválidos.');
      window.count--;
      db.put(limit,window);
      if (session) db.delete(key);
      visit(user);
      const id = crypto.randomUUID();
      db.put('session:'+id,{user,version:record.version,sessionId:record.sessionId,expires:now+86400000});
      if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(now+3600000);
      return respond({success:true,user,isAdmin:user==='charles'},200,cookie(id,86400));
    }
    if (route === 'POST /api/logout') {
      db.delete(key);
      return respond({success:true},200,cookie('',0));
    }
    if (!session?.version || session.expires<=now || session.sessionId!==account(session.user)?.sessionId || session.version!==account(session.user)?.version)
      return error(401,'Entre novamente para continuar.');
    const {user} = session;
    const isAdmin = user==='charles';
    if (route === 'GET /api/session') return respond({user,isAdmin});
    const base = year===2026 ? 'vote:' : 'votes:'+year+':';
    const votes = prefix => Array.from(db.list({prefix}), ([, value]) => value);
    const prefix = base+user+':';
    if (route === 'GET /api/my-votes') {
      visit(user);
      return respond({votes:votes(prefix),...config,year,stamp,closed});
    }
    if (route === 'POST /api/password' || (isAdmin && route === 'POST /api/account')) {
      const self = route==='POST /api/password';
      const name = self ? user : String(body.name||'').trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9._-]{1,31}$/.test(name) || Object.hasOwn(Object.prototype,name) || (!self && name==='charles'))
        return error(400,'Use 2 a 32 letras sem acentos, números, ponto, hífen ou sublinhado.');
      const old = account(name);
      if (!self && body.action==='rename') {
        const next = String(body.next||'').trim().toLowerCase();
        if (!old || !/^[a-z0-9][a-z0-9._-]{1,31}$/.test(next) || Object.hasOwn(Object.prototype,next))
          return error(400,'Confira o novo nome de usuário.');
        if (account(next) || votes(base+next+':').length || votes(base+name+':').length)
          return error(409,'Escolha um nome livre. Contas com votos nesta edição não podem mudar de nome.');
        db.put('account:'+next,{...old,sessionId:crypto.randomUUID()});
        if (!closed) db.delete('visit:'+year+':'+name);
        db.delete('account:'+name);
        return respond({success:true});
      }
      if (!self && body.action==='remove') {
        if (!old) return error(404,'Conta inexistente.');
        if (!closed) db.delete('visit:'+year+':'+name);
        db.delete('account:'+name);
        return respond({success:true});
      }
      if (!self && (old ? body.action!=='edit' : body.action!=='create'))
        return error(409,'Confira se o usuário já está cadastrado.');
      if (!old && votes(base+name+':').length) return error(409,'Nome reservado por votos nesta edição.');
      if (typeof body.password!=='string' || body.password.trim().length<8 || body.password.length>128)
        return error(400,'Use uma senha de 8 a 128 caracteres.');
      if (self && !await verify(name,old,body.current)) return error(403,'Senha atual incorreta.');
      const version = crypto.randomUUID();
      const digest = await hash(body.password,version);
      if (account(name)?.version!==old?.version || account(user)?.version!==session.version)
        return error(409,'Conta alterada. Atualize a página.');
      db.put('account:'+name,{version,digest});
      if (self) db.put(key,{...session,version,sessionId:undefined});
      return respond({success:true});
    }
    if (!isAdmin && ['POST /api/account','POST /api/awards'].includes(route)) return error(403,'Acesso restrito à administração.');
    if (req.method==='POST' && body.stamp!==stamp)
      return error(409,'A edição mudou. Recarregue a página.');
    if (route === 'POST /api/vote') {
      if (closed) return error(423,'Votação encerrada.');
      const {school,scores,comment=''} = body;
      if (!config.schools.includes(school) || typeof comment !== 'string' || comment.length > 5000 ||
          !scores || Object.keys(scores).length !== config.criteria.length ||
          !config.criteria.every(c => Number.isInteger(scores[c]) && scores[c]>=1 && scores[c]<=10))
        return error(400,'Confira as notas e o comentário.');
      const previous = db.get(prefix+school);
      const changed = !previous || previous.comment!==comment ||
        config.criteria.some(c=>previous.scores[c]!==scores[c]);
      if (changed) {
        const first = previous ? previous.first : now;
        db.put(prefix+school,{user,school,scores,comment,first,updated:now,
          edits:(previous?.edits||0)+(previous?1:0)});
      }
      return respond({success:true});
    }
    if (!isAdmin) return error(403,'Acesso restrito à administração.');
    const awardsKey = 'awards:'+year;
    const preferences = db.get(awardsKey) || {};
    if (route==='POST /api/awards') {
      const {id,title,text,enabled} = body;
      if (!Number.isInteger(id) || id<1 || id>69 || typeof title!=='string' ||
          typeof text!=='string' || title.length>80 || text.length>420 || typeof enabled!=='boolean')
        return error(400,'Confira o título e o texto do prêmio.');
      if (body.reset) delete preferences[id];
      else preferences[id] = {title:title.trim(),text:text.trim(),enabled};
      db.put(awardsKey,preferences);
      return respond({success:true,preferences});
    }
    const all = votes(base);
    const progress = accounts().sort().map(name=>({
      name,missing:config.schools.filter(s=>!all.some(v=>v.user===name && v.school===s))
    }));
    const change = () => db.put('stamp',crypto.randomUUID());
    if (route==='GET /api/admin') return respond({year,stamp,closed,preferences,...config,progress,count:all.length,
      history:Array.from(db.list({prefix:'archive:'}),([,item])=>item.year).reverse()});
    if (route==='POST /api/config') {
      if (closed || all.length) return error(409,'Configuração bloqueada após o primeiro voto ou encerramento.');
      for (const list of [body.schools,body.criteria]) {
        if (!Array.isArray(list) || !list.length || list.length>40 ||
            !list.every(s=>typeof s==='string' && s.trim()===s && s.length>0 && s.length<=60 &&
              !Object.hasOwn(Object.prototype,s) && !/[<>"\u0000-\u001f]/.test(s)) ||
            new Set(list.map(s=>s.toLowerCase())).size!==list.length)
          return error(400,'Use de 1 a 40 nomes únicos de até 60 caracteres, sem aspas duplas ou sinais de maior e menor.');
      }
      db.put('config',{schools:body.schools,criteria:body.criteria});
      change();
    } else if (route==='POST /api/new') {
      if (!closed || !Number.isInteger(body.year) || body.year<=year || body.year>9999)
        return error(409,'Encerre a edição atual e escolha um ano posterior.');
      db.put('archive:'+year,{year,...config,base});
      db.put('awards:'+body.year,preferences);
      db.put('year',body.year);
      db.put('closed',false);
      change();
    } else if (route==='POST /api/reopen' && closed) {
      db.put('closed',false);
      change();
    } else if (route==='POST /api/encerrar-votacao') {
      if (progress.some(p=>p.missing.length) && body.force!==true)
        return error(409,'Ainda existem avaliações pendentes.');
      db.put('end:'+year,now);
      db.put('closed',true);
      change();
    } else if (route==='GET /api/results' || route==='GET /api/backup') {
      const selected = Number(url.searchParams.get('year') || year);
      const archive = selected===year ? null : db.get('archive:'+selected);
      if (selected!==year && !archive) return error(404,'Edição inexistente.');
      const data = archive ? {...archive,votes:votes(archive.base)} : {year,...config,votes:all};
      if (route==='GET /api/backup' && url.searchParams.get('format')==='txt') {
        return new Response(exportarTxt(data.votes), {headers:{
          'Content-Type':'text/plain; charset=utf-8',
          'Content-Disposition':'attachment; filename="boca-de-urna.txt"',
          'Cache-Control':'private, no-store',
          'X-Content-Type-Options':'nosniff'
        }});
      }
      data.preferences = db.get('awards:'+selected) || {};
      data.ended = archive || closed ? db.get('end:'+selected) : null;
      const visitPrefix = 'visit:'+selected+':';
      data.visitors = Array.from(db.list({prefix:visitPrefix}),([key])=>key.slice(visitPrefix.length));
      if (route==='GET /api/backup') return respond({...data,geradoEm:new Date()},200,
        {'Content-Disposition':'attachment; filename="boca-de-urna-'+selected+'.json"'});
      if (!archive && !closed) return error(423,'Urna trancada.');
      if (this.env.RESUMO_2026) data.historical=JSON.parse(this.env.RESUMO_2026);
      return respond(data);
    } else return error(404,'Rota inexistente.');
    return respond({success:true});
  }

  async alarm() {
    const db = this.ctx.storage.kv;
    let pending = false;
    for (const prefix of ['attempt:', 'session:']) {
      for (const [key,value] of db.list({prefix})) {
        if ((value.until ?? value.expires) <= Date.now()) db.delete(key);
        else pending = true;
      }
    }
    if (pending) await this.ctx.storage.setAlarm(Date.now()+3600000);
  }
}
