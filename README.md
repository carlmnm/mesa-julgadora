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

Execute `npm run dev -- --port 8808 --persist-to "$(mktemp -d)"` e, em outro terminal, `npm test`. O teste confirma que a conta antiga teste é ignorada, grava votos fictícios, muda senhas e cria uma edição. Use um diretório novo a cada rodada.

## Publicação

Com o Wrangler autenticado, execute `npm run deploy`. O segredo JURADOS fornece somente a senha inicial de charles. Depois de uma troca pelo site, prevalece a credencial persistida na urna. O arquivo local jurados.json não é atualizado pelo painel. As novas senhas são armazenadas como hashes PBKDF2 com salt individual. Nunca publique credenciais, arquivos .dev.vars ou backups.

## Troféu Bixo Solto

Abra **Administrar votação → Prêmios e brincadeiras**. Busque por número, categoria ou título. Cada prêmio tem regra fixa, prévia, título, frase opcional, controle de visibilidade e restauração individual. Use `{nome}` para inserir os vencedores. Salve antes de trocar de prêmio. Os textos da edição atual são copiados para a próxima, e as preferências arquivadas ficam separadas.

O navegador calcula os destaques, omite casos sem evidência e mostra os empates. Os filtros de leitura não alteram a exportação. Para retirar um prêmio do PDF e da imagem, desmarque sua visibilidade e salve. Os critérios específicos são identificados pelo nome, sem distinguir maiúsculas e minúsculas.

As estatísticas de tempo usam os registros da urna aberta no servidor. Cada ficha guarda o primeiro envio, a última alteração e quantas mudanças efetivas ocorreram. O acesso à edição é registrado para identificar participantes sem votos. Horários exibidos no fuso de Fortaleza. O backup contém dados pessoais e deve ser guardado em local privado.

Execute `node premios.test.mjs` para testar as 69 regras com dados fictícios, sem precisar iniciar o servidor.

## Boca de urna para térmica

Em Ver resultados, expanda Boca de urna · PNG para térmica. Selecione o arquivo histórico ou o resumo da edição exibida. O PNG usa preto e branco, escala 3 do Estúdio Térmica e largura padrão de 44 mm. O aplicativo de impressão deve manter a proporção. O segredo opcional RESUMO_2026 contém a data, os totais, as médias e os comentários identificados do arquivo histórico. Os comentários ficam agrupados por desfile e podem ser ocultados antes de imprimir. A edição online permanece independente.

O administrador pode baixar boca-de-urna.txt durante a votação e no relatório de cada edição. O TXT contém JSON em UTF-8 com geradoEm e votes. Cada voto inclui user, school, scores e comment. A exportação usa a edição online, independente do arquivo histórico da térmica.
