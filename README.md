# Sabores da Canastra — Delivery, ERP e PDV

Monorepo do ecossistema de delivery, ERP e PDV: um produto B2B único, com
cinco aplicativos e um backend centralizado. Os aplicativos lidam com os
mesmos dados, mas cada um tem um processo próprio — e cada dado tem um dono.

O desenho completo está em
[docs/ecossistema-delivery-erp-pdv.md](docs/ecossistema-delivery-erp-pdv.md).

## O ecossistema

- **ERP** — a retaguarda e dona dos dados: vendas, clientes, cadastro de tudo
  que a loja vende, preço do presencial e do delivery no mesmo cadastro e o
  formato da loja (só delivery, só física ou os dois). Quem usa é a empresa,
  nunca o cliente final. É no ERP que uma venda pode ser cancelada,
  desfeita, ressarcida ou devolvida, com registro.
- **PDV** — somente lançamento de venda presencial, na mão do funcionário:
  comanda da mesa, fechamento com a notinha e pagamento registrado por forma
  (cartão, dinheiro, Pix ou dividido). Sem etapa de aprovação, porque a
  conferência humana já aconteceu no balcão. A venda lançada mora no ERP.
- **Cliente** — o aplicativo de quem pede: vê o cardápio de delivery, monta os
  adicionais, informa o endereço e paga. O pagamento é uma reserva
  condicionada à aceitação da loja; se o restaurante recusar, o dinheiro é
  devolvido e a operação é desfeita.
- **Restaurante** — a operação do delivery acontecendo agora: recebe o
  pedido, avalia com o histórico do cliente, aceita ou recusa, prepara, chama
  o entregador e cuida do cardápio de delivery sem duplicar cadastro — item
  que já existe no ERP é unificado por correspondência, não recriado.
- **Entregador** — empresa com CNPJ prestando o serviço de entrega: mapa com
  os restaurantes da rede, rotas até a loja e até o cliente, valor, tempo e
  quilometragem antes de aceitar. Recebe pela distância do restaurante até o
  cliente e coleta o pedido informando o código da entrega.
- **API** — o backend centralizado que os aplicativos compartilham, dono do
  schema e da lógica de negócio comum.

## Estado atual

ERP, PDV e API são os aplicativos em construção ativa: interfaces
independentes, implantáveis separadamente, com autenticação compartilhada e
backend único. O PDV já implementa venda offline com sincronização,
histórico, cancelamentos e correção auditável de pagamentos; o ERP mantém o
espaço administrativo dos módulos de cadastro, receitas, estoque e finanças,
que entram por etapas. O detalhamento está em
[docs/arquitetura-web.md](docs/arquitetura-web.md).

Os aplicativos do delivery ainda não são produto: `apps/restaurant` é um
protótipo HTML/Tailwind do aplicativo do restaurante (pedidos, cardápio e
editor de item, com dados locais), e `apps/client` e `apps/driver` ainda são
a base HTML de onde os aplicativos do cliente e do entregador vão sair.

## Mapa do monorepo

### Aplicativos (`apps/`)

| Pasta             | O que é                                                               |
| ----------------- | --------------------------------------------------------------------- |
| `apps/erp`        | ERP web (TanStack Start), em `erp.brunosrz.com`                       |
| `apps/pdv`        | PDV web (TanStack Start), em `pdv.brunosrz.com`, com venda offline    |
| `apps/api`        | Worker Hono interno: schema D1, autenticação e lógica compartilhada   |
| `apps/restaurant` | Protótipo HTML/Tailwind do aplicativo do restaurante                  |
| `apps/client`     | Base HTML do futuro aplicativo do cliente (ainda não implementado)    |
| `apps/driver`     | Base HTML do futuro aplicativo do entregador (ainda não implementado) |

### Pacotes (`packages/`)

| Pasta                    | O que é                                                        |
| ------------------------ | -------------------------------------------------------------- |
| `packages/ui`            | Componentes, tema e shell compartilhados entre ERP e PDV       |
| `packages/sync`          | Contrato de sincronização offline do PDV (`@sabores/pdv-sync`) |
| `packages/i18n`          | Mensagens e preferências de idioma (Paraglide, pt-BR e en)     |
| `packages/assets`        | Marca, fontes e arquivos públicos compartilhados               |
| `packages/design-system` | Tokens de design, reexportados de `packages/ui`                |

Fora disso: `docs/` guarda a documentação, `utils/` os utilitários de
manutenção (marca, releases, traduções) e o `SConstruct` da raiz concentra os
alvos de publicação na Cloudflare.

## Como rodar

Pré-requisitos: Node.js e pnpm (a versão está fixada em `packageManager` no
`package.json` da raiz). Na raiz do repositório:

```sh
pnpm install
pnpm dev:api
pnpm dev:erp
pnpm dev:pdv
```

A API responde em `http://127.0.0.1:3000` com simuladores locais dos recursos
Cloudflare. Antes do primeiro uso é preciso copiar o arquivo de segredos de
exemplo e aplicar as migrations ao D1 local — o passo a passo está no
[README da API](apps/api/README.md). ERP e PDV têm instruções próprias nos
seus READMEs: [apps/erp/README.md](apps/erp/README.md) e
[apps/pdv/README.md](apps/pdv/README.md).

O protótipo do restaurante não tem build: é HTML estático servido da própria
pasta.

```sh
cd apps/restaurant
python3 -m http.server 8000
```

## Testes e checks

Scripts reais da raiz (`package.json`):

```sh
pnpm test:web         # UI + ERP + PDV
pnpm test:api
pnpm test:sync
pnpm lint:web
pnpm typecheck:web
pnpm build:web        # ERP + PDV
pnpm lint:docs        # markdownlint da documentação
```

## Publicação

Os alvos de publicação ficam no `SConstruct` da raiz e exigem `uv`, `pnpm`,
Node.js, SCons, Wrangler autenticado e `.env` local:

```sh
scons help          # lista os alvos e os pré-requisitos
scons api-preview   # migrations remotas + somente a API privada
scons preview       # API + ERP + PDV em preview
scons prod          # produção
```

## Documentação

- [docs/ecossistema-delivery-erp-pdv.md](docs/ecossistema-delivery-erp-pdv.md)
  — o ecossistema detalhado: papel de cada aplicativo, dono de cada dado e
  como tudo se integra.
- [docs/arquitetura-web.md](docs/arquitetura-web.md) — arquitetura dos apps
  web: backend e banco compartilhados, sessões e bibliotecas.
- [docs/protocolo-sincronizacao-pdv.md](docs/protocolo-sincronizacao-pdv.md)
  — envelope de operação, fila offline e integridade da sincronização do PDV.
- [docs/json-contract.md](docs/json-contract.md) — contrato JSON de
  importação/exportação do sistema Python legado.
- [docs/migracao-d1.md](docs/migracao-d1.md) — migração do SQLite e da
  planilha legados para o D1.
- [docs/metodologia.md](docs/metodologia.md) — metodologia financeira do
  sistema Python legado.

## Convenções

- Branches `feat/`, `fix/` ou `chore/`, com nomes formais, sem número de
  issue e sem o termo `codex`.
- Títulos e corpos de PR em português, com resumo, validação e referências;
  PR que implementa uma issue inclui `Closes #N`.
- As regras completas para agentes — incluindo a revisão completa pelo
  CodeRabbit — estão no [AGENTS.md](AGENTS.md).
