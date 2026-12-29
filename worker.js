const schools = ["DeMolay", "Santa", "Campo", "Grupo", "Militar"];
const criteria = ["Figurino", "Sincronia", "Relevância", "Polêmica", "Fechação", "Cartazes", "Pelotão de Destaque", "Evolução", "Fanfarra", "Originalidade", "Aplausos"];
import { DurableObject } from 'cloudflare:workers';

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
    const closed = !!db.get('closed');
    if (route === 'GET /api/status') return respond({encerrada:closed});
    if (route === 'GET /api/data') return respond({schools,criteria});
    if (!this.env.JURADOS) return error(503,'Júri ainda não configurado.');
    const jury = JSON.parse(this.env.JURADOS);
    const now = Date.now();
    const sid = req.headers.get('Cookie')?.match(/(?:^|; *)sid=([a-f0-9-]{36})(?:;|$)/)?.[1];
    const key = 'session:' + sid;
    const session = db.get(key);
    if (route === 'POST /api/login') {
      const user = String(body.user || '').trim().toLowerCase();
      const ip = req.headers.get('CF-Connecting-IP') || 'local';
      const limit = 'attempt:' + ip;
      const attempts = db.get(limit);
      const window = attempts?.until > now ? attempts : {count:0,until:now+60000};
      if (window.count >= 12) return error(429,'Aguarde um minuto e tente novamente.');
      if (!Object.hasOwn(jury,user) || !body.password || jury[user] !== body.password) {
        window.count++;
        db.put(limit,window);
        return error(401,'Usuário ou senha inválidos.');
      }
      if (session) db.delete(key);
      const id = crypto.randomUUID();
      db.put('session:'+id,{user,expires:now+86400000});
      if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(now+3600000);
      return respond({success:true,user,isAdmin:user==='charles'},200,cookie(id,86400));
    }
    if (route === 'POST /api/logout') {
      db.delete(key);
      return respond({success:true},200,cookie('',0));
    }
    if (!session || session.expires <= now || !Object.hasOwn(jury,session.user))
      return error(401,'Entre novamente para continuar.');
    const {user} = session;
    const isAdmin = user === 'charles';
    if (route === 'GET /api/session') return respond({user,isAdmin});
    const prefix = 'vote:' + user + ':';
    const votes = prefix => Array.from(db.list({prefix}), ([, value]) => value);
    if (route === 'GET /api/my-votes') return respond({votes:votes(prefix)});
    if (route === 'POST /api/vote') {
      if (closed) return error(423,'Votação encerrada.');
      const {school,scores,comment=''} = body;
      if (!schools.includes(school) || typeof comment !== 'string' || comment.length > 5000 ||
          !scores || Object.keys(scores).length !== criteria.length ||
          !criteria.every(c => Number.isInteger(scores[c]) && scores[c]>=1 && scores[c]<=10))
        return error(400,'Confira as notas e o comentário.');
      db.put(prefix+school,{user,school,scores,comment});
      return respond({success:true});
    }
    if (!isAdmin) return error(403,'Acesso restrito à administração.');
    if (route === 'POST /api/encerrar-votacao') {
      db.put('closed',true);
      return respond({success:true});
    }
    if (route === 'GET /api/results') {
      if (!closed) return error(423,'Urna trancada.');
      return respond({votes:votes('vote:'),schools,criteria});
    }
    if (route === 'GET /api/backup')
      return respond({geradoEm:new Date(),votes:votes('vote:')},200,{'Content-Disposition':'attachment; filename="boca-de-urna.json"'});
    return error(404,'Rota inexistente.');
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
