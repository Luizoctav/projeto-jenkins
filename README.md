# Laboratório Jenkins - Teste e Deploy em Produção

1. Puxa o código do **GitHub**.
2. Executa os **testes automatizados** (`node --test`, buscando `projeto/tests/*.test.js`). Se houver erro de sintaxe ou falha em algum teste, o pipeline para e **não** altera produção.
3. Constrói a **imagem Docker** da aplicação (`gestao-horarios-app:build-<N>`).
4. Faz o **deploy em produção** na porta `19091` e testa `/health` (com rollback automático para a imagem anterior caso o container não suba).
---

## Estrutura do projeto

```text
projeto-jenkins/
├── compose.yaml               # Sobe o Jenkins (porta 19090) com acesso ao Docker
├── .env.example               # Modelo de variáveis de ambiente (copie para .env na raiz)
├── iniciar.bat                # Cria .env na raiz e sobe o Jenkins no Windows
├── jenkins/
│   ├── Dockerfile             # Jenkins + Node.js 22 + Docker CLI + plugins
│   ├── plugins.txt            # Plugins essenciais (JCasC, Pipeline, Git, JUnit)
│   └── jenkins.yaml           # Usuário admin configurado via JCasC (sem criar jobs)
└── projeto/
    ├── Jenkinsfile            # Pipeline: 1. Testes -> 2. Build da Imagem -> 3. Deploy em Produção
    ├── Dockerfile             # Imagem da aplicação em produção (Node 22 Alpine)
    ├── specs/requisitos.md    # Regras simples de conflito de horários
    ├── src/horarios.js        # Regra de negócio
    ├── src/server.js          # Servidor web HTTP (página inicial + /health + /api/conflito)
    └── tests/horarios.test.js # Casos de teste automatizados (nativos do Node.js)
```

---

## Passo a passo

### 0. Preparação do repositório

1. Faça um **Fork** deste repositório para a sua própria conta do GitHub (`https://github.com/<seu-usuario>/projeto-jenkins`).
2. Clone **o seu fork** na sua máquina:
   ```powershell
   git clone https://github.com/<seu-usuario>/projeto-jenkins.git
   cd projeto-jenkins
   ```

### 1. Configurar `.env` e subir o Jenkins (Windows PowerShell)

Basta executar o script na raiz do projeto (ele cria o `.env` automaticamente na primeira vez e sobe o container):

```powershell
.\iniciar.bat
```

*(Ou manualmente: copie `.env.example` para `.env` na raiz, defina `JENKINS_ADMIN_PASSWORD` e rode `docker compose up -d --build`.)*

Para ver a senha gerada e acompanhar a inicialização até aparecer `Jenkins is fully up and running`:

```powershell
Get-Content .env
docker compose logs -f jenkins
```

### 2. Acessar o Jenkins e criar o Pipeline manualmente

1. Abra `http://localhost:19090`.
2. Faça login com usuário `admin` e a senha do arquivo `.env`.
3. Clique em **+ Novo Item** (*+ New Item*):
   - Nome: `projeto-es` (ou outro nome de sua preferência)
   - Tipo: **Pipeline** -> **OK**
4. Em **Triggers** *(opcional, pois o `Jenkinsfile` também ativa sozinho após o 1º build)*:
   - Marque **Consultar periodicamente o SCM** (*Poll SCM*) — cuidado para **não** marcar *Construir periodicamente*.
   - Em **Agenda** (*Schedule*), digite **5 asteriscos separados por espaço**:
     ```text
     * * * * *
     ```
5. Na seção **Pipeline**:
   - **Definition:** `Pipeline script from SCM`
   - **SCM:** `Git`
   - **Repository URL:** `https://github.com/<seu-usuario>/projeto-jenkins.git`
   - **Credentials:** `- none -` (para repositório público não precisa de token)
   - **Branch Specifier:** `*/main`
   - **Script Path:** `projeto/Jenkinsfile`
6. Clique em **Save**.

### 3. Executar, ver os testes e acessar a aplicação em produção

1. Na página do job, clique em **Construir agora** (*Build Now*).
2. Para inspecionar o resultado da execução, clique no número do build (ex.: **`#1`**) no canto esquerdo:
   - **Saída do Console** (*Console Output*): mostra todo o log (incluindo linha exata caso haja erro de sintaxe ou falha).
   - **Resultado dos Testes** (*Test Result*) -> clique em **`(root)`** -> clique em **`test`**: lista individualmente os 5 casos de teste executados a partir de `projeto/tests/horarios.test.js`.
3. Com as 3 etapas verdes, acesse a aplicação publicada em produção:
   - **Aplicação:** `http://localhost:19091`
   - **Health check:** `http://localhost:19091/health`

A partir daí, a cada **1 minuto** o Jenkins consulta o GitHub: sempre que você fizer `git commit` e `git push`, ele testa e publica a nova versão automaticamente.

### 4. Testar bloqueio de deploy em caso de falha

1. Abra `projeto/src/horarios.js` e troque **os dois** `<` por `<=`:
   ```js
   exports.conflito = (a, b) => a.dia === b.dia && a.inicio <= b.fim && b.inicio <= a.fim;
   ```
2. Salve o arquivo, faça commit e push:
   ```powershell
   git add projeto/src/horarios.js
   git commit -m "test: simula defeito em horarios adjacentes"
   git push
   ```
3. Aguarde até 1 minuto (ou clique em **Construir agora**):
   - A etapa **1. Testes** falha no caso `horários adjacentes não conflitam`.
   - As etapas **2. Build da Imagem** e **3. Deploy em Produção** são puladas (*skipped*).
   - `http://localhost:19091` permanece no ar com a versão anterior funcionando sem interrupção.
4. Restaure os dois `<` em `projeto/src/horarios.js`, salve, faça `git commit` e `git push`: os testes voltam a passar e um novo `build #N` entra em produção.

---

## Comandos úteis (PowerShell)

```powershell
# Rodar os testes localmente
node --test projeto/tests/horarios.test.js

# Ver containers em execução
docker ps

# Parar o Jenkins preservando os dados
docker compose down

# Remover apenas o container da aplicação em produção
docker rm -f gestao-horarios-app

# Apagar Jenkins, volumes e imagens locais (destrutivo; exige .env na raiz)
docker compose down -v --rmi local
```
