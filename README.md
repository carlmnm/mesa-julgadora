# Sessetembro

Acesse https://sessetembro.xrls.com.br/. O GitHub Pages usa o arquivo da raiz para encaminhar visitantes. O Worker mesa-julgadora serve public/ e a API. O Durable Object Urna guarda votos, sessões e encerramento.

## Desenvolvimento

Use Node 24 e execute `npm ci`. Para testar com uma urna descartável, crie um arquivo local .dev.vars com a linha abaixo.

```
JURADOS={"charles":"fakeadmin","teste":"fake"}
```

Execute `npm run dev -- --port 8796 --persist-to "$(mktemp -d)"` e, em outro terminal, `npm test`. O teste grava e encerra a urna local. Use um diretório novo a cada rodada.

## Publicação

Com o Wrangler autenticado, execute `npm run deploy`. Para atualizar o segredo JURADOS, use `npx wrangler secret put JURADOS < jurados.json`. O arquivo deve mapear nomes em minúsculas para senhas em texto. Mantenha-o fora do Git. A conta charles administra a urna. As sessões duram 24 horas.

O administrador pode baixar os votos em JSON. O encerramento é definitivo para essa urna. Uma nova publicação preserva os votos e o estado da votação.
