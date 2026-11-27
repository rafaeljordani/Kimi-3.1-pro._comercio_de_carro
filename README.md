# Vértice Motors

Plataforma full stack de demonstração para venda de veículos. Empresa, veículos, contatos institucionais e depoimentos iniciais são fictícios e sinalizados na interface. Fotografias demonstrativas obtidas no Unsplash e armazenadas localmente.

## Stack

- Next.js 16, React 19 e TypeScript
- Prisma ORM + SQLite
- Zod, bcryptjs e sessão JWT assinada em cookie HTTP-only
- CSS Modules e Lucide Icons
- Upload local de JPG, PNG e WebP

## Executar localmente

Requisito: Node.js 20.9 ou superior.

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Abra `http://localhost:3000`. O painel fica em `http://localhost:3000/admin`.

Credenciais definidas no `.env` de desenvolvimento:

- E-mail: `admin@vertice.demo`
- Senha: `Demo@123`

Troque `ADMIN_PASSWORD` e `SESSION_SECRET` antes de qualquer publicação. Se alterar as credenciais depois do primeiro seed, atualize o usuário diretamente no banco ou recrie o banco local.

## Configuração

| Variável | Uso |
|---|---|
| `DATABASE_URL` | Arquivo SQLite; padrão `file:./dev.db` |
| `SESSION_SECRET` | Assinatura da sessão; use ao menos 32 caracteres aleatórios |
| `ADMIN_NAME` | Nome do usuário criado pelo primeiro seed |
| `ADMIN_EMAIL` | Login inicial do administrador |
| `ADMIN_PASSWORD` | Senha inicial; armazenada somente como hash no banco |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | DDI + DDD + número, somente dígitos |
| `NEXT_PUBLIC_SITE_URL` | URL pública usada em metadados e sitemap |

O número `5511999999999` é apenas um placeholder de demonstração. Substitua pelo WhatsApp real antes de usar comercialmente. Os botões geram links `wa.me` com mensagens personalizadas; não há envio automático nem integração com API oficial do WhatsApp.

## Comandos

```bash
npm run dev          # desenvolvimento
npm run build        # build de produção
npm start            # servidor de produção, após build
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run db:migrate   # nova migração local
npm run db:seed      # seed idempotente
npm run test:smoke   # teste integrado; requer servidor local ativo
```

O smoke test usa as credenciais do `.env`, cria registros temporários e remove esses registros ao final.

## Estrutura

```text
prisma/                 schema, migrações e seed
public/images/          imagens locais de demonstração
public/uploads/         uploads administrativos (não versionados)
scripts/smoke.mjs       verificação ponta a ponta
src/app/(site)/         páginas e layout públicos
src/app/admin/          dashboard e gestão
src/app/api/            autenticação, leads e CRUD protegido
src/app/login/          acesso administrativo
src/components/public/  componentes da experiência pública
src/components/admin/   componentes da administração
src/lib/                banco, auth, validações e helpers
src/proxy.ts            proteção otimista das rotas administrativas
```

Toda mutação administrativa também verifica a sessão no servidor. Exclusões exigem `ADMIN`; usuários `EDITOR` podem gerenciar cadastros e imagens. Leads são armazenados no banco, sem simular envio de e-mail. O login limita cinco falhas por e-mail/IP em 15 minutos, com controle local por instância; em escala, use limitação distribuída.

## Persistência e produção

SQLite e `public/uploads` são adequados à execução local solicitada. Em produção com múltiplas instâncias ou filesystem efêmero, migre para PostgreSQL e armazenamento de objetos. Não versione `.env`, banco local ou uploads. Faça backup do banco e da pasta de uploads antes de atualizações.
