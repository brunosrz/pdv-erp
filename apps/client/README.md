# HTML

Stack de teste do briefingjs: mesmo site de referência das outras
stacks, entregando as mesmas coisas com esta lista.

Bancada sem motor: HTML puro não tem sistema de build pra encaixar — é o chão da compatibilidade, onde o briefingjs captura o estático direto. Nas outras stacks ele encaixa no motor (Nitro, Turbo, Vite...) e emite Figma em vez de código.

- HTML
- CSS puro
- Less
- JS vanilla
- Lit (status de disponibilidade no rodapé)
- SVG inline
- Monaco, xterm, pdfjs, mathjs e Lit locais, das dependências do lab
  (`package.json`, mesmas versões do lab tanstack; `bun install` na raiz
  e o `node_modules` deste lab é servido junto — sem CDN)

## SEO

Mesmo padrão do brunosrz.com: title/description, canonical, Open
Graph e Twitter `summary_large_image`, social banner 1200×630
(`social-card.png`, fonte em `social-card.svg`), favicons
16/32/180/192/512 + `site.webmanifest`, JSON-LD `ProfilePage`/
`Person`, `robots.txt` e `sitemap.xml`.

Canonical placeholder: `https://brunosrz.com/labs/html/` — trocar
quando o lab tiver URL definitiva (canonical, OG/Twitter, JSON-LD,
robots e sitemap apontam pra ela).

Só projeto público/open source aparece no site.

## Header e i18n

Header no layout do brunosrz.com original: logo (B + nome) à
esquerda, nav central (Sobre, Projetos, Trajetória), botão Contato
azul com seta e seletor PT/EN à direita; no mobile, painel atrás
do botão de menu.

Inglês via JS, sem duplicar o HTML: dicionário de tradução em
`js/main.js` trocando todos os textos da página (estáticos e
dinâmicos — cards, formulário, Monaco, terminal, grafo, markdown,
PDF e jogo). A escolha fica em `localStorage` e em `?lang=en` na
URL; o SEO declara `hreflang` pt-BR/en/x-default apontando pra
mesma página (en com `?lang=en`).

## Estado persistente

Permanência em tudo, como Zustand com persist: um estado único
(`brunosrz-lab-v1`) serializado em `localStorage`, validado na
leitura e salvo a cada mudança. Recarregar devolve a página como
estava — aba do playground ativa, arquivo e código editado no
Monaco (por arquivo e idioma), saída do Rodar, histórico/transcrição/
rascunho do terminal, markdown editado, recorde/tempo/opções/partida da Cobrinha,
foco/seleção/zoom do grafo, página/zoom/pan do PDF, idioma, formulário
preenchido e a parada selecionada na trajetória. Reset onde faz
sentido: código do editor e markdown.

A seção "Como eu trabalho" e o montador de escopo saíram: texto
genérico não combina com o resto do site e o contato já coleta a
mensagem — no lugar entrou a trajetória clicável, com a parada
selecionada persistindo no reload. Script inline no
`<head>` aplica a aba salva antes da pintura, sem flash do painel
errado.

## Editor do playground

Exemplos em TypeScript, Rust, Python, Go e GDScript no Monaco,
com saída em xterm só leitura. Rust, Python, Go e GDScript não
rodam no navegador, então a saída é simulada — mas não finge
sucesso: antes de rodar, o código é parseado de verdade por
parser dos pacotes do lab, carregado preguiçoso no primeiro clique em
Rodar — tree-sitter WASM (`web-tree-sitter` + gramáticas do
`tree-sitter-wasms`) pra TypeScript, Rust, Go e Python, e o
analisador GDScript em WASM (`@gdscript-analyzer/wasm`,
diagnósticos reais do Godot 4) pra GDScript, que não tem
gramática no `tree-sitter-wasms`.
Por cima do parse, uma validação estrutural confere o ponto de
entrada de cada exemplo (`fn main` no Rust, `def`/`import` no
Python, `package main`/`func main` no Go, `extends`/`func` no
GDScript) — texto solto tipo `aa` parseia como expressão em
Python/GDScript, mas não é o programa do exemplo. Código vazio,
texto aleatório ou sintaxe quebrada devolve erro no formato da
linguagem, com linha/coluna, em vermelho; edição válida
continua rodando. Se o pacote do parser falhar, a saída avisa que
foi só a validação estrutural de reserva, sem fingir parse.

O exemplo GDScript é o `player_fighter.gd`, recorte do
personagem da demo do AbilitySystem (branch
`fix/demo-interface-settings`): `CharacterBody2D` com filho
`ASComponent` e container `player_fighter.tres`, habilidades
`.tres` desbloqueadas e ativadas por
`try_activate_ability_by_resource`, tags de movimento, stamina
por atributo/efeito e a cue do jump chamando
`begin_jump_ability()` — não uma reimplementação do núcleo.

