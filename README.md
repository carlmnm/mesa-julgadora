# Sessetembro

O Worker mesa-julgadora serve https://sessetembro.xrls.com.br/ e a API. O GitHub Pages encaminha visitantes. O Durable Object Urna mantém usuários, sessões, votos e edições.

## Administração

Entre como charles e escolha **Administrar votação**. Em **Jurados**, cadastre o nome de acesso e uma senha inicial com pelo menos oito caracteres. Toque no nome do jurado para renomear, redefinir a senha ou remover o acesso. Remover o acesso preserva as avaliações e reserva o nome até a próxima edição. Contas com votos na edição atual não podem ser renomeadas. Cada pessoa pode usar **Alterar minha senha** na tela de desfiles. A sessão dura 24 horas.

Use **Atualizar participação** para consultar as pendências, inclusive as do administrador. O encerramento exige confirmação extra quando faltam avaliações. A edição atual pode ser reaberta. O backup JSON contém votos identificados, inclusive antes do encerramento. Mantenha-o privado.

Crie uma edição de ano posterior após encerrar a atual. A nova edição começa aberta e herda contas, desfiles e critérios. Configure os nomes antes do primeiro voto. Os relatórios e backups de edições arquivadas continuam no histórico somente para consulta. O sistema não importa arquivos locais automaticamente.

## Desenvolvimento

Use Node 24 e execute `npm ci`. Para testar com uma urna descartável, crie .dev.vars com esta linha fictícia.

```
JURADOS={"charles":"fakeadmin","teste":"fake"}
```

Execute `npm run dev -- --port 8798 --persist-to "$(mktemp -d)"` e, em outro terminal, `npm test`. O teste confirma que a conta antiga teste é ignorada, grava votos fictícios, muda senhas e cria uma edição. Use um diretório novo a cada rodada.

## Publicação

Com o Wrangler autenticado, execute `npm run deploy`. O segredo JURADOS fornece somente a senha inicial de charles. Depois de uma troca pelo site, prevalece a credencial persistida na urna. O arquivo local jurados.json não é atualizado pelo painel. As novas senhas são armazenadas como hashes PBKDF2 com salt individual. Nunca publique credenciais, arquivos .dev.vars ou backups.
