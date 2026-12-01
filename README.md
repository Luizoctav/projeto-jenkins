# Laboratório Jenkins com IaC — Windows

Pré-requisito: Docker Desktop em execução (containers Linux). Extraia o ZIP e execute iniciar.bat. O script gera uma senha aleatória local no .env na primeira execução. Abra http://localhost:8080 após a inicialização; usuário admin, senha no .env. Não versione esse arquivo. Clique em gestao-horarios-qa > Build Now. O job é provisionado automaticamente via JCasC e Job DSL.

## Infraestrutura
- compose.yaml: container, porta, volume e montagem do projeto.
- jenkins/Dockerfile: Jenkins com Node.js e plugins.
- jenkins/plugins.txt: plugins instalados durante o build.
- jenkins/jenkins.yaml: configuração, autenticação e criação do job.
- projeto/Jenkinsfile: pipeline de preparação e testes com relatório JUnit.

## Aula
1. Execute Build Now: os dois testes devem passar.
2. Edite projeto/src/horarios.js, trocando `a.inicio < b.fim` por `a.inicio > b.fim`. Execute novamente: deve falhar. Restaure a expressão.
3. Troque os dois operadores `<` por `<=`. Execute novamente: os testes existentes devem passar, apesar do defeito em horários adjacentes.
4. Peça à IA: "Leia specs/requisitos.md, src/horarios.js e tests/horarios.test.js. Identifique lacunas e proponha testes sem alterar src/." Revise e acrescente um teste de horários adjacentes (8–10 e 10–12, esperado false). Execute novamente: deve falhar.
5. Restaure os operadores `<` e execute novamente: deve passar.

A IA é externa ao Jenkins neste laboratório. O pipeline executa testes determinísticos. O projeto é um exemplo reduzido, não uma cópia do projeto original. O job usa arquivos locais montados somente para leitura, não webhook Git. Alterações no Jenkinsfile exigem recriação/recarregamento da configuração do job; alterações nos testes e src são copiadas a cada build.

## Operação
- `docker compose logs -f jenkins`: acompanhar inicialização.
- `docker compose down`: parar preservando dados.
- `docker compose down -v`: apagar dados e histórico (destrutivo).

A primeira execução precisa de internet para baixar imagens e plugins. Não foi realizado teste de execução Docker neste ambiente. Versões de plugins não estão fixadas; para produção, fixe versões e digests, utilize agentes separados e gerenciamento de segredos.