## Grafo do playground

Grafo real do ecossistema renderizado como o Obsidian: grafo de
força (física própria em grade espacial, sem biblioteca) com
todos os nós na mesma tela — repo → áreas → apps/pacotes/crates
→ módulos —, nós menores nos níveis profundos e rótulos que
aparecem conforme o zoom. Clicar num nó não troca de tela: a
câmera anima o zoom até ele e os vizinhos. Hover destaca os
vizinhos e apaga o resto, arrastar puxa o nó ou move a câmera,
roda do mouse e botões dão zoom, busca voa direto pra qualquer
nó, trilha mostra os ancestrais do selecionado e Voltar/Esc
retorna. Painel lateral com contagem de arquivos, linguagens,
dependências entre pacotes e link pro GitHub. Seleção, foco da
câmera e vista persistem no reload; a simulação só nasce quando
a aba abre.

Os dados não nascem no site: `grafo.json` é gerado fora, na
máquina de quem tem os clones, e commitado. Pra regenerar (na
raiz do briefingjs, clones irmãos):

```bash
python3 tools/gerar-grafo.py
# clone fora do padrão: --repo ability=/caminho/do/AbilitySystem
```

O gerador lê a estrutura de verdade dos clones (Vectora, Vectora
Bot, engine, briefingjs, bau-de-berries, hotel, AbilitySystem,
ZyrisEngine) e emite JSON versionado. A ligação AbilitySystem →
Zyris aponta pro módulo nativo `modules/ability_system` dentro da
engine (a outra distribuição do AbilitySystem é o plugin
GDExtension pro Godot comum). Repo sem clone local entra
como nó sem filhos, marcado `ausente` — nada de estrutura
inventada. Sem `grafo.json` (ex.: abrir via `file://`), a aba
mostra estado vazio/erro honesto — nenhum lab tem grafo de reserva.

## Terminal do playground

Terminal interativo (xterm.js) com comandos de verdade: `help`
lista tudo (sobre, projetos com detalhe, stack completa, contato,
`briefingjs build` simulado, `abrir <alvo>`, `tema claro|escuro`,
`idioma pt|en`, eco, data/hora, histórico, limpar e uns easter
eggs discretos), Tab completando comando e subargumento, setas
navegando o histórico e edição de linha com cursor (←/→,
Home/End, Delete, Ctrl+A/E/K/W).

Matemática calcula direto no shell, sem prefixo: `2+10`, `2x10`
(x entre operandos multiplica; em equação continua incógnita),
`sqrt(16)`, `log(100)` (base 10; `ln` é o natural), `sin(30)`
em graus, `5!`, `15% de 200`, regra de três (`regra 3 9 5`,
`3 está para 9 assim como 5 está para x`, `3/9 = 5/x`) e
equação de segundo grau (`2x^2+3x-5=0` devolve as raízes).
math.js do pacote, com parser próprio de reserva se ele falhar;
`help matematica` lista a sintaxe.

`js <código>` roda JavaScript no navegador como o console do
inspetor — `js 2+2`, variável declarada persiste entre execuções,
`console.log` é capturado, erro imprime sem quebrar o terminal e
`projetos` já vem pronto pra brincar. `js` sozinho entra no modo
JS (prompt `js>`), `.exit` sai. Transcrição, histórico e rascunho
persistem no reload, como o resto do estado.

Programação básica roda direto no shell, sem prefixo, num
interpretador próprio (sem `eval`, com limite de passos/saída):
`print("oi")`, `print(2 + 2)`, variável com ou sem
`let`/`const`/`var` (`nome = "Bruno"`, `let idade = 30`),
`if`/`else` (também `se`/`senão`), `for i in range(5): print(i)`
(também `for i = 1 to 5` e o `for` do JS), `while`/`enquanto`,
`function dobro(x) { return x * 2 }`, `len`/`upper`/`lower`/
`type` (também `tamanho`/`tipo`), lista com índice/fatia,
f-string e `input` simulado sem travar — `nome = input("Seu
nome? ")` pergunta e a próxima linha digitada vira a resposta
(Ctrl+C cancela). Sintaxe Python/JS misturada, documentada em
`help programacao` PT/EN; erro imprime sem quebrar o terminal.
Variável e função definida persistem no reload junto do estado
(`vars` lista tudo), e variável numérica sincroniza com a
matemática (`a = 5` vale pros dois lados).

> Export deste lab segue a ordem de 2026-12-28 (issue #4):
> componentes e variantes primeiro, paleta como variáveis/modes,
> idioma dentro da página, animações como troca de variante com
> Smart Animate e página única por último, com componentes e só 3 frames nela (mobile, tablet, pc).
> Tema, idioma e opção de componente não geram página. Checks em
> aberto; o modelo antigo de tela por combinação está aposentado.
