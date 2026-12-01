# Laboratório Jenkins — Teste e Deploy em Produção

Projeto enxuto para demonstrar **CI/CD** com Jenkins e Docker:

1. Puxa o código do **GitHub**.
2. Executa os **testes automatizados** (`node --test`). Se algum teste falhar, o pipeline para e **não** altera produção.
3. Constrói a **imagem Docker** da aplicação (`gestao-horarios-app:build-<N>`).
4. Faz o **deploy em produção** na porta `19091` e testa `/health` (com rollback automático para a imagem anterior caso o container não suba).

> **Aviso:** o `compose.yaml` monta `/var/run/docker.sock` dentro do Jenkins para permitir o deploy local em containers. Use apenas em ambiente didático local.

---

## Estrutura do projeto

```text
projeto-jenkins/
├── compose.yaml              # Sobe o Jenkins (porta 19090) com acesso ao Docker
├── .env.example              # Variáveis de ambiente (copie para .env)
├── iniciar.bat               # Cria .env e sobe o Jenkins no Windows
├── jenkins/
│   ├── Dockerfile            # Jenkins + Node.js 22 + Docker CLI + plugins
│   ├── plugins.txt           # Plugins essenciais (JCasC, Pipeline, Git, JUnit)
│   └── jenkins.yaml          # Usuário admin configurado via JCasC (sem criar jobs)
└── projeto/
    ├── Jenkinsfile           # Pipeline: Testes -> Build da Imagem -> Deploy em Produção
    ├── Dockerfile            # Imagem da aplicação em produção (Node 22 Alpine)
    ├── specs/requisitos.md   # Regras simples de conflito de horários
    ├── src/horarios.js       # Regra de negócio
    ├── src/server.js         # Servidor web HTTP (página inicial + /health)
    └── tests/horarios.test.js # Testes automatizados (nativos do Node.js)
```

---

## Passo a passo

### 1. Configurar `.env` e subir o Jenkins (Windows PowerShell)

```powershell
Copy-Item .env.example .env
$senha = [guid]::NewGuid().ToString('N')
(Get-Content .env) -replace '^JENKINS_ADMIN_PASSWORD=.*$', "JENKINS_ADMIN_PASSWORD=$senha" | Set-Content -Encoding ASCII .env
Get-Content .env
docker compose up -d --build
```

*(Ou execute `.\iniciar.bat`.)*

Acompanhe a inicialização até aparecer `Jenkins is fully up and running`:

```powershell
docker compose logs -f jenkins
```

### 2. Acessar o Jenkins e criar o Pipeline manualmente

1. Abra `http://localhost:19090`.
2. Faça login com usuário `admin` e a senha do arquivo `.env`.
3. Clique em **+ New Item**:
   - Nome: `gestao-horarios-deploy`
   - Tipo: **Pipeline** -> **OK**
4. Na seção **Pipeline**:
   - **Definition:** `Pipeline script from SCM`
   - **SCM:** `Git`
   - **Repository URL:** URL do seu repositório no GitHub (ex.: `https://github.com/<usuario>/projeto-jenkins.git`)
   - **Branch Specifier:** `*/main`
   - **Script Path:** `projeto/Jenkinsfile`
5. Clique em **Save**.

### 3. Rodar e ver a aplicação em produção

1. Clique em **Build Now**.
2. Quando as 3 etapas (**Testes**, **Build da Imagem**, **Deploy em Produção**) ficarem verdes, acesse:
   - Aplicação: `http://localhost:19091`
   - Health check: `http://localhost:19091/health`

A partir desse primeiro build, o `pollSCM('* * * * *')` verifica o GitHub automaticamente a cada minuto — basta fazer `git commit` e `git push` para disparar um novo deploy.

### 4. Testar bloqueio de deploy em caso de falha

1. Em `projeto/src/horarios.js`, troque `<` por `<=`.
2. Faça `git commit` e `git push`.
3. O pipeline falha na etapa **1. Testes** (teste de horários adjacentes) e **não faz deploy** — `http://localhost:19091` continua rodando a versão anterior.
4. Restaure `<`, faça `git commit` e `git push`: os testes voltam a passar e uma nova versão (`build #N`) entra em produção.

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

# Apagar Jenkins e todo o histórico/configuração (destrutivo)
docker compose down -v
```
