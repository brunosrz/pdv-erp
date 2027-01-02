// ---------- tipos de domínio (JSDoc, conferidos com checkJs) ----------
// O lab é JS vanilla servido direto; os tipos vivem em JSDoc e o
// tsconfig de labs/html roda o tsc em strict sobre este arquivo.
// Valor que sobrevive em localStorage / JSON: recursivo, sem função.
/**
 * @typedef {"pt" | "en"} Idioma
 * @typedef {"claro" | "escuro"} Tema
 * @typedef {"editor" | "terminal" | "grafo" | "markdown" | "pdf" | "jogo"} AbaPlayground
 * @typedef {"briefingjs" | "vectora" | "imagens" | "healthcheck" | "ability"} ArquivoPlayground
 * @typedef {"vectora" | "sistemas" | "jogos" | "web" | "briefingjs"} FrenteTrajetoria
 * @typedef {"nome" | "stack" | "tipo"} OrdenacaoRepos
 * @typedef {string | number | boolean | null | ValorPersistido[] | { [chave: string]: ValorPersistido }} ValorPersistido
 * @typedef {{ x: number, y: number }} CelulaJogo
 * @typedef {{ cobra: CelulaJogo[], dir: CelulaJogo, comidas: CelulaJogo[], obstaculos: CelulaJogo[], tempo: number }} PartidaSalva
 * @typedef {{ texto: string, erro: boolean }} SaidaEditor
 * @typedef {{ pergunta: string, resto: string }} AguardandoInput
 * @typedef {{ t: "cmd" | "out", v: string }} EntradaTranscricao
 * @typedef {{ variaveis: { [nome: string]: ValorPersistido }, constantes: string[], funcoes: { [nome: string]: string } }} ProgramaTerminal
 * @typedef {{ historico: string[], transcricao: EntradaTranscricao[] | null, rascunho: string, programa: ProgramaTerminal, aguardandoInput: AguardandoInput | null }} EstadoTerminal
 * @typedef {{ recorde: number, melhorTempo: number, musica: number, mudo: boolean, volume: number, comidas: number, obstaculos: number, partida: PartidaSalva | null }} EstadoJogo
 * @typedef {{ pagina: number, escala: number, x: number | null, y: number | null }} EstadoPdf
 * @typedef {{ nome: string, email: string, whatsapp: string, mensagem: string }} EstadoFormulario
 * @typedef {{ k: number, x: number, y: number }} VistaGrafo
 * @typedef {{
 *   idioma: Idioma,
 *   tema: Tema,
 *   aba: AbaPlayground,
 *   arquivo: ArquivoPlayground,
 *   codigos: { [arquivo: string]: { [idioma: string]: string } },
 *   saida: SaidaEditor | null,
 *   terminal: EstadoTerminal,
 *   markdown: { [idioma: string]: string },
 *   jogo: EstadoJogo,
 *   grafoNo: string | null,
 *   grafoFoco: string | null,
 *   grafoVista: VistaGrafo,
 *   grafoCameraVersao: number,
 *   pdf: EstadoPdf,
 *   trajetoria: FrenteTrajetoria,
 *   formulario: EstadoFormulario,
 *   ordenacao: OrdenacaoRepos | null,
 * }} EstadoLab
 * @typedef {{ message: string, saidaParcial?: string }} ErroComMensagem
 * @typedef {{ indice: number, tipo: "comentario" | "string" }} ErroMascara
 * @typedef {{ texto: string, erro: ErroMascara | null }} ResultadoMascara
 * @typedef {{ linha: number, recuo: number, bloco: boolean, continuacao: boolean }} LinhaAnteriorIndentacao
 */
// Bibliotecas do pacote local expostas em window (Monaco, xterm,
// math.js) e módulos carregados sob demanda (tree-sitter, pdfjs):
// só a superfície que este arquivo usa, nada de tipo genérico.
/**
 * @typedef {{ readonly __modeloMonaco: unique symbol }} ModeloMonaco
 * @typedef {{ getValue: () => string, setValue: (valor: string) => void, getModel: () => ModeloMonaco | null, layout: () => void, onDidChangeModelContent: (aoMudar: () => void) => void }} EditorMonaco
 * @typedef {{ base: string, inherit: boolean, rules: { token: string, foreground: string, fontStyle?: string }[], colors: { [cor: string]: string } }} TemaMonaco
 * @typedef {{ value: string, language: string, theme: string, automaticLayout: boolean, fixedOverflowWidgets: boolean, wordWrap: string, wrappingIndent: string, scrollbar: { horizontal: string }, minimap: { enabled: boolean }, fontFamily: string, fontSize: number, lineHeight: number, padding: { top: number, bottom: number }, renderLineHighlight: string, scrollBeyondLastLine: boolean }} OpcoesEditorMonaco
 * @typedef {{ defineTheme: (nome: string, tema: TemaMonaco) => void, setTheme: (nome: string) => void, create: (elemento: HTMLElement, opcoes: OpcoesEditorMonaco) => EditorMonaco, setModelLanguage: (modelo: ModeloMonaco | null, linguagem: string) => void }} MonacoEditorApi
 * @typedef {[RegExp, string] | [RegExp, { cases: { [caso: string]: string } }]} RegraMonarch
 * @typedef {{ comments: { lineComment: string }, brackets: string[][], autoClosingPairs: { open: string, close: string }[] }} ConfiguracaoLinguagemMonaco
 * @typedef {{ keywords: string[], types: string[], tokenizer: { root: RegraMonarch[] } }} ProvedorTokensMonarch
 * @typedef {{ getLanguages: () => { id: string }[], register: (linguagem: { id: string, extensions: string[], aliases: string[] }) => void, setLanguageConfiguration: (id: string, config: ConfiguracaoLinguagemMonaco) => void, setMonarchTokensProvider: (id: string, provedor: ProvedorTokensMonarch) => void }} MonacoLanguagesApi
 * @typedef {{ editor: MonacoEditorApi, languages: MonacoLanguagesApi }} MonacoGlobal
 * @typedef {{ (modulos: string[], sucesso: () => void, erro: () => void): void, config: (config: { paths: { [nome: string]: string } }) => void }} RequireAmd
 * @typedef {{ fit: () => void }} FitAddonXterm
 * @typedef {{ loadAddon: (addon: FitAddonXterm) => void, open: (elemento: HTMLElement) => void, write: (texto: string) => void, writeln: (texto: string) => void, reset: () => void, scrollToBottom: () => void, focus: () => void, clear: () => void, onData: (aoDigitar: (dados: string) => void) => void }} TerminalXterm
 * @typedef {{ convertEol?: boolean, allowTransparency?: boolean, disableStdin?: boolean, fontFamily?: string, fontSize?: number, fontWeight?: number, fontWeightBold?: number, lineHeight?: number, letterSpacing?: number, cursorBlink?: boolean, cursorStyle?: string, cursorInactiveStyle?: string, scrollback?: number, theme?: { [cor: string]: string } }} OpcoesTerminalXterm
 * @typedef {new (opcoes: OpcoesTerminalXterm) => TerminalXterm} ConstrutorTerminalXterm
 * @typedef {{ re: number, im: number }} NumeroComplexo
 * @typedef {number | NumeroComplexo} ValorMatematico
 * @typedef {(...args: number[]) => number} FuncaoMatematicaPropria
 * @typedef {{ [nome: string]: ValorMatematico | ((...args: number[]) => ValorMatematico) }} EscopoMathJs
 * @typedef {{ evaluate: (expressao: string, escopo: EscopoMathJs) => ValorMatematico, sqrt: (valor: number) => ValorMatematico }} MathJsGlobal
 * @typedef {Window & typeof globalThis & {
 *   monaco?: MonacoGlobal,
 *   __monacoEditor?: EditorMonaco,
 *   __monacoFallback?: HTMLTextAreaElement,
 *   require?: RequireAmd,
 *   MonacoEnvironment?: { baseUrl: string },
 *   Terminal?: ConstrutorTerminalXterm,
 *   FitAddon?: { FitAddon: new () => FitAddonXterm },
 *   __termLab?: TerminalXterm,
 *   math?: MathJsGlobal,
 * }} JanelaLab
 * @typedef {{ readonly __gramaticaTreeSitter: unique symbol }} GramaticaTreeSitter
 * @typedef {{ isError: boolean, isMissing: boolean, hasError: boolean, type: string, startIndex: number, endIndex: number, startPosition: { row: number, column: number }, children: NoTreeSitter[] }} NoTreeSitter
 * @typedef {{ setLanguage: (gramatica: GramaticaTreeSitter) => void, parse: (codigo: string) => { rootNode: NoTreeSitter } }} ParserTreeSitter
 * @typedef {{ Parser: (new () => ParserTreeSitter) & { init: (opcoes: { locateFile: () => string }) => Promise<void> }, Language: { load: (url: string) => Promise<GramaticaTreeSitter> } }} ModuloTreeSitter
 * @typedef {{ severity: string, message: string, range: { start: number, end: number } }} DiagnosticoGdscript
 * @typedef {{ openDocument: (uri: string, codigo: string, versao: null) => void, diagnostics: (uri: string) => DiagnosticoGdscript[] }} AnalisadorGdscript
 * @typedef {{ default: () => Promise<void>, Analyzer: new () => AnalisadorGdscript }} ModuloGdscript
 * @typedef {{ width: number, height: number }} ViewportPdf
 * @typedef {{ getViewport: (opcoes: { scale: number }) => ViewportPdf, render: (opcoes: { canvas: HTMLCanvasElement, viewport: ViewportPdf }) => { promise: Promise<void> } }} PaginaPdf
 * @typedef {{ numPages: number, getPage: (numero: number) => Promise<PaginaPdf> }} DocumentoPdf
 * @typedef {{ GlobalWorkerOptions: { workerSrc: string }, getDocument: (opcoes: { data: Uint8Array }) => { promise: Promise<DocumentoPdf> } }} ModuloPdfjs
 * @typedef {{ zoom: number, x: number | null, y: number | null }} VistaPdf
 * @typedef {{ largura: number, altura: number }} TamanhoPaginaPdf
 * @typedef {{ id: number, x: number, y: number, vistaX: number | null, vistaY: number | null, tipo: string, moveu: boolean }} ArrastoPdf
 * @typedef {{ distancia: number, vista: VistaPdf, centro: { x: number, y: number } }} PinchPdf
 * @typedef {["capa", string, string, string] | ["metricas", [string, string][]] | ["h2" | "p" | "nota", string] | ["lista", string[]] | ["tabela", string[], string[][], number[]]} BlocoRelatorioPdf
 * @typedef {{ rodape: string, paginas: BlocoRelatorioPdf[][] }} RelatorioPdf
 */
// Grafo: dados do grafo.json e layout com física.
/**
 * @typedef {{ nome: string, arquivos: number }} LinguagemGrafo
 * @typedef {{ id: string, nome: string, tipo: string, pai: string | null, filhos: string[], caminho: string, link: string, arquivos: number, linguagens: LinguagemGrafo[], descricao?: { pt: string, en: string }, pacote?: string, arquivos_lista?: string[], ausente?: boolean }} NoGrafoBruto
 * @typedef {{ de: string, para: string, tipo: string }} ArestaGrafoBruta
 * @typedef {{ versao: number, geradoEm: string, fonte: string, raiz: string, nos: NoGrafoBruto[], arestas: ArestaGrafoBruta[] }} DadosGrafo
 * @typedef {NoGrafoBruto & { profundidade: number, repo: string, descendentes: number, grau: number, indice: number, raio: number, carga: number, raizCarga: number, x: number, y: number, ancoraX: number, ancoraY: number, vx: number, vy: number, fixoX: number | null, fixoY: number | null }} NoGrafo
 * @typedef {{ de: NoGrafo, para: NoGrafo, tipo: string, distancia: number, forca: number }} LigacaoGrafo
 * @typedef {{ x: Float32Array, y: Float32Array, vx: Float32Array, vy: Float32Array, raio: Float32Array, raizCarga: Float32Array, ancoraX: Float32Array, ancoraY: Float32Array, ancoraForca: Float32Array, fixo: Uint8Array }} FisicaGrafo
 * @typedef {{ de: Int32Array, para: Int32Array, distancia: Float32Array, forca: Float32Array, pesoDe: Float32Array, pesoPara: Float32Array }} FisicaLigacoesGrafo
 * @typedef {{ nos: NoGrafo[], porId: Map<string, NoGrafo>, ligacoes: LigacaoGrafo[], vizinhos: Map<string, Set<string>>, raiz: NoGrafo, fisica: FisicaGrafo, fisicaLigacoes: FisicaLigacoesGrafo }} LayoutGrafo
 * @typedef {{ no: string | null, foco: string | null, vista: VistaGrafo }} EntradaHistoricoGrafo
 * @typedef {{ x: number, y: number, vista: VistaGrafo, moveu: boolean, noId: string | null, noX: number | null | undefined, noY: number | null | undefined }} ArrastoGrafo
 * @typedef {{ distancia: number, vista: VistaGrafo, centro: { x: number, y: number } }} PinchGrafo
 */
// Programação básica do terminal: valor do interpretador, ambiente,
// contexto de execução, sinal de controle e comando do shell.
/**
 * @typedef {{ tipo: "numero", valor: number, inicio: number, fim: number } | { tipo: "texto" | "ftexto" | "nome" | "simbolo" | "fim", valor: string, inicio: number, fim: number }} TokenProg
 * @typedef {{ nome: string, padrao: ExpressaoProg | null }} ParametroProg
 * @typedef {{ tipo: "numero", valor: number } | { tipo: "texto" | "ftexto", valor: string } | { tipo: "bool", valor: boolean } | { tipo: "nulo" } | { tipo: "nome", nome: string } | { tipo: "lista", itens: ExpressaoProg[] } | { tipo: "objeto", itens: { chave: string, valor: ExpressaoProg }[] } | { tipo: "grupo", valor: ExpressaoProg } | { tipo: "funcaoExpr", nome: string | null, params: ParametroProg[], corpo: DeclaracaoProg[] } | { tipo: "unario", op: string, valor: ExpressaoProg } | { tipo: "incremento", nome: string, delta: number } | { tipo: "binario", op: string, esq: ExpressaoProg, dir: ExpressaoProg } | { tipo: "atribuicao", alvo: ExpressaoProg, op: string, valor: ExpressaoProg } | { tipo: "chamada", funcao: ExpressaoProg, args: ExpressaoProg[] } | { tipo: "indice", objeto: ExpressaoProg, indice: ExpressaoProg | null } | { tipo: "fatia", objeto: ExpressaoProg, de: ExpressaoProg | null, ate: ExpressaoProg | null } | { tipo: "propriedade", objeto: ExpressaoProg, nome: string }} ExpressaoProg
 * @typedef {{ tipo: "expressao", expr: ExpressaoProg } | { tipo: "declaracao", constante: boolean, itens: { nome: string, valor: ExpressaoProg }[] } | { tipo: "se", condicao: ExpressaoProg, entao: DeclaracaoProg[], senao: DeclaracaoProg[] | null } | { tipo: "paraJs", inicio: DeclaracaoProg | null, condicao: ExpressaoProg, passo: ExpressaoProg | null, corpo: DeclaracaoProg[] } | { tipo: "paraCada", variavel: string, iteravel: ExpressaoProg, corpo: DeclaracaoProg[] } | { tipo: "paraContagem", variavel: string, de: ExpressaoProg, ate: ExpressaoProg, passo: ExpressaoProg | null, corpo: DeclaracaoProg[] } | { tipo: "enquanto", condicao: ExpressaoProg, corpo: DeclaracaoProg[] } | { tipo: "funcao", nome: string, params: ParametroProg[], corpo: DeclaracaoProg[], fonte: string } | { tipo: "retorno", valor: ExpressaoProg } | { tipo: "pare" } | { tipo: "continue" }} DeclaracaoProg
 * @typedef {ExpressaoProg | DeclaracaoProg} NoProg
 * @typedef {{ vars: { [nome: string]: ValorPrograma }, constantes: Set<string>, pai: AmbienteProg | null }} AmbienteProg
 * @typedef {{ __progFuncao: true, nome: string | null, params: ParametroProg[], corpo: DeclaracaoProg[], env: AmbienteProg, fonte: string | null }} FuncaoProg
 * @typedef {string | number | boolean | null | ValorPrograma[] | { [chave: string]: ValorPrograma } | FuncaoProg} ValorPrograma
 * @typedef {{ saida: string[], passos: number, profundidade: number }} ContextoProg
 * @typedef {(args: ValorPrograma[], ctx: ContextoProg) => ValorPrograma} FuncaoEmbutidaProg
 * @typedef {{ __sinal?: string, valor?: ValorPrograma, saidaParcial?: string }} SinalProgLancado
 * @typedef {{ alias?: string[], comArgumento?: boolean, run: (args: string) => string | null }} ComandoTerminal
 */
// Cobrinha: partida em andamento (a salva é PartidaSalva, acima).
/**
 * @typedef {"pronto" | "jogando" | "pausado" | "fim"} FasePartida
 * @typedef {{ cobra: CelulaJogo[], dir: CelulaJogo, fila: CelulaJogo[], comidas: CelulaJogo[], obstaculos: CelulaJogo[], tempo: number, fase: FasePartida, raf: number, ultimoQuadro: number, acumulador: number, recordesConsolidados: boolean, novoRecorde: boolean, novoMelhorTempo: boolean }} PartidaCobrinha
 */
// Elemento que o index.html garante: se sumir do markup, falha na
// hora nomeando o seletor, em vez de TypeError solto mais adiante.
/**
 * @template {Element} T
 * @param {T | null} elemento
 * @param {string} seletor
 * @returns {T}
 */
function exigirElemento(elemento, seletor) {
  if (!elemento) throw new Error(`elemento ausente no markup: ${seletor}`);
  return elemento;
}
const janela = /** @type {JanelaLab} */ (window);
// Erro lançado pode não ser Error (código do visitante no Rodar/js):
// lê a message do mesmo jeito que o código sempre leu.
/**
 * @param {unknown} erro
 * @returns {string}
 */
function mensagemDeErro(erro) {
  return /** @type {string} */ (/** @type {ErroComMensagem} */ (erro).message);
}

// ---------- estado único persistente (Zustand + persist, em vanilla) ----------
// Tudo que o visitante mexe sobrevive ao reload: aba do playground,
// arquivo e código editado no editor, saída do Rodar, histórico e
// conteúdo do terminal, markdown, recorde do Snake, nó do grafo,
// página/zoom do PDF, idioma, parada da trajetória e formulário.
// Um objeto só,
// serializado em localStorage, validado na leitura (valor fora da
// whitelist ou grande demais cai pro padrão) e salvo a cada mudança
// — digitação com debounce curto + flush ao sair da página.
const ESTADO_CHAVE = "brunosrz-lab-v1";
/** @type {AbaPlayground[]} */
const ABAS = ["editor", "terminal", "grafo", "markdown", "pdf", "jogo"];
/** @type {ArquivoPlayground[]} */
const ARQUIVOS = ["briefingjs", "vectora", "imagens", "healthcheck", "ability"];
/** @returns {EstadoLab} */
const estadoPadrao = () => ({
  idioma: "pt",
  tema: "escuro",
  aba: "editor",
  arquivo: "briefingjs",
  codigos: {}, // { arquivo: { pt, en } } só quando editado
  saida: null, // { texto, erro } da última execução
  terminal: {
    historico: [],
    transcricao: null,
    rascunho: "",
    // Programação básica do terminal: variável/função definida
    // sobrevive ao reload, e até um input() esperando resposta.
    programa: { variaveis: {}, constantes: [], funcoes: {} },
    aguardandoInput: null, // { pergunta, resto } com placeholder
  },
  markdown: {}, // { pt, en } só quando editado
  // Cobrinha: recordes, música da vez, opções do tabuleiro,
  // volume (50% de fábrica) e partida salva.
  jogo: {
    recorde: 3,
    melhorTempo: 0,
    musica: 0,
    mudo: false,
    volume: 0.5,
    comidas: 2,
    obstaculos: 2,
    partida: null,
  },
  grafoNo: null, // nó selecionado no grafo
  grafoFoco: null, // nó que a câmera enquadra; null = ecossistema
  grafoVista: { k: 1, x: 0, y: 0 }, // zoom/pan do grafo
  grafoCameraVersao: 2, // 2 = câmera Obsidian (mesma tela, zoom no nó)
  // PDF: página + câmera (zoom dentro do viewport fixo e pan);
  // x/y null = página centrada/no topo, como ao abrir.
  pdf: { pagina: 1, escala: 1, x: null, y: null },
  trajetoria: "vectora", // frente selecionada na trajetória
  formulario: { nome: "", email: "", whatsapp: "", mensagem: "" },
  ordenacao: null,
});
/**
 * @param {unknown} v
 * @param {number} max
 * @returns {string | null}
 */
const textoSalvo = (v, max) => (typeof v === "string" ? v.slice(0, max) : null);
// Registro vindo do JSON salvo: objeto com chaves, valores ainda
// desconhecidos até cada campo ser validado abaixo.
/**
 * @param {unknown} valor
 * @returns {valor is { [chave: string]: unknown }}
 */
function ehRegistro(valor) {
  return valor !== null && typeof valor === "object";
}
/**
 * @param {unknown} bruto
 * @returns {EstadoLab}
 */
function sanitizarEstado(bruto) {
  const padrao = estadoPadrao();
  if (!ehRegistro(bruto)) return padrao;
  const estado = { ...padrao };
  const idiomaBruto = bruto.idioma;
  if (idiomaBruto === "en" || idiomaBruto === "pt") {
    estado.idioma = idiomaBruto;
  }
  const temaBruto = bruto.tema;
  if (temaBruto === "claro" || temaBruto === "escuro") {
    estado.tema = temaBruto;
  }
  const abaBruta = bruto.aba;
  if (
    typeof abaBruta === "string" &&
    ABAS.includes(/** @type {AbaPlayground} */ (abaBruta))
  ) {
    estado.aba = /** @type {AbaPlayground} */ (abaBruta);
  }
  const arquivoBruto =
    bruto.arquivo === "briefingjs" ? "briefingjs" : bruto.arquivo;
  if (
    typeof arquivoBruto === "string" &&
    ARQUIVOS.includes(/** @type {ArquivoPlayground} */ (arquivoBruto))
  ) {
    estado.arquivo = /** @type {ArquivoPlayground} */ (arquivoBruto);
  }
  if (ehRegistro(bruto.codigos)) {
    for (const arquivo of ARQUIVOS) {
      const porIdioma =
        bruto.codigos[arquivo] ??
        (arquivo === "briefingjs" ? bruto.codigos.briefingjs : undefined);
      if (!ehRegistro(porIdioma)) continue;
      /** @type {{ [idioma: string]: string }} */
      const limpo = {};
      for (const lang of ["pt", "en"]) {
        const codigo = textoSalvo(porIdioma[lang], 60000);
        if (codigo !== null) limpo[lang] = codigo;
      }
      if (Object.keys(limpo).length) estado.codigos[arquivo] = limpo;
    }
  }
  if (ehRegistro(bruto.saida)) {
    const texto = textoSalvo(bruto.saida.texto, 20000);
    if (texto !== null) {
      estado.saida = { texto, erro: bruto.saida.erro === true };
    }
  }
  if (ehRegistro(bruto.terminal)) {
    const t = bruto.terminal;
    if (Array.isArray(t.historico)) {
      estado.terminal.historico = t.historico
        .filter(
          /** @param {unknown} v @returns {v is string} */ (v) =>
            typeof v === "string",
        )
        .map((v) => v.slice(0, 1000))
        .slice(-100);
    }
    if (Array.isArray(t.transcricao)) {
      estado.terminal.transcricao = t.transcricao
        .filter(
          /** @param {unknown} e @returns {e is EntradaTranscricao} */ (e) =>
            ehRegistro(e) &&
            (e.t === "cmd" || e.t === "out") &&
            typeof e.v === "string",
        )
        .map((e) => ({ t: e.t, v: e.v.slice(0, 6000) }))
        .slice(-300);
    }
    estado.terminal.rascunho = textoSalvo(t.rascunho, 1000) ?? "";
    if (ehRegistro(t.programa)) {
      const p = t.programa;
      /** @param {string} n */
      const nomeValido = (n) => /^[A-Za-z_$][\w$]*$/.test(n);
      if (ehRegistro(p.variaveis)) {
        for (const [nome, valor] of Object.entries(p.variaveis).slice(0, 50)) {
          if (!nomeValido(nome)) continue;
          try {
            if (JSON.stringify(valor).length <= 4000) {
              estado.terminal.programa.variaveis[nome] =
                /** @type {ValorPersistido} */ (valor);
            }
          } catch {
            /* valor não serializável: fora */
          }
        }
      }
      if (Array.isArray(p.constantes)) {
        estado.terminal.programa.constantes = p.constantes
          .filter(
            /** @param {unknown} n @returns {n is string} */ (n) =>
              typeof n === "string" && nomeValido(n),
          )
          .slice(0, 50);
      }
      if (ehRegistro(p.funcoes)) {
        for (const [nome, fonte] of Object.entries(p.funcoes).slice(0, 20)) {
          const texto = textoSalvo(fonte, 2000);
          if (nomeValido(nome) && texto !== null) {
            estado.terminal.programa.funcoes[nome] = texto;
          }
        }
      }
    }
    if (ehRegistro(t.aguardandoInput)) {
      const pergunta = textoSalvo(t.aguardandoInput.pergunta, 500);
      const resto = textoSalvo(t.aguardandoInput.resto, 2000);
      if (pergunta !== null && resto !== null) {
        estado.terminal.aguardandoInput = { pergunta, resto };
      }
    }
  }
  if (ehRegistro(bruto.markdown)) {
    for (const lang of ["pt", "en"]) {
      const texto = textoSalvo(bruto.markdown[lang], 20000);
      if (texto !== null) estado.markdown[lang] = texto;
    }
  }
  if (ehRegistro(bruto.jogo)) {
    const recorde = Math.trunc(Number(bruto.jogo.recorde));
    // Recorde antigo era em pontos (10 por mordida); o da Cobrinha
    // é o tamanho dela. Valor grande demais cai pra conversão.
    if (Number.isFinite(recorde) && recorde > 0) {
      estado.jogo.recorde = Math.min(
        recorde > 324 ? Math.floor(recorde / 10) + 3 : recorde,
        324,
      );
    }
    const melhorTempo = Number(bruto.jogo.melhorTempo);
    if (Number.isFinite(melhorTempo) && melhorTempo > 0) {
      estado.jogo.melhorTempo = Math.min(melhorTempo, 86400);
    }
    const musica = Math.trunc(Number(bruto.jogo.musica));
    // Como no jogo.gd dele: cada visita avança pra próxima música.
    estado.jogo.musica = Number.isFinite(musica)
      ? (Math.abs(musica) + 1) % 3
      : 0;
    estado.jogo.mudo = bruto.jogo.mudo === true;
    const volume = Number(bruto.jogo.volume);
    if (Number.isFinite(volume)) {
      estado.jogo.volume = Math.min(1, Math.max(0, volume));
    }
    /**
     * @param {unknown} valor
     * @param {number} min
     * @param {number} max
     * @param {number} padrao
     */
    const quantidade = (valor, min, max, padrao) => {
      const numero = Math.trunc(Number(valor));
      return Number.isFinite(numero)
        ? Math.min(max, Math.max(min, numero))
        : padrao;
    };
    estado.jogo.comidas = quantidade(bruto.jogo.comidas, 1, 8, 2);
    estado.jogo.obstaculos = quantidade(bruto.jogo.obstaculos, 0, 12, 2);
    const partida = bruto.jogo.partida;
    /**
     * @param {unknown} lista
     * @param {number} min
     * @param {number} max
     * @returns {lista is CelulaJogo[]}
     */
    const celulasValidas = (lista, min, max) =>
      Array.isArray(lista) &&
      lista.length >= min &&
      lista.length <= max &&
      lista.every(
        (c) =>
          ehRegistro(c) &&
          typeof c.x === "number" &&
          typeof c.y === "number" &&
          Number.isInteger(c.x) &&
          Number.isInteger(c.y) &&
          c.x >= 0 &&
          c.x < 18 &&
          c.y >= 0 &&
          c.y < 18,
      );
    if (
      ehRegistro(partida) &&
      celulasValidas(partida.cobra, 3, 324) &&
      celulasValidas(partida.comidas, 1, 8) &&
      celulasValidas(partida.obstaculos, 0, 12) &&
      ehRegistro(partida.dir) &&
      typeof partida.dir.x === "number" &&
      typeof partida.dir.y === "number" &&
      [partida.dir.x, partida.dir.y].every((v) => [-1, 0, 1].includes(v)) &&
      Math.abs(partida.dir.x) + Math.abs(partida.dir.y) === 1
    ) {
      const tempo = Number(partida.tempo);
      estado.jogo.partida = {
        cobra: partida.cobra,
        dir: /** @type {CelulaJogo} */ (partida.dir),
        comidas: partida.comidas,
        obstaculos: partida.obstaculos,
        tempo: Number.isFinite(tempo) ? Math.min(Math.max(tempo, 0), 86400) : 0,
      };
    }
  }
  if (typeof bruto.grafoNo === "string") {
    estado.grafoNo = bruto.grafoNo.slice(0, 160);
  }
  // Vista salva pelo drill-down antigo não vale na câmera nova
  // (o mundo mudou de tamanho): seleção fica, câmera reenquadra.
  if (bruto.grafoCameraVersao === 2) {
    if (typeof bruto.grafoFoco === "string") {
      estado.grafoFoco = bruto.grafoFoco.slice(0, 160);
    }
    if (ehRegistro(bruto.grafoVista)) {
      const k = Number(bruto.grafoVista.k);
      const x = Number(bruto.grafoVista.x);
      const y = Number(bruto.grafoVista.y);
      if (Number.isFinite(k)) {
        estado.grafoVista.k = Math.min(8, Math.max(0.16, k));
      }
      if (Number.isFinite(x))
        estado.grafoVista.x = Math.min(6000, Math.max(-6000, x));
      if (Number.isFinite(y))
        estado.grafoVista.y = Math.min(6000, Math.max(-6000, y));
    }
  }
  if (ehRegistro(bruto.pdf)) {
    const pagina = Math.trunc(Number(bruto.pdf.pagina));
    const escala = Number(bruto.pdf.escala);
    if (Number.isFinite(pagina) && pagina >= 1) {
      estado.pdf.pagina = Math.min(pagina, 999);
    }
    if (Number.isFinite(escala)) {
      estado.pdf.escala = Math.min(4, Math.max(0.6, escala));
    }
    for (const eixo of /** @type {("x" | "y")[]} */ (["x", "y"])) {
      const valor = bruto.pdf[eixo];
      if (typeof valor === "number" && Number.isFinite(valor)) {
        estado.pdf[eixo] = Math.min(6000, Math.max(-6000, valor));
      }
    }
  }
  // Frentes paralelas (não fases): estado antigo migra — "ia" era o
  // Vectora, "agora" era o briefingjs, "inicio" cai no produto principal.
  /** @type {{ [frente: string]: FrenteTrajetoria }} */
  const frentesMigradas = {
    vectora: "vectora",
    sistemas: "sistemas",
    jogos: "jogos",
    web: "web",
    briefingjs: "briefingjs",
    ia: "vectora",
    agora: "briefingjs",
    inicio: "vectora",
  };
  const frenteMigrada = frentesMigradas[String(bruto.trajetoria)];
  if (frenteMigrada) estado.trajetoria = frenteMigrada;
  if (ehRegistro(bruto.formulario)) {
    for (const campo of /** @type {("nome" | "email" | "whatsapp" | "mensagem")[]} */ ([
      "nome",
      "email",
      "whatsapp",
      "mensagem",
    ])) {
      estado.formulario[campo] =
        textoSalvo(bruto.formulario[campo], 5000) ?? "";
    }
  }
  const ordenacaoBruta = bruto.ordenacao;
  if (
    ordenacaoBruta === "nome" ||
    ordenacaoBruta === "stack" ||
    ordenacaoBruta === "tipo"
  ) {
    estado.ordenacao = ordenacaoBruta;
  }
  return estado;
}
function carregarEstado() {
  try {
    const bruto = JSON.parse(localStorage.getItem(ESTADO_CHAVE) ?? "null");
    if (bruto) return sanitizarEstado(bruto);
    // Migração da chave antiga de idioma solta.
    const migrado = estadoPadrao();
    if (localStorage.getItem("idioma") === "en") migrado.idioma = "en";
    return sanitizarEstado(migrado);
  } catch {
    return estadoPadrao();
  }
}
const estado = carregarEstado();
/** @type {number | null} */
let salvarTimer = null;
function salvarEstado() {
  if (salvarTimer !== null) clearTimeout(salvarTimer);
  salvarTimer = null;
  try {
    localStorage.setItem(ESTADO_CHAVE, JSON.stringify(estado));
    // Chaves antigas já migradas: o estado é um só agora.
    localStorage.removeItem("idioma");
    localStorage.removeItem("brunosrz-escopo-v1");
  } catch {
    // localStorage cheio/indisponível: a página segue sem persistir.
  }
}
function salvarEstadoAgendado() {
  if (salvarTimer !== null) clearTimeout(salvarTimer);
  // Serializar o estado inteiro (código, transcrição, markdown)
  // fora do caminho do clique/digitação: debounce + idle. Quem
  // fechar a página antes disso cai no flush do pagehide.
  salvarTimer = setTimeout(() => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(salvarEstado, { timeout: 1000 });
    } else {
      salvarEstado();
    }
  }, 250);
}
addEventListener("pagehide", salvarEstado);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") salvarEstado();
});

// ---------- i18n PT/EN (dicionário JS, sem duplicar o HTML) ----------
// O inglês é aplicado trocando os textos da página pelo dicionário
// abaixo; o conteúdo dinâmico (cards, terminal, grafo...) lê `idioma`
// ao renderizar. `?lang=en` na URL vence o estado salvo.
let idioma =
  new URLSearchParams(location.search).get("lang") === "en"
    ? "en"
    : estado.idioma;
estado.idioma = idioma;
const en = () => idioma === "en";

/** @type {{ [texto: string]: string }} */
const traducoes = {
  "Bruno Soares — Engenheiro de Software e IA Aplicada":
    "Bruno Soares — Software Engineer & Applied AI",
  "brunosrz — início": "brunosrz — home",
  "Navegação principal": "Main navigation",
  Sobre: "About",
  Projetos: "Projects",
  Trajetória: "Journey",
  Contato: "Contact",
  "Engenheiro de software · IA aplicada · Produtos":
    "Software engineer · Applied AI · Products",
  "Transformo ideias complexas em": "I turn complex ideas into",
  "software útil.": "useful software.",
  "Sou Bruno Soares, engenheiro de software independente que desenvolve produtos com IA, sistemas backend e interfaces cuidadosas. Conecto decisões de produto a código que roda.":
    "I'm Bruno Soares, an independent software engineer building AI products, backend systems and thoughtful interfaces. I connect product decisions to code that runs.",
  "Conheça meus projetos": "See my projects",
  "Abrir o playground": "Open the playground",
  "São João Batista do Glória, MG · Brasil":
    "São João Batista do Glória, MG · Brazil",
  "construindo em público": "building in public",
  "visão de produto": "product vision",
  "engenharia profunda": "deep engineering",
  "IA com responsabilidade": "responsible AI",
  "Aberto a novos desafios": "Open to new challenges",
  "O que eu construo": "What I build",
  "Logo do Vectora": "Vectora logo",
  "Logo do briefingjs": "briefingjs logo",
  "Logo do bau-de-berries": "bau-de-berries logo",
  "Logo do AbilitySystem": "AbilitySystem logo",
  "Logo do hotel": "hotel logo",
  "Logo do Vectora Bot": "Vectora Bot logo",
  Produto: "Product",
  "Espaço para explorar runtimes de agentes, workbenches de desenvolvimento e IA sob controle humano.":
    "A space to explore agent runtimes, development workbenches and AI under human control.",
  "Ver projeto →": "View project →",
  "Código ⇄ Figma sem redesenhar: plugin, builder que builda o app inteiro, extensão de navegador e de VS Code.":
    "Code ⇄ Figma without redesigning: a Figma plugin, a builder that builds the whole app, a browser extension and a VS Code extension.",
  "Rede social de um grupo de desenvolvimento de jogos, a caminho de virar loja de jogos e assets; monorepo com backend em Workers.":
    "Social network for a game development group, on its way to becoming a game and asset store; a monorepo with a Workers backend.",
  "Framework open source, orientado a dados, para Godot 4.x em C++ e GDExtension: hierarquia de tags, fases de habilidades e predição multiplayer.":
    "Open source, data-oriented framework for Godot 4.x in C++ and GDExtension: tag hierarchy, ability phases and multiplayer prediction.",
  "Projeto de 2022 para o Casa Grande Hotel: design no Figma, primeira versão em WordPress e agora refeito em HTML/CSS responsivo, com SEO completo.":
    "2022 project for Casa Grande Hotel: designed in Figma, first version in WordPress and now rebuilt in responsive HTML/CSS, with complete SEO.",
  "Agente de IA self-hosted para GitHub, WhatsApp, Slack, Discord e Telegram, rodando o próprio modelo.":
    "Self-hosted AI agent for GitHub, WhatsApp, Slack, Discord and Telegram, running your own model.",
  "Frentes em paralelo, desde 2020.": "Parallel fronts, since 2020.",
  "Comecei em 2020 com Java, publiquei jogo no GameMaker, trabalhei com WordPress, aprendi Godot, passei por FlutterFlow, WeWeb e Figma e em 2024 passei a programar sites com Next.js e Hono; hoje meu foco é a interseção entre engenharia de engines e agentes de IA. As barras são proporcionais ao tempo, de 2020 até hoje, e as frentes seguem em paralelo. Clique numa frente — ela fica salva pra quando você voltar.":
    "I started in 2020 with Java, published a game in GameMaker, worked with WordPress, learned Godot, went through FlutterFlow, WeWeb and Figma and in 2024 started programming websites with Next.js and Hono; today my focus is the intersection of engine engineering and AI agents. The bars are proportional to time, from 2020 to today, and the fronts run in parallel. Click a front — it stays saved for when you come back.",
  "Frentes da trajetória": "Journey fronts",
  "desde mai/2026 · ativa": "since May 2026 · active",
  "Vectora — produto principal": "Vectora — main product",
  "desde 2025 · ativa": "since 2025 · active",
  "Sistemas offline-first": "Offline-first systems",
  "Jogos e motor no Godot": "Games and engine in Godot",
  "desde out/2026 · ativa": "since Oct 2026 · active",
  "Web e produtos públicos": "Web and public products",
  "desde dez/2026 · ativa": "since Dec 2026 · active",
  "briefingjs — uma frente entre várias":
    "briefingjs — one front among several",
  "O Vectora é o produto principal: runtime de agentes e workbench de desenvolvimento em que cada passo vira evento observável e escrita só roda com aprovação humana. Começou no vectora-old, hoje é uma org com engine e Vectora Bot — e segue em desenvolvimento ativo.":
    "Vectora is the main product: an agent runtime and development workbench where every step becomes an observable event and writes only run with human approval. It started as vectora-old and is now an org with an engine and Vectora Bot — still in active development.",
  Dados: "Data",
  Tópicos: "Topics",
  "Repos e tecnologias": "Repos and technologies",
  "Gráfico de repos públicos por linguagem principal":
    "Chart of public repos by primary language",
  "Repos públicos por linguagem principal · brunosrz + vectora-company (27 repos)":
    "Public repos by primary language · brunosrz + vectora-company (27 repos)",
  Próximo: "Next",
  "Projetos em destaque": "Featured projects",
  Laboratório: "Lab",
  "Mexa, quebre, recarregue — cada aba é um pedaço do que eu construo, rodando de verdade nesta página, e o estado sobrevive ao reload.":
    "Poke it, break it, reload it — each tab is a piece of what I build, actually running on this page, and the state survives a reload.",
  Grafo: "Graph",
  Jogo: "Game",
  "~/brunosrz/playground/jogo": "~/brunosrz/playground/snake",
  "Cobrinha, a minha do Godot": "Cobrinha, my Godot snake",
  "A Cobrinha que eu fiz na Godot, refeita aqui: tabuleiro 18×18, comidas e obstáculos configuráveis e as músicas originais revezando. Pontos são o tamanho dela; recorde, tempo e partida ficam salvos.":
    "The snake game I built in Godot, remade here: 18×18 board, configurable foods and obstacles, and the original music rotating. Score is her length; best, time, and the match stay saved.",
  Pontos: "Score",
  Recorde: "Best",
  Comidas: "Foods",
  Obstáculos: "Obstacles",
  Continuar: "Resume",
  Reiniciar: "Restart",
  "Jogo da Cobrinha jogável": "Playable Cobrinha game",
  "Pausado — aperte as setas, WASD ou espaço para continuar.":
    "Paused — press the arrow keys, WASD, or space to continue.",
  Tempo: "Time",
  "Melhor tempo": "Best time",
  Mutar: "Mute",
  "~/brunosrz/playground/grafo": "~/brunosrz/playground/graph",
  "ao vivo": "live",
  Fonte: "Source",
  Prévia: "Preview",
  Saída: "Output",
  "~/brunosrz/playground/relatorio-briefingjs.pdf":
    "~/brunosrz/playground/briefingjs-report.pdf",
  Arquivos: "Files",
  "Editor de código Monaco": "Monaco code editor",
  Rodar: "Run",
  "Saída aparece aqui.": "Output shows up here.",
  "Saída do código (terminal)": "Code output (terminal)",
  "Terminal interativo": "Interactive terminal",
  'Comandos: help, print("oi"), 2+10, projetos, briefingjs build':
    'Commands: help, print("hi"), 2+10, projects, briefingjs build',
  "Grafo do ecossistema de projetos": "Project ecosystem graph",
  Ecossistema: "Ecosystem",
  "Clique num nó pra ver descrição e link do repo.":
    "Click a node to see its description and repo link.",
  "dados reais dos repos": "real repo data",
  Voltar: "Back",
  "Diminuir zoom do grafo": "Zoom graph out",
  "Aumentar zoom do grafo": "Zoom graph in",
  Centralizar: "Center",
  "Ver tudo": "Fit all",
  "Buscar no grafo": "Search the graph",
  "Todos os nós reais na mesma tela, como no Obsidian: clique num nó e a câmera dá zoom nele e nos vizinhos. Arraste um nó ou o fundo, roda do mouse dá zoom.":
    "Every real node on one screen, Obsidian-style: click a node and the camera zooms to it and its neighbors. Drag a node or the background, mouse wheel zooms.",
  "Dados reais dos clones locais (tools/gerar-grafo.py). Todos os nós na mesma tela: clique e a câmera dá zoom no nó e nos vizinhos; arraste um nó ou o fundo, roda dá zoom, Esc volta.":
    "Real data from local clones (tools/gerar-grafo.py). Every node on one screen: click and the camera zooms to the node and its neighbors; drag a node or the background, wheel zooms, Esc goes back.",
  "Markdown editável": "Editable Markdown",
  "Código ⇄ Figma": "Code ⇄ Figma",
  ", sem redesenhar.": ", without redesigning.",
  "Plugin pro Figma": "Figma plugin",
  "Builder que builda o app inteiro": "Builder that builds the whole app",
  "Extensão de navegador": "Browser extension",
  "Extensão de VS Code": "VS Code extension",
  "Promessa não é entrega: a gente mede.":
    "A promise is not delivery: we measure.",
  Anterior: "Previous",
  "Página 1": "Page 1",
  Próxima: "Next",
  "Relatório técnico do briefingjs em PDF": "briefingjs technical report PDF",
  "Relatório técnico do briefingjs em PDF via pdfjs. Arraste pra navegar; a roda do mouse dá zoom dentro da página.":
    "briefingjs technical report PDF via pdfjs. Drag to pan; the mouse wheel zooms inside the page.",
  "Relatório técnico do briefingjs renderizado com pdfjs. Arraste pra navegar; a roda do mouse dá zoom dentro da página.":
    "briefingjs technical report rendered with pdfjs. Drag to pan; the mouse wheel zooms inside the page.",
  "Vamos conversar": "Let's talk",
  "Tem um problema interessante": "Have an interesting problem",
  "para resolver?": "to solve?",
  "Estou aberto a conversas sobre engenharia de software, IA aplicada, ferramentas para devs e desenvolvimento de produtos. Conte o que você está criando.":
    "I'm open to conversations about software engineering, applied AI, developer tools and product development. Tell me what you're building.",
  "Conversa direta": "Direct conversation",
  "Sem intermediário: você fala com quem projeta, constrói e entrega.":
    "No middleman: you talk to the person who designs, builds and delivers.",
  "Problema antes da solução": "Problem before solution",
  "Primeiro entender o que precisa existir; a stack vem depois, a serviço do produto.":
    "First understand what needs to exist; the stack comes after, serving the product.",
  "Feature, não só código": "Features, not just code",
  "Entrega com a qualidade e a agilidade que ela precisa: testes, CI e distribuição.":
    "Delivered with the quality and speed it needs: tests, CI and distribution.",
  "Conte o que você está criando": "Tell me what you're building",
  "Preencha e a mensagem sai pronta; respondo pelo e-mail que você deixar.":
    "Fill it in and the message is ready to go; I'll reply to the email you leave.",
  Nome: "Name",
  Mensagem: "Message",
  Enviar: "Send",
  "Mensagem pronta pra enviar. Obrigado!": "Message ready to send. Thank you!",
  "Engenheiro de software independente · IA aplicada":
    "Independent software engineer · Applied AI",
  "Voltar ao topo": "Back to top",
  "Aberto a conversas sobre engenharia de software, IA aplicada, ferramentas para devs e desenvolvimento de produtos.":
    "Open to conversations about software engineering, applied AI, developer tools and product development.",
  "Meu GitHub": "My GitHub",
  Fechar: "Close",
};
const traducoesInversas = Object.fromEntries(
  Object.entries(traducoes).map(([pt, eng]) => [eng, pt]),
);

function traduzirEstaticos() {
  const mapa = en() ? traducoes : traducoesInversas;
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(no) {
        const pai = no.parentElement;
        if (
          !pai ||
          pai.closest("script, style, textarea, #xterm, #saida-xterm, #monaco")
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    },
  );
  /** @type {Node[]} */
  const nos = [];
  while (walker.nextNode()) nos.push(walker.currentNode);
  for (const no of nos) {
    const textoNo = no.textContent ?? "";
    const chave = textoNo.replace(/\s+/g, " ").trim();
    if (mapa[chave]) {
      no.textContent = textoNo.replace(
        /^(\s*)[\s\S]*?(\s*)$/,
        `$1${mapa[chave]}$2`,
      );
    }
  }
  for (const el of document.querySelectorAll("[aria-label], [alt]")) {
    for (const attr of ["aria-label", "alt"]) {
      const valor = el.getAttribute(attr);
      if (valor && mapa[valor]) el.setAttribute(attr, mapa[valor]);
    }
  }
  document.title = en()
    ? traducoes["Bruno Soares — Engenheiro de Software e IA Aplicada"]
    : "Bruno Soares — Engenheiro de Software e IA Aplicada";
  const descricao = en()
    ? "Independent software engineer creating AI products, development tools and full-stack systems."
    : "Engenheiro de software independente criando produtos com IA, ferramentas para desenvolvimento e sistemas full stack.";
  for (const meta of document.querySelectorAll(
    'meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]',
  )) {
    meta.setAttribute("content", descricao);
  }
  for (const meta of document.querySelectorAll(
    'meta[property="og:title"], meta[name="twitter:title"]',
  )) {
    meta.setAttribute("content", document.title);
  }
  document
    .querySelector('meta[property="og:locale"]')
    ?.setAttribute("content", en() ? "en_US" : "pt_BR");
}

// ---------- dados ----------
// Badges: só tópico do produto em si (topics reais do GitHub),
// nada de stack/framework — isso já está na coluna Stack da tabela.
// AbilitySystem não tem topics no repo: domínio do produto.
const projetos = [
  {
    nome: "Vectora",
    logo: "imagens/vectora.svg",
    topics: ["ai-assistant", "developer-tools"],
    textoEn:
      "A space to explore agent runtimes, development workbenches and AI under human control.",
    texto:
      "Espaço para explorar runtimes de agentes, workbenches de desenvolvimento e IA sob controle humano.",
    link: "https://github.com/vectora-company/vectora",
  },
  {
    nome: "briefingjs",
    logo: "imagens/briefingjs.svg",
    topics: ["figma"],
    textoEn:
      "Code ⇄ Figma without redesigning: a Figma plugin, a builder that builds the whole app, a browser extension and a VS Code extension.",
    texto:
      "Código ⇄ Figma sem redesenhar: plugin, builder que builda o app inteiro, extensão de navegador e de VS Code.",
    link: "https://github.com/brunosrz/briefingjs",
  },
  {
    nome: "bau-de-berries",
    logo: "imagens/bau-de-berries.webp",
    topics: ["social-network", "game-store"],
    textoEn:
      "Social network for a game development group, on its way to becoming a game and asset store; a monorepo with a Workers backend.",
    texto:
      "Rede social de um grupo de desenvolvimento de jogos, a caminho de virar loja de jogos e assets; monorepo com backend em Workers.",
    link: "https://github.com/brunosrz/bau-de-berries",
  },
  {
    nome: "AbilitySystem",
    logo: "imagens/ability-system.svg",
    topics: ["game-development", "multiplayer"],
    textoEn:
      "Open source, data-oriented framework for Godot 4.x in C++ and GDExtension: tag hierarchy, ability phases and multiplayer prediction.",
    texto:
      "Framework open source, orientado a dados, para Godot 4.x em C++ e GDExtension: hierarquia de tags, fases de habilidades e predição multiplayer.",
    link: "https://github.com/brunosrz/AbilitySystem",
  },
  {
    nome: "hotel",
    logo: "imagens/hotel.webp",
    topics: ["hotel", "landing-page"],
    textoEn:
      "2022 project for Casa Grande Hotel: designed in Figma, first version in WordPress and now rebuilt in responsive HTML/CSS, with complete SEO.",
    texto:
      "Projeto de 2022 para o Casa Grande Hotel: design no Figma, primeira versão em WordPress e agora refeito em HTML/CSS responsivo, com SEO completo.",
    link: "https://github.com/brunosrz/hotel",
  },
  {
    nome: "Vectora Bot",
    logo: "imagens/vectora-bot.svg",
    topics: ["ai-agent", "self-hosted"],
    textoEn:
      "Self-hosted AI agent for GitHub, WhatsApp, Slack, Discord and Telegram, running your own model.",
    texto:
      "Agente de IA self-hosted para GitHub, WhatsApp, Slack, Discord e Telegram, rodando o próprio modelo.",
    link: "https://github.com/vectora-company/vectora-bot",
  },
];

const repos = [
  {
    nome: "AbilitySystem",
    stack: "C++ + GDExtension",
    tipo: "game-development, multiplayer",
    tipoEn: "game-development, multiplayer",
  },
  {
    nome: "bau-de-berries",
    stack: "TanStack + Workers",
    tipo: "social-network, game-store",
    tipoEn: "social-network, game-store",
  },
  {
    nome: "hotel",
    stack: "HTML + CSS",
    tipo: "hotel, landing-page",
    tipoEn: "hotel, landing-page",
  },
  { nome: "briefingjs", stack: "TypeScript", tipo: "figma", tipoEn: "figma" },
  {
    nome: "Vectora",
    stack: "TanStack + Rust",
    tipo: "ai-assistant, developer-tools",
    tipoEn: "ai-assistant, developer-tools",
  },
  {
    nome: "Vectora Bot",
    stack: "TypeScript + Bun",
    tipo: "ai-agent, self-hosted",
    tipoEn: "ai-agent, self-hosted",
  },
];

// Contagem real via gh api em 26/12/2026: repos públicos (sem fork)
// de brunosrz + vectora-company, por linguagem principal do GitHub.
// 27 repos, 4 sem linguagem. React e CSS não entram.
const tecnologias = [
  { nome: "TypeScript", valor: 8 },
  { nome: "Python", valor: 6 },
  { nome: "HTML", valor: 3 },
  { nome: "C++", valor: 2 },
  { nome: "GDScript", valor: 2 },
  { nome: "Rust", valor: 1 },
];

// ---------- tema ----------
const raiz = document.documentElement;
raiz.dataset.tema = estado.tema;
// Mesmo botão de tema do lab tanstack: sol no escuro, lua no
// claro; troca, persiste e acompanha o comando `tema` do terminal.
const ICONE_SOL =
  '<circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />';
const ICONE_LUA = '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />';
/** @param {Tema} novo */
function aplicarTema(novo) {
  estado.tema = novo;
  raiz.dataset.tema = novo;
  exigirElemento(
    document.getElementById("tema-icone"),
    "#tema-icone",
  ).innerHTML = novo === "escuro" ? ICONE_SOL : ICONE_LUA;
  salvarEstado();
  janela.monaco?.editor?.setTheme(novo === "claro" ? "vs" : "brunosrz");
}
exigirElemento(document.getElementById("tema-icone"), "#tema-icone").innerHTML =
  estado.tema === "escuro" ? ICONE_SOL : ICONE_LUA;
exigirElemento(
  document.getElementById("botao-tema"),
  "#botao-tema",
).addEventListener("click", () => {
  aplicarTema(estado.tema === "escuro" ? "claro" : "escuro");
});

// ---------- Labs no header (igual ao lab tanstack) ----------
const labsBotao = exigirElemento(
  document.getElementById("nav-labs-botao"),
  "#nav-labs-botao",
);
const labsMenu = exigirElemento(
  document.getElementById("labs-menu"),
  "#labs-menu",
);
function fecharLabs() {
  labsMenu.hidden = true;
  labsBotao.setAttribute("aria-expanded", "false");
}
labsBotao.addEventListener("click", () => {
  const abrir = labsMenu.hidden;
  labsMenu.hidden = !abrir;
  labsBotao.setAttribute("aria-expanded", String(abrir));
});
document.addEventListener("click", (e) => {
  if (
    !labsMenu.hidden &&
    !(e.target instanceof Element && e.target.closest(".nav-labs"))
  )
    fecharLabs();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !labsMenu.hidden) {
    fecharLabs();
    labsBotao.focus();
  }
});
for (const item of labsMenu.querySelectorAll("a")) {
  item.addEventListener("click", fecharLabs);
}

// ---------- menu mobile (layout do header original) ----------
const menuBotao = exigirElemento(
  /** @type {HTMLButtonElement | null} */ (
    document.querySelector(".menu-botao")
  ),
  ".menu-botao",
);
const navegacao = exigirElemento(
  document.getElementById("navegacao"),
  "#navegacao",
);
function rotularMenu() {
  const aberto = navegacao.classList.contains("aberta");
  menuBotao.setAttribute(
    "aria-label",
    en()
      ? aberto
        ? "Close menu"
        : "Open menu"
      : aberto
        ? "Fechar menu"
        : "Abrir menu",
  );
  menuBotao.setAttribute("aria-expanded", String(aberto));
}
menuBotao.addEventListener("click", () => {
  navegacao.classList.toggle("aberta");
  rotularMenu();
});
for (const link of navegacao.querySelectorAll("a")) {
  link.addEventListener("click", () => {
    navegacao.classList.remove("aberta");
    rotularMenu();
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navegacao.classList.contains("aberta")) {
    navegacao.classList.remove("aberta");
    rotularMenu();
    menuBotao.focus();
  }
});

// ---------- hero reveal ----------
const observador = new IntersectionObserver(
  (entradas) => {
    for (const entrada of entradas) {
      if (entrada.isIntersecting) entrada.target.classList.add("visivel");
    }
  },
  { threshold: 0.15 },
);
for (const el of document.querySelectorAll(".revela")) observador.observe(el);

// ---------- cards de projetos ----------
function desenharProjetos() {
  exigirElemento(
    document.getElementById("grade-projetos"),
    "#grade-projetos",
  ).innerHTML = projetos
    .map(
      (p) => `
    <article class="card">
      <div class="card-topo">
        <span class="card-icone"><img src="${p.logo}" alt="${en() ? `${p.nome} logo` : `Logo do ${p.nome}`}" width="30" height="30" /></span>
        <span class="badges">${p.topics.map((t) => `<span class="badge">${t}</span>`).join("")}</span>
      </div>
      <h3>${p.nome}</h3>
      <p>${en() ? p.textoEn : p.texto}</p>
      <a href="${p.link}">${en() ? "View project" : "Ver projeto"} →</a>
    </article>`,
    )
    .join("");
  exigirElemento(
    document.getElementById("carrossel-trilho"),
    "#carrossel-trilho",
  ).innerHTML = projetos
    .map(
      (p) => `
    <article class="carrossel-item">
      <span class="badges">${p.topics.map((t) => `<span class="badge">${t}</span>`).join("")}</span>
      <h3>${p.nome}</h3>
      <p>${en() ? p.textoEn : p.texto}</p>
    </article>`,
    )
    .join("");
  // Carrossel infinito igual ao do hotel: trilho triplicado, começa
  // no meio e volta pro meio ao passar das pontas.
  const trilho = exigirElemento(
    document.getElementById("carrossel-trilho"),
    "#carrossel-trilho",
  );
  trilho.innerHTML = trilho.innerHTML + trilho.innerHTML + trilho.innerHTML;
  // Cópias do loop são duplicação de implementação, não conteúdo:
  // aria-hidden + clone declarado (a captura conta à parte).
  const itensCarrossel = trilho.querySelectorAll(".carrossel-item");
  itensCarrossel.forEach((item, indice) => {
    const copia = Math.floor(indice / projetos.length);
    if (copia !== 1) {
      item.setAttribute("aria-hidden", "true");
      item.setAttribute("data-briefingjs-clone", "carrossel");
    }
  });
  requestAnimationFrame(() => {
    trilho.scrollLeft = trilho.scrollWidth / 3;
  });
}
desenharProjetos();

// ---------- carrossel: setas (padrão do hotel) ----------
const trilhoCarrossel = exigirElemento(
  document.getElementById("carrossel-trilho"),
  "#carrossel-trilho",
);
const passoCarrossel = () => {
  const item = /** @type {HTMLElement | null} */ (
    trilhoCarrossel.querySelector(".carrossel-item")
  );
  return (item?.offsetWidth ?? 340) + 16;
};
exigirElemento(
  document.querySelector(".carrossel-seta.esq"),
  ".carrossel-seta.esq",
).addEventListener("click", () => {
  trilhoCarrossel.scrollBy({ left: -passoCarrossel(), behavior: "smooth" });
});
exigirElemento(
  document.querySelector(".carrossel-seta.dir"),
  ".carrossel-seta.dir",
).addEventListener("click", () => {
  trilhoCarrossel.scrollBy({ left: passoCarrossel(), behavior: "smooth" });
});
trilhoCarrossel.addEventListener("scroll", () => {
  const largura = trilhoCarrossel.scrollWidth / 3;
  if (trilhoCarrossel.scrollLeft < largura * 0.5)
    trilhoCarrossel.scrollLeft += largura;
  else if (trilhoCarrossel.scrollLeft > largura * 1.5)
    trilhoCarrossel.scrollLeft -= largura;
});

// ---------- tabs do playground (aba ativa persiste) ----------
// Troca de aba é imediata e leve: só aria-selected + hidden, na hora
// do clique. O estilo anti-flash do <head> (que fixa o painel salvo
// com !important antes da pintura) sai na primeira ativação — sem
// isso ele congelava o painel e a aba só trocava depois do reload.
// Inicialização pesada (Monaco/xterm/pdfjs) roda depois da pintura,
// fora do caminho do clique, e o salvamento vai no debounce (o
// flush no pagehide garante a permanência mesmo fechando rápido).
/**
 * @param {AbaPlayground} aba
 * @param {{ focar?: boolean }} [opcoes]
 */
function ativarAba(aba, { focar = false } = {}) {
  if (!ABAS.includes(aba)) aba = "editor";
  if (estado.aba === "jogo" && aba !== "jogo") Cobrinha.pausar();
  estado.aba = aba;
  for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll("[data-aba]")
  )) {
    botao.setAttribute("aria-selected", String(botao.dataset.aba === aba));
  }
  for (const painel of /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll("[data-painel]")
  )) {
    painel.hidden = painel.dataset.painel !== aba;
  }
  document.getElementById("anti-flash-aba")?.remove();
  if (!["editor", "terminal", "grafo", "pdf", "jogo"].includes(aba)) return;
  requestAnimationFrame(() => {
    setTimeout(() => {
      // Clicou pra outra aba antes de inicializar: não nasce
      // Monaco/xterm/pdfjs em painel escondido; nasce quando a
      // aba abrir de verdade.
      if (estado.aba !== aba) return;
      if (aba === "editor") {
        iniciarMonaco();
        iniciarSaida();
      }
      if (aba === "terminal") iniciarTerminal(focar);
      if (aba === "grafo") iniciarGrafo();
      if (aba === "pdf") iniciarPdf();
      if (aba === "jogo") Cobrinha.iniciar();
    }, 0);
  });
}
for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
  document.querySelectorAll("[data-aba]")
)) {
  botao.addEventListener("click", () => {
    ativarAba(/** @type {AbaPlayground} */ (botao.dataset.aba), {
      focar: true,
    });
    salvarEstadoAgendado();
  });
}

// ---------- trajetória (frente selecionada persiste) ----------
// Frentes paralelas clicáveis: a frente aberta sobrevive ao reload,
// como o resto do estado — é o papel do Zustand com persist na
// stack TanStack, aqui em JS vanilla.
const paradas = [
  {
    id: "vectora",
    marco: ["desde mai/2026 · ativa", "since May 2026 · active"],
    titulo: ["Vectora — produto principal", "Vectora — main product"],
    texto: [
      "O Vectora é o produto principal: runtime de agentes e workbench de desenvolvimento em que cada passo vira evento observável e escrita só roda com aprovação humana. Começou no vectora-old (mai/2026), hoje é uma org com engine e Vectora Bot — e segue em desenvolvimento ativo.",
      "Vectora is the main product: an agent runtime and development workbench where every step becomes an observable event and writes only run with human approval. It started as vectora-old (May 2026) and is now an org with an engine and Vectora Bot — still in active development.",
    ],
    tags: ["ai-assistant", "developer-tools"],
    tagsEn: ["ai-assistant", "developer-tools"],
    link: "https://github.com/vectora-company/vectora",
    linkTexto: ["Ver projeto →", "View project →"],
  },
  {
    id: "sistemas",
    marco: ["desde 2025 · ativa", "since 2025 · active"],
    titulo: ["Sistemas offline-first", "Offline-first systems"],
    texto: [
      "Delivery e o ERP/ponto de venda offline-first são a frente mais antiga em código público: sistema que continua útil quando a rede cai e a energia oscila. A regra que nasceu aqui — útil, observável e sob controle humano — hoje vale pra todas as outras frentes.",
      "Delivery and the offline-first ERP/point of sale are the oldest front in public code: systems that stay useful when the network drops and the power flickers. The rule born here — useful, observable and under human control — now applies to every other front.",
    ],
    tags: ["offline-first", "local-first"],
    tagsEn: ["offline-first", "local-first"],
    link: "https://github.com/brunosrz/pdv-erp",
    linkTexto: ["Ver projeto →", "View project →"],
  },
  {
    id: "jogos",
    marco: ["desde 2025 · ativa", "since 2025 · active"],
    titulo: ["Jogos e motor no Godot", "Games and engine in Godot"],
    texto: [
      "Jogos no Godot desde os primeiros repos, e o motor por baixo deles: o AbilitySystem (mai/2026) é um framework em C++ e GDExtension com tags, fases de habilidade e predição multiplayer. O bau-de-berries, rede social do grupo de jogos, nasceu dessa mesma frente.",
      "Godot games since the earliest repos, and the engine under them: AbilitySystem (May 2026) is a C++ and GDExtension framework with tags, ability phases and multiplayer prediction. bau-de-berries, the game group's social network, came from this same front.",
    ],
    tags: ["game-development", "multiplayer"],
    tagsEn: ["game-development", "multiplayer"],
    link: "https://github.com/brunosrz/AbilitySystem",
    linkTexto: ["Ver projeto →", "View project →"],
  },
  {
    id: "web",
    marco: ["desde out/2026 · ativa", "since Oct 2026 · active"],
    titulo: ["Web e produtos públicos", "Web and public products"],
    texto: [
      "O brunosrz.com, o bau-de-berries e o redesign do hotel: produtos web públicos com SEO completo, responsividade por proporção e a mesma stack TanStack do Vectora. É a frente que mostra o trabalho — inclusive esta página, que é o laboratório dela.",
      "brunosrz.com, bau-de-berries and the hotel redesign: public web products with complete SEO, proportion-based responsiveness and the same TanStack stack as Vectora. This is the front that shows the work — including this page, which is its lab.",
    ],
    tags: ["social-network", "landing-page"],
    tagsEn: ["social-network", "landing-page"],
    link: "https://github.com/brunosrz/bau-de-berries",
    linkTexto: ["Ver projeto →", "View project →"],
  },
  {
    id: "briefingjs",
    marco: ["desde dez/2026 · ativa", "since Dec 2026 · active"],
    titulo: [
      "briefingjs — uma frente entre várias",
      "briefingjs — one front among several",
    ],
    texto: [
      "A frente mais nova: código ⇄ Figma sem redesenhar — builder que builda o app inteiro, plugin, extensões de navegador e VS Code, com prova em texto antes de abrir o arquivo. Importante, mas uma entre várias: nem de longe é o produto principal.",
      "The newest front: code ⇄ Figma without redesigning — a builder that builds the whole app, a plugin, browser and VS Code extensions, with a text proof before opening the file. Important, but one among several: far from the main product.",
    ],
    tags: ["figma"],
    tagsEn: ["figma"],
    link: "https://github.com/brunosrz/briefingjs",
    linkTexto: ["Ver projeto →", "View project →"],
  },
];
function desenharTrajetoria() {
  const i = en() ? 1 : 0;
  const indice = Math.max(
    0,
    paradas.findIndex((parada) => parada.id === estado.trajetoria),
  );
  const parada = paradas[indice];
  for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll("[data-parada]")
  )) {
    botao.setAttribute(
      "aria-pressed",
      String(botao.dataset.parada === parada.id),
    );
  }
  exigirElemento(
    document.getElementById("trajetoria-marco"),
    "#trajetoria-marco",
  ).textContent = parada.marco[i];
  exigirElemento(
    document.getElementById("trajetoria-titulo"),
    "#trajetoria-titulo",
  ).textContent = parada.titulo[i];
  exigirElemento(
    document.getElementById("trajetoria-texto"),
    "#trajetoria-texto",
  ).textContent = parada.texto[i];
  exigirElemento(
    document.getElementById("trajetoria-tags"),
    "#trajetoria-tags",
  ).innerHTML = (en() ? parada.tagsEn : parada.tags)
    .map((tag) => `<span class="badge">${tag}</span>`)
    .join("");
  const link = exigirElemento(
    /** @type {HTMLAnchorElement | null} */ (
      document.getElementById("trajetoria-link")
    ),
    "#trajetoria-link",
  );
  link.href = parada.link;
  link.textContent = parada.linkTexto[i];
}
for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
  document.querySelectorAll("[data-parada]")
)) {
  botao.addEventListener("click", () => {
    estado.trajetoria = /** @type {FrenteTrajetoria} */ (botao.dataset.parada);
    salvarEstadoAgendado();
    desenharTrajetoria();
  });
  botao.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const botoes = [
      .../** @type {NodeListOf<HTMLElement>} */ (
        document.querySelectorAll("[data-parada]")
      ),
    ];
    const proximo =
      botoes[
        Math.min(
          botoes.length - 1,
          Math.max(0, botoes.indexOf(botao) + (e.key === "ArrowDown" ? 1 : -1)),
        )
      ];
    proximo.focus();
    proximo.click();
  });
}
desenharTrajetoria();

// ---------- gráfico SVG na mão ----------
const svgGrafico = exigirElemento(
  /** @type {SVGSVGElement | null} */ (document.getElementById("grafico-svg")),
  "#grafico-svg",
);
const maximo = Math.max(...tecnologias.map((t) => t.valor));
svgGrafico.innerHTML = tecnologias
  .map((t, i) => {
    const altura = (t.valor / maximo) * 140;
    const x = 18 + i * 50;
    const y = 165 - altura;
    return `
      <rect x="${x}" y="${y}" width="34" height="${altura}" rx="6" fill="var(--blue)" opacity="${0.45 + (t.valor / maximo) * 0.55}"></rect>
      <text x="${x + 17}" y="${y - 8}" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="700">${t.valor}</text>
      <text x="${x + 17}" y="188" text-anchor="middle" fill="var(--muted)" font-size="10.5">${t.nome}</text>`;
  })
  .join("");

// Card flutuante ao passar o mouse, igual ao tooltip do Recharts no
// lab tanstack: destaque da coluna + nome da linguagem e "repos : N".
const figuraGrafico = exigirElemento(
  /** @type {HTMLElement | null} */ (svgGrafico.closest(".grafico")),
  ".grafico",
);
const destaqueGrafico = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "rect",
);
destaqueGrafico.setAttribute("y", "0");
destaqueGrafico.setAttribute("width", "50");
destaqueGrafico.setAttribute("height", "165");
destaqueGrafico.setAttribute("fill", "var(--blue-soft)");
destaqueGrafico.setAttribute("visibility", "hidden");
svgGrafico.prepend(destaqueGrafico);
const tooltipGrafico = document.createElement("div");
tooltipGrafico.className = "grafico-tooltip";
tooltipGrafico.hidden = true;
figuraGrafico.append(tooltipGrafico);
svgGrafico.addEventListener("pointermove", (e) => {
  const caixaSvg = svgGrafico.getBoundingClientRect();
  const x = ((e.clientX - caixaSvg.left) / caixaSvg.width) * 320;
  const i = Math.floor((x - 10) / 50);
  const tecnologia = tecnologias[i];
  if (!tecnologia || x < 10 || x > 310) {
    destaqueGrafico.setAttribute("visibility", "hidden");
    tooltipGrafico.hidden = true;
    return;
  }
  destaqueGrafico.setAttribute("x", String(10 + i * 50));
  destaqueGrafico.setAttribute("visibility", "visible");
  tooltipGrafico.innerHTML = `<p>${tecnologia.nome}</p><p class="grafico-tooltip-item">repos : ${tecnologia.valor}</p>`;
  tooltipGrafico.hidden = false;
  const caixaFigura = figuraGrafico.getBoundingClientRect();
  const largura = tooltipGrafico.offsetWidth;
  const altura = tooltipGrafico.offsetHeight;
  let esquerda = e.clientX - caixaFigura.left + 12;
  let topo = e.clientY - caixaFigura.top + 12;
  if (esquerda + largura > caixaFigura.width) {
    esquerda = e.clientX - caixaFigura.left - largura - 12;
  }
  if (topo + altura > caixaFigura.height) {
    topo = e.clientY - caixaFigura.top - altura - 12;
  }
  tooltipGrafico.style.left = `${Math.max(0, esquerda)}px`;
  tooltipGrafico.style.top = `${Math.max(0, topo)}px`;
});
svgGrafico.addEventListener("pointerleave", () => {
  destaqueGrafico.setAttribute("visibility", "hidden");
  tooltipGrafico.hidden = true;
});

// ---------- tabela ordenável ----------
const corpoTabela = exigirElemento(
  document.querySelector("#tabela-repos tbody"),
  "#tabela-repos tbody",
);
function desenharTabela() {
  const ordenacao = estado.ordenacao;
  const dados = ordenacao
    ? [...repos].sort((a, b) => a[ordenacao].localeCompare(b[ordenacao]))
    : repos;
  corpoTabela.innerHTML = dados
    .map(
      (r) =>
        `<tr><td>${r.nome}</td><td>${r.stack}</td><td>${en() ? r.tipoEn : r.tipo}</td></tr>`,
    )
    .join("");
}
desenharTabela();
for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
  document.querySelectorAll("[data-ordena]")
)) {
  botao.addEventListener("click", () => {
    estado.ordenacao = /** @type {OrdenacaoRepos} */ (botao.dataset.ordena);
    salvarEstado();
    desenharTabela();
  });
}

// ---------- formulário validado na mão ----------
const form = exigirElemento(
  /** @type {HTMLFormElement | null} */ (
    document.getElementById("form-contato")
  ),
  "#form-contato",
);
for (const campo of /** @type {("nome" | "email" | "whatsapp" | "mensagem")[]} */ ([
  "nome",
  "email",
  "whatsapp",
  "mensagem",
])) {
  const input = exigirElemento(
    /** @type {HTMLInputElement | HTMLTextAreaElement | null} */ (
      form.querySelector(`[name="${campo}"]`)
    ),
    `[name="${campo}"]`,
  );
  input.value = estado.formulario[campo];
  input.addEventListener("input", () => {
    estado.formulario[campo] = input.value;
    salvarEstadoAgendado();
  });
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const dados = new FormData(form);
  let valido = true;
  /**
   * @param {string} campo
   * @param {boolean} ok
   * @param {string} mensagem
   */
  const checar = (campo, ok, mensagem) => {
    exigirElemento(
      form.querySelector(`[data-erro="${campo}"]`),
      `[data-erro="${campo}"]`,
    ).textContent = ok ? "" : mensagem;
    if (!ok) valido = false;
  };
  checar(
    "nome",
    String(dados.get("nome") || "").trim().length >= 2,
    en() ? "Enter your name." : "Informe seu nome.",
  );
  checar(
    "email",
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(dados.get("email") || "")),
    en() ? "Invalid email." : "E-mail inválido.",
  );
  const digitosWhats = String(dados.get("whatsapp") || "").replace(/\D/g, "");
  checar(
    "whatsapp",
    digitosWhats.length >= 10 && digitosWhats.length <= 13,
    en()
      ? "Enter a valid WhatsApp number with area code."
      : "Informe um WhatsApp válido com DDD.",
  );
  checar(
    "mensagem",
    String(dados.get("mensagem") || "").trim().length >= 10,
    en() ? "Message is too short." : "Mensagem muito curta.",
  );
  exigirElemento(document.getElementById("form-ok"), "#form-ok").hidden =
    !valido;
});

// ---------- dialog ----------
const dialog = exigirElemento(
  /** @type {HTMLDialogElement | null} */ (
    document.getElementById("dialog-contato")
  ),
  "#dialog-contato",
);
for (const botao of document.querySelectorAll("[data-abre-dialog]")) {
  botao.addEventListener("click", () => dialog.showModal());
}
exigirElemento(
  document.getElementById("fecha-dialog"),
  "#fecha-dialog",
).addEventListener("click", () => dialog.close());

// ---------- playground: Monaco ----------
/** @type {{ [arquivo: string]: { linguagem: string, codigo: string, codigoEn: string, saida?: string, saidaEn?: string } }} */
const arquivos = {
  briefingjs: {
    linguagem: "typescript",
    codigo: `// briefingjs — builder: código ⇄ Figma, sem redesenhar
// Sobe o app do jeito que ele já sobe, captura cada rota nos
// quatro tamanhos e reconhece componente por repetição de
// estrutura: componente uma vez, o resto vira instância.

const TAMANHOS = ["mobile", "tablet", "laptop", "widescreen"];

function capturar(projeto) {
  return {
    // Theme claro/escuro vira variável no Figma, não cor solta.
    theme: { claro: 13, escuro: 13 },
    nos: [
      { assinatura: "article.card", texto: "Vectora" },
      { assinatura: "article.card", texto: "briefingjs" },
      { assinatura: "article.card", texto: "bau-de-berries" },
      { assinatura: "article.card", texto: "hotel" },
      { assinatura: "article.card", texto: "Vectora Bot" },
      { assinatura: "article.card", texto: "AbilitySystem" },
      { assinatura: "button.primario", texto: "Contato" },
    ],
    telas: projeto.rotas.flatMap((rota) =>
      TAMANHOS.map((tamanho) => ({ rota, tamanho })),
    ),
  };
}

// Estrutura repetida = um componente com N instâncias;
// variante (badge âmbar, botão claro) não vira componente novo.
function reconhecerComponentes(nos) {
  const porAssinatura = new Map();
  for (const no of nos) {
    const atual = porAssinatura.get(no.assinatura) ?? [];
    atual.push(no.texto);
    porAssinatura.set(no.assinatura, atual);
  }
  return [...porAssinatura].map(([nome, instancias]) => ({
    nome,
    instancias: instancias.length,
  }));
}

export function build(projeto) {
  const bundle = capturar(projeto);
  const componentes = reconhecerComponentes(bundle.nos);
  return {
    projeto: projeto.nome,
    variaveis: bundle.theme,
    componentes,
    telas: bundle.telas,
    // Prova em .txt (pseudocódigo) antes de abrir o .fig:
    // se a prova sai vazia ou curta, o erro já está provado.
    prova: ["dist/html.txt", "dist/html.fig"],
  };
}

const resultado = build({ nome: "labs/html", rotas: ["/"] });
console.log("briefingjs build " + resultado.projeto);
console.log("telas: " + resultado.telas.length + " (rota × tamanho)");
for (const c of resultado.componentes) {
  console.log("componente " + c.nome + " ×" + c.instancias + " instâncias");
}
console.log(
  "variáveis: " +
    resultado.variaveis.claro +
    " claras / " +
    resultado.variaveis.escuro +
    " escuras",
);
console.log("prova: " + resultado.prova.join(" + "));`,
    codigoEn: `// briefingjs — builder: code ⇄ Figma, without redesigning
// Boots the app the way it already boots, captures each route
// at four sizes and recognizes components by repeated
// structure: component once, the rest becomes instances.

const SIZES = ["mobile", "tablet", "laptop", "widescreen"];

function capture(project) {
  return {
    // Light/dark theme becomes Figma variables, not loose color.
    theme: { light: 13, dark: 13 },
    nodes: [
      { signature: "article.card", text: "Vectora" },
      { signature: "article.card", text: "briefingjs" },
      { signature: "article.card", text: "bau-de-berries" },
      { signature: "article.card", text: "hotel" },
      { signature: "article.card", text: "Vectora Bot" },
      { signature: "article.card", text: "AbilitySystem" },
      { signature: "button.primary", text: "Contact" },
    ],
    screens: project.routes.flatMap((route) =>
      SIZES.map((size) => ({ route, size })),
    ),
  };
}

// Repeated structure = one component with N instances;
// a variant (amber badge, light button) is not a new component.
function recognizeComponents(nodes) {
  const bySignature = new Map();
  for (const node of nodes) {
    const current = bySignature.get(node.signature) ?? [];
    current.push(node.text);
    bySignature.set(node.signature, current);
  }
  return [...bySignature].map(([name, instances]) => ({
    name,
    instances: instances.length,
  }));
}

export function build(project) {
  const bundle = capture(project);
  const components = recognizeComponents(bundle.nodes);
  return {
    project: project.name,
    variables: bundle.theme,
    components,
    screens: bundle.screens,
    // Proof as .txt (pseudocode) before opening the .fig:
    // if the proof comes out empty or short, the bug is proven.
    proof: ["dist/html.txt", "dist/html.fig"],
  };
}

const result = build({ name: "labs/html", routes: ["/"] });
console.log("briefingjs build " + result.project);
console.log("screens: " + result.screens.length + " (route × size)");
for (const c of result.components) {
  console.log("component " + c.name + " ×" + c.instances + " instances");
}
console.log(
  "variables: " +
    result.variables.light +
    " light / " +
    result.variables.dark +
    " dark",
);
console.log("proof: " + result.proof.join(" + "));`,
  },
  vectora: {
    linguagem: "rust",
    codigo: `// Vectora — IA sob controle humano
// Backend de domínio em Rust: o agente planeja e executa,
// mas ferramenta de escrita só roda com aprovação humana.
// Cada passo vira evento observável — nada de caixa-preta
// mexendo no seu projeto sem você ver.

use std::collections::HashSet;

const PRINCIPIO: &str =
    "Tornar o que é poderoso útil, observável e sob controle humano.";

#[derive(Clone, Copy, PartialEq, Eq)]
enum Permissao {
    Leitura,
    Escrita,
}

struct Ferramenta {
    nome: &'static str,
    permissao: Permissao,
    descricao: &'static str,
}

// Evento é a trilha de auditoria: plano, execução e gate
// ficam registrados do mesmo jeito, sem exceção silenciosa.
enum Evento {
    Plano(String),
    Executada(&'static str, &'static str),
    Gate(&'static str),
    Concluido,
}

impl Evento {
    fn registrar(&self) {
        match self {
            Evento::Plano(tarefa) => println!("[plano] {tarefa}"),
            Evento::Executada(nome, descricao) => {
                println!("[ok] {nome} — {descricao}")
            }
            Evento::Gate(nome) => {
                println!("[gate] aguardando aprovação: {nome}")
            }
            Evento::Concluido => {
                println!("[concluído] tarefa entregue sob supervisão")
            }
        }
    }
}

enum Resultado {
    PausadoNoGate(&'static str),
    Concluido { eventos: usize },
}

struct Agente {
    ferramentas: Vec<Ferramenta>,
    aprovacoes: HashSet<&'static str>,
}

impl Agente {
    fn novo(aprovacoes: &[&'static str]) -> Self {
        Self {
            ferramentas: vec![
                Ferramenta {
                    nome: "ler_arquivo",
                    permissao: Permissao::Leitura,
                    descricao: "lê o arquivo alvo",
                },
                Ferramenta {
                    nome: "buscar_contexto",
                    permissao: Permissao::Leitura,
                    descricao: "procura usos e testes relacionados",
                },
                Ferramenta {
                    nome: "rodar_testes",
                    permissao: Permissao::Leitura,
                    descricao: "confere o estado antes de mexer",
                },
                Ferramenta {
                    nome: "editar_arquivo",
                    permissao: Permissao::Escrita,
                    descricao: "aplica a correção proposta",
                },
                Ferramenta {
                    nome: "abrir_pull_request",
                    permissao: Permissao::Escrita,
                    descricao: "publica a mudança pra revisão",
                },
            ],
            aprovacoes: aprovacoes.iter().copied().collect(),
        }
    }

    fn executar(&self, tarefa: &str) -> Resultado {
        let mut eventos = Vec::new();
        let mut emitir = |evento: Evento| {
            evento.registrar();
            eventos.push(evento);
        };

        emitir(Evento::Plano(tarefa.to_string()));
        for ferramenta in &self.ferramentas {
            let precisa_aprovar = ferramenta.permissao == Permissao::Escrita
                && !self.aprovacoes.contains(ferramenta.nome);
            if precisa_aprovar {
                // Sem aprovação, para e pergunta: não inventa
                // permissão nem segue no escuro.
                emitir(Evento::Gate(ferramenta.nome));
                return Resultado::PausadoNoGate(ferramenta.nome);
            }
            emitir(Evento::Executada(ferramenta.nome, ferramenta.descricao));
        }

        emitir(Evento::Concluido);
        Resultado::Concluido {
            eventos: eventos.len(),
        }
    }
}

fn main() {
    println!("{PRINCIPIO}");

    // Primeira tentativa: nenhuma escrita aprovada ainda.
    let agente = Agente::novo(&[]);
    if let Resultado::PausadoNoGate(ferramenta) = agente.executar("corrigir o hero") {
        println!("→ pausado no gate: {ferramenta}");
    }

    // Humano aprovou as duas escritas: agora pode concluir.
    let agente = Agente::novo(&["editar_arquivo", "abrir_pull_request"]);
    if let Resultado::Concluido { eventos } = agente.executar("corrigir o hero") {
        println!("→ concluído sob supervisão ({eventos} eventos)");
    }
}`,
    codigoEn: `// Vectora — AI under human control
// Rust domain backend: the agent plans and executes, but
// write tools only run with human approval. Every step
// becomes an observable event — no black box touching
// your project unseen.

use std::collections::HashSet;

const PRINCIPLE: &str =
    "Make the powerful parts useful, observable, and under human control.";

#[derive(Clone, Copy, PartialEq, Eq)]
enum Permission {
    Read,
    Write,
}

struct Tool {
    name: &'static str,
    permission: Permission,
    description: &'static str,
}

// An event is the audit trail: plan, execution and gate are
// all recorded the same way, with no silent exceptions.
enum Event {
    Plan(String),
    Executed(&'static str, &'static str),
    Gate(&'static str),
    Done,
}

impl Event {
    fn record(&self) {
        match self {
            Event::Plan(task) => println!("[plan] {task}"),
            Event::Executed(name, description) => {
                println!("[ok] {name} — {description}")
            }
            Event::Gate(name) => {
                println!("[gate] awaiting approval: {name}")
            }
            Event::Done => {
                println!("[done] task delivered under supervision")
            }
        }
    }
}

enum Outcome {
    PausedAtGate(&'static str),
    Done { events: usize },
}

struct Agent {
    tools: Vec<Tool>,
    approvals: HashSet<&'static str>,
}

impl Agent {
    fn new(approvals: &[&'static str]) -> Self {
        Self {
            tools: vec![
                Tool {
                    name: "read_file",
                    permission: Permission::Read,
                    description: "reads the target file",
                },
                Tool {
                    name: "search_context",
                    permission: Permission::Read,
                    description: "looks up related uses and tests",
                },
                Tool {
                    name: "run_tests",
                    permission: Permission::Read,
                    description: "checks the state before touching anything",
                },
                Tool {
                    name: "edit_file",
                    permission: Permission::Write,
                    description: "applies the proposed fix",
                },
                Tool {
                    name: "open_pull_request",
                    permission: Permission::Write,
                    description: "publishes the change for review",
                },
            ],
            approvals: approvals.iter().copied().collect(),
        }
    }

    fn run(&self, task: &str) -> Outcome {
        let mut events = Vec::new();
        let mut emit = |event: Event| {
            event.record();
            events.push(event);
        };

        emit(Event::Plan(task.to_string()));
        for tool in &self.tools {
            let needs_approval = tool.permission == Permission::Write
                && !self.approvals.contains(tool.name);
            if needs_approval {
                // Without approval, it stops and asks: it does
                // not invent permission or proceed in the dark.
                emit(Event::Gate(tool.name));
                return Outcome::PausedAtGate(tool.name);
            }
            emit(Event::Executed(tool.name, tool.description));
        }

        emit(Event::Done);
        Outcome::Done {
            events: events.len(),
        }
    }
}

fn main() {
    println!("{PRINCIPLE}");

    // First attempt: no writes approved yet.
    let agent = Agent::new(&[]);
    if let Outcome::PausedAtGate(tool) = agent.run("fix the hero") {
        println!("→ paused at the gate: {tool}");
    }

    // The human approved both writes: now it can finish.
    let agent = Agent::new(&["edit_file", "open_pull_request"]);
    if let Outcome::Done { events } = agent.run("fix the hero") {
        println!("→ done under supervision ({events} events)");
    }
}`,
    // Rust não roda no navegador: a saída é simulada como um
    // `cargo run` do exemplo, compilação inclusa.
    saida: `$ cargo run
   Compiling vectora v0.1.0 (~/brunosrz/playground)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.42s
     Running \`target/debug/vectora\`
Tornar o que é poderoso útil, observável e sob controle humano.
[plano] corrigir o hero
[ok] ler_arquivo — lê o arquivo alvo
[ok] buscar_contexto — procura usos e testes relacionados
[ok] rodar_testes — confere o estado antes de mexer
[gate] aguardando aprovação: editar_arquivo
→ pausado no gate: editar_arquivo
[plano] corrigir o hero
[ok] ler_arquivo — lê o arquivo alvo
[ok] buscar_contexto — procura usos e testes relacionados
[ok] rodar_testes — confere o estado antes de mexer
[ok] editar_arquivo — aplica a correção proposta
[ok] abrir_pull_request — publica a mudança pra revisão
[concluído] tarefa entregue sob supervisão
→ concluído sob supervisão (7 eventos)`,
    saidaEn: `$ cargo run
   Compiling vectora v0.1.0 (~/brunosrz/playground)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.42s
     Running \`target/debug/vectora\`
Make the powerful parts useful, observable, and under human control.
[plan] fix the hero
[ok] read_file — reads the target file
[ok] search_context — looks up related uses and tests
[ok] run_tests — checks the state before touching anything
[gate] awaiting approval: edit_file
→ paused at the gate: edit_file
[plan] fix the hero
[ok] read_file — reads the target file
[ok] search_context — looks up related uses and tests
[ok] run_tests — checks the state before touching anything
[ok] edit_file — applies the proposed fix
[ok] open_pull_request — publishes the change for review
[done] task delivered under supervision
→ done under supervision (7 events)`,
  },
  imagens: {
    linguagem: "python",
    codigo: `#!/usr/bin/env python3
"""otimizar_imagens.py — gera WebP ao lado dos originais.

Automação que eu uso nos sites: imagem pesada não vai pra
produção. Redimensiona pro teto, converte com qualidade
controlada e imprime quanto cada arquivo economizou.
Uso: uv run --with pillow otimizar_imagens.py [pasta]
"""

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

from PIL import Image

EXTENSOES = {".jpg", ".jpeg", ".png"}


@dataclass
class Resultado:
    origem: Path
    antes: int
    depois: int

    @property
    def economia(self) -> float:
        return 1 - self.depois / self.antes


def converter(origem: Path, max_lado: int, qualidade: int) -> Resultado:
    destino = origem.with_suffix(".webp")
    with Image.open(origem) as imagem:
        # Transparência preservada; o resto vira RGB enxuto.
        modo = "RGBA" if imagem.mode in ("RGBA", "LA", "P") else "RGB"
        imagem = imagem.convert(modo)
        if max(imagem.size) > max_lado:
            imagem.thumbnail((max_lado, max_lado), Image.LANCZOS)
        imagem.save(destino, "WEBP", quality=qualidade, method=6)
    return Resultado(origem, origem.stat().st_size, destino.stat().st_size)


def otimizar(pasta: Path, max_lado: int, qualidade: int) -> int:
    resultados = []
    for origem in sorted(pasta.rglob("*")):
        if origem.suffix.lower() not in EXTENSOES:
            continue
        resultado = converter(origem, max_lado, qualidade)
        resultados.append(resultado)
        print(
            f"[ok] {origem.relative_to(pasta)}: "
            f"{resultado.antes // 1024} KB -> {resultado.depois // 1024} KB"
        )
    if not resultados:
        print("nenhuma imagem encontrada", file=sys.stderr)
        return 1
    antes = sum(r.antes for r in resultados)
    depois = sum(r.depois for r in resultados)
    print(
        f"Total: {antes / 1e6:.1f} MB -> {depois / 1e6:.1f} MB "
        f"({1 - depois / antes:.0%} menor)"
    )
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pasta", nargs="?", default="public")
    parser.add_argument("--max-lado", type=int, default=1920)
    parser.add_argument("--qualidade", type=int, default=82)
    args = parser.parse_args()
    raise SystemExit(otimizar(Path(args.pasta), args.max_lado, args.qualidade))`,
    codigoEn: `#!/usr/bin/env python3
"""optimize_images.py — writes WebP next to the originals.

Automation I use on my sites: heavy images do not ship to
production. It caps the size, converts with controlled
quality and prints how much each file saved.
Usage: uv run --with pillow optimize_images.py [folder]
"""

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

from PIL import Image

EXTENSIONS = {".jpg", ".jpeg", ".png"}


@dataclass
class Result:
    source: Path
    before: int
    after: int

    @property
    def savings(self) -> float:
        return 1 - self.after / self.before


def convert(source: Path, max_side: int, quality: int) -> Result:
    target = source.with_suffix(".webp")
    with Image.open(source) as image:
        # Transparency preserved; everything else becomes lean RGB.
        mode = "RGBA" if image.mode in ("RGBA", "LA", "P") else "RGB"
        image = image.convert(mode)
        if max(image.size) > max_side:
            image.thumbnail((max_side, max_side), Image.LANCZOS)
        image.save(target, "WEBP", quality=quality, method=6)
    return Result(source, source.stat().st_size, target.stat().st_size)


def optimize(folder: Path, max_side: int, quality: int) -> int:
    results = []
    for source in sorted(folder.rglob("*")):
        if source.suffix.lower() not in EXTENSIONS:
            continue
        result = convert(source, max_side, quality)
        results.append(result)
        print(
            f"[ok] {source.relative_to(folder)}: "
            f"{result.before // 1024} KB -> {result.after // 1024} KB"
        )
    if not results:
        print("no images found", file=sys.stderr)
        return 1
    before = sum(r.before for r in results)
    after = sum(r.after for r in results)
    print(
        f"Total: {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB "
        f"({1 - after / before:.0%} smaller)"
    )
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", nargs="?", default="public")
    parser.add_argument("--max-side", type=int, default=1920)
    parser.add_argument("--quality", type=int, default=82)
    args = parser.parse_args()
    raise SystemExit(optimize(Path(args.folder), args.max_side, args.quality))`,
    // Python não roda no navegador: a saída é simulada como um
    // `python3 otimizar_imagens.py public` do exemplo.
    saida: `$ python3 otimizar_imagens.py public
[ok] hero.jpg: 1840 KB -> 212 KB
[ok] projetos/vectora.png: 960 KB -> 118 KB
[ok] projetos/briefingjs.png: 1210 KB -> 154 KB
[ok] social-card.png: 640 KB -> 96 KB
Total: 4.7 MB -> 0.6 MB (88% menor)`,
    saidaEn: `$ python3 optimize_images.py public
[ok] hero.jpg: 1840 KB -> 212 KB
[ok] projects/vectora.png: 960 KB -> 118 KB
[ok] projects/briefingjs.png: 1210 KB -> 154 KB
[ok] social-card.png: 640 KB -> 96 KB
Total: 4.7 MB -> 0.6 MB (88% smaller)`,
  },
  healthcheck: {
    linguagem: "go",
    codigo: `// healthcheck.go — confere se os sites estão no ar.
//
// Automação pequena em Go: goroutines checam todos os
// alvos ao mesmo tempo, com timeout por requisição, e o
// processo sai com código 1 se algo cair — dá pra plugar
// num cron ou no CI e ser avisado sem olhar painel.
package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"sort"
	"sync"
	"time"
)

type Alvo struct {
	Nome string
	URL  string
}

type Resultado struct {
	Alvo     Alvo
	Status   int
	Latencia time.Duration
	Erro     error
}

var alvos = []Alvo{
	{"site", "https://brunosrz.com"},
	{"briefingjs", "https://github.com/brunosrz/briefingjs"},
	{"github", "https://github.com/brunosrz"},
}

func checar(ctx context.Context, cliente *http.Client, alvo Alvo) Resultado {
	inicio := time.Now()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, alvo.URL, nil)
	if err != nil {
		return Resultado{Alvo: alvo, Erro: err}
	}
	resp, err := cliente.Do(req)
	if err != nil {
		return Resultado{Alvo: alvo, Latencia: time.Since(inicio), Erro: err}
	}
	defer resp.Body.Close()
	return Resultado{
		Alvo:     alvo,
		Status:   resp.StatusCode,
		Latencia: time.Since(inicio),
	}
}

func main() {
	cliente := &http.Client{Timeout: 5 * time.Second}
	resultados := make(chan Resultado, len(alvos))
	var grupo sync.WaitGroup

	for _, alvo := range alvos {
		grupo.Add(1)
		go func(alvo Alvo) {
			defer grupo.Done()
			resultados <- checar(context.Background(), cliente, alvo)
		}(alvo)
	}
	grupo.Wait()
	close(resultados)

	lista := make([]Resultado, 0, len(alvos))
	for resultado := range resultados {
		lista = append(lista, resultado)
	}
	// Ordem estável na saída, mesmo com concorrência.
	sort.Slice(lista, func(i, j int) bool {
		return lista[i].Alvo.Nome < lista[j].Alvo.Nome
	})

	falhou := false
	for _, r := range lista {
		if r.Erro != nil || r.Status >= 400 {
			falhou = true
			fmt.Printf("[erro] %s: status %d (%v)\\n", r.Alvo.Nome, r.Status, r.Erro)
			continue
		}
		fmt.Printf("[ok] %s: %d em %dms\\n",
			r.Alvo.Nome, r.Status, r.Latencia.Milliseconds())
	}
	if falhou {
		os.Exit(1)
	}
	fmt.Println("tudo no ar")
}`,
    codigoEn: `// healthcheck.go — checks whether the sites are up.
//
// Small Go automation: goroutines check every target at
// once, with a per-request timeout, and the process exits
// with code 1 if anything is down — plug it into cron or
// CI and get told without watching a dashboard.
package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"sort"
	"sync"
	"time"
)

type Target struct {
	Name string
	URL  string
}

type Result struct {
	Target  Target
	Status  int
	Latency time.Duration
	Err     error
}

var targets = []Target{
	{"site", "https://brunosrz.com"},
	{"briefingjs", "https://github.com/brunosrz/briefingjs"},
	{"github", "https://github.com/brunosrz"},
}

func check(ctx context.Context, client *http.Client, target Target) Result {
	start := time.Now()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target.URL, nil)
	if err != nil {
		return Result{Target: target, Err: err}
	}
	resp, err := client.Do(req)
	if err != nil {
		return Result{Target: target, Latency: time.Since(start), Err: err}
	}
	defer resp.Body.Close()
	return Result{
		Target:  target,
		Status:  resp.StatusCode,
		Latency: time.Since(start),
	}
}

func main() {
	client := &http.Client{Timeout: 5 * time.Second}
	results := make(chan Result, len(targets))
	var group sync.WaitGroup

	for _, target := range targets {
		group.Add(1)
		go func(target Target) {
			defer group.Done()
			results <- check(context.Background(), client, target)
		}(target)
	}
	group.Wait()
	close(results)

	list := make([]Result, 0, len(targets))
	for result := range results {
		list = append(list, result)
	}
	// Stable output order, even with concurrency.
	sort.Slice(list, func(i, j int) bool {
		return list[i].Target.Name < list[j].Target.Name
	})

	failed := false
	for _, r := range list {
		if r.Err != nil || r.Status >= 400 {
			failed = true
			fmt.Printf("[error] %s: status %d (%v)\\n", r.Target.Name, r.Status, r.Err)
			continue
		}
		fmt.Printf("[ok] %s: %d in %dms\\n",
			r.Target.Name, r.Status, r.Latency.Milliseconds())
	}
	if failed {
		os.Exit(1)
	}
	fmt.Println("all up")
}`,
    // Go também não roda no navegador: saída simulada como um
    // `go run healthcheck.go` do exemplo.
    saida: `$ go run healthcheck.go
[ok] github: 200 em 231ms
[ok] briefingjs: 200 em 198ms
[ok] site: 200 em 164ms
tudo no ar`,
    saidaEn: `$ go run healthcheck.go
[ok] github: 200 in 231ms
[ok] briefingjs: 200 in 198ms
[ok] site: 200 in 164ms
all up`,
  },
  ability: {
    linguagem: "gdscript",
    codigo: `## player_fighter.gd — recorte da demo do AbilitySystem.
## Na cena, o CharacterBody2D tem um filho ASComponent com o
## container player_fighter.tres (atributos, habilidades e
## efeitos catalogados). Habilidade é resource .tres: o
## personagem só desbloqueia, pede ativação e reage aos sinais;
## custo, cooldown e tags exigidas moram no resource.
class_name PlayerFighter
extends CharacterBody2D

const WALK_SPEED := 228.0
const JUMP_SPEED := -870.0
const GRAVITY := 1320.0
const SPRINT_SPEED_MULTIPLIER := 1.5
const SPRINT_COST_INTERVAL := 0.12
const SPRINT_STAMINA_COST := 2.8
const SPRITE_BASELINE_FROM_CENTER := 16.0
const SPRINT_ABILITY := preload("res://resources/abilities/movement/sprint.tres")
const JUMP_ABILITY := preload("res://resources/abilities/movement/jump.tres")
const STAMINA_REGENERATION := preload("res://resources/effects/stamina_regeneration.tres")
const MOVEMENT_GROUNDED_TAG := &"State.Movement.Grounded"
const MOVEMENT_JUMPING_TAG := &"State.Movement.Jumping"
const MOVEMENT_FALLING_TAG := &"State.Movement.Falling"
const MOVEMENT_AIRBORNE_TAG := &"State.Movement.Airborne"

@onready var sprite: AnimatedSprite2D = $CharacterSprite
@onready var body_collision: CollisionShape2D = $CollisionShape2D
@onready var ability_component: ASComponent = $ASComponent

var _sprint_cost_remaining := 0.0
var _stamina_regeneration_active := false


func _ready() -> void:
	# Cues de animação acham o sprite pelo nome registrado.
	align_sprite_to_floor()
	ability_component.register_node(&"CharacterSprite", sprite)
	ability_component.unlock_ability_by_resource(SPRINT_ABILITY)
	ability_component.unlock_ability_by_resource(JUMP_ABILITY)
	ability_component.ability_activated.connect(_on_ability_activated)
	ability_component.ability_failed.connect(_on_ability_failed)
	_set_movement_state(MOVEMENT_GROUNDED_TAG)
	print("PlayerFighter pronto: sprint e jump desbloqueados")

func align_sprite_to_floor() -> void:
	# Sheets de 48px e 64px põem a linha do pé 16px abaixo
	# do centro; cues trocam de sheet sem passar por aqui.
	var feet_y := body_collision.position.y + body_collision.shape.get_rect().end.y
	sprite.position.y = feet_y - SPRITE_BASELINE_FROM_CENTER * sprite.scale.y


func _physics_process(delta: float) -> void:
	var axis := Input.get_axis("move_left", "move_right")
	var sprint_requested := (
		Input.is_action_pressed("sprint") and absf(axis) > 0.01
	)
	var sprinting := _update_stamina(delta, sprint_requested)
	if Input.is_action_just_pressed("jump"):
		_activate_jump_ability()
	velocity.x = axis * WALK_SPEED
	if sprinting:
		velocity.x *= SPRINT_SPEED_MULTIPLIER
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	move_and_slide()
	if is_on_floor():
		_set_movement_state(MOVEMENT_GROUNDED_TAG)
	elif velocity.y < 0.0:
		_set_movement_state(MOVEMENT_JUMPING_TAG)
	else:
		_set_movement_state(MOVEMENT_FALLING_TAG)


func _activate_jump_ability() -> bool:
	if not is_on_floor():
		return false
	# O jump.tres exige State.Movement.Grounded e bloqueia
	# atacando/nocauteado: quem decide é o AbilitySystem.
	return ability_component.try_activate_ability_by_resource(
		JUMP_ABILITY, self
	)


## Chamado pela cue do jump (jump_ability_cue.gd, via
## has_method/call) quando a habilidade ativa: a física
## continua sendo do personagem.
func begin_jump_ability() -> void:
	if not is_on_floor():
		return
	velocity.y = JUMP_SPEED
	_set_movement_state(MOVEMENT_JUMPING_TAG)
	print("Jump ativado: velocity.y = -870")


func _update_stamina(delta: float, sprint_requested: bool) -> bool:
	var stamina := ability_component.get_attribute_value_by_tag(&"Stamina")
	_sprint_cost_remaining = maxf(0.0, _sprint_cost_remaining - delta)
	if sprint_requested and stamina >= SPRINT_STAMINA_COST:
		# O custo de 2.8 de stamina está no sprint.tres; aqui
		# só reativamos no intervalo, como na demo.
		if _sprint_cost_remaining <= 0.0:
			if not ability_component.try_activate_ability_by_resource(
				SPRINT_ABILITY, self
			):
				return false
			_sprint_cost_remaining = SPRINT_COST_INTERVAL
		_stop_stamina_regeneration()
		return true
	if stamina < 100.0 and not _stamina_regeneration_active:
		ability_component.apply_effect_by_resource(
			STAMINA_REGENERATION, 1.0, self
		)
		_stamina_regeneration_active = true
	return false


func _stop_stamina_regeneration() -> void:
	if not _stamina_regeneration_active:
		return
	ability_component.remove_effect_by_resource(STAMINA_REGENERATION)
	_stamina_regeneration_active = false


func _set_movement_state(state_tag: StringName) -> void:
	for movement_tag: StringName in [
		MOVEMENT_GROUNDED_TAG,
		MOVEMENT_AIRBORNE_TAG,
		MOVEMENT_JUMPING_TAG,
		MOVEMENT_FALLING_TAG,
	]:
		if movement_tag != state_tag and ability_component.has_tag(movement_tag):
			ability_component.remove_tag(movement_tag)
	if state_tag in [MOVEMENT_JUMPING_TAG, MOVEMENT_FALLING_TAG]:
		if not ability_component.has_tag(MOVEMENT_AIRBORNE_TAG):
			ability_component.add_tag(MOVEMENT_AIRBORNE_TAG)
	if not ability_component.has_tag(state_tag):
		ability_component.add_tag(state_tag)


func _on_ability_activated(spec: Object) -> void:
	print("habilidade ativada: ", spec)


func _on_ability_failed(ability_name: StringName, reason: String) -> void:
	print("habilidade bloqueada: ", ability_name, " (", reason, ")")`,
    codigoEn: `## player_fighter.gd — trimmed from the AbilitySystem demo.
## In the scene, the CharacterBody2D has an ASComponent child
## holding the player_fighter.tres container (attributes,
## abilities and effects catalogued). An ability is a .tres
## resource: the character only unlocks it, asks to activate
## and reacts to signals; cost, cooldown and required tags
## live in the resource.
class_name PlayerFighter
extends CharacterBody2D

const WALK_SPEED := 228.0
const JUMP_SPEED := -870.0
const GRAVITY := 1320.0
const SPRINT_SPEED_MULTIPLIER := 1.5
const SPRINT_COST_INTERVAL := 0.12
const SPRINT_STAMINA_COST := 2.8
const SPRITE_BASELINE_FROM_CENTER := 16.0
const SPRINT_ABILITY := preload("res://resources/abilities/movement/sprint.tres")
const JUMP_ABILITY := preload("res://resources/abilities/movement/jump.tres")
const STAMINA_REGENERATION := preload("res://resources/effects/stamina_regeneration.tres")
const MOVEMENT_GROUNDED_TAG := &"State.Movement.Grounded"
const MOVEMENT_JUMPING_TAG := &"State.Movement.Jumping"
const MOVEMENT_FALLING_TAG := &"State.Movement.Falling"
const MOVEMENT_AIRBORNE_TAG := &"State.Movement.Airborne"

@onready var sprite: AnimatedSprite2D = $CharacterSprite
@onready var body_collision: CollisionShape2D = $CollisionShape2D
@onready var ability_component: ASComponent = $ASComponent

var _sprint_cost_remaining := 0.0
var _stamina_regeneration_active := false


func _ready() -> void:
	# Animation cues find the sprite by its registered name.
	align_sprite_to_floor()
	ability_component.register_node(&"CharacterSprite", sprite)
	ability_component.unlock_ability_by_resource(SPRINT_ABILITY)
	ability_component.unlock_ability_by_resource(JUMP_ABILITY)
	ability_component.ability_activated.connect(_on_ability_activated)
	ability_component.ability_failed.connect(_on_ability_failed)
	_set_movement_state(MOVEMENT_GROUNDED_TAG)
	print("PlayerFighter ready: sprint and jump unlocked")

func align_sprite_to_floor() -> void:
	# Both 48px and 64px sheets place the grounded baseline
	# 16px below their center; cues can switch sheets freely.
	var feet_y := body_collision.position.y + body_collision.shape.get_rect().end.y
	sprite.position.y = feet_y - SPRITE_BASELINE_FROM_CENTER * sprite.scale.y


func _physics_process(delta: float) -> void:
	var axis := Input.get_axis("move_left", "move_right")
	var sprint_requested := (
		Input.is_action_pressed("sprint") and absf(axis) > 0.01
	)
	var sprinting := _update_stamina(delta, sprint_requested)
	if Input.is_action_just_pressed("jump"):
		_activate_jump_ability()
	velocity.x = axis * WALK_SPEED
	if sprinting:
		velocity.x *= SPRINT_SPEED_MULTIPLIER
	if not is_on_floor():
		velocity.y += GRAVITY * delta
	move_and_slide()
	if is_on_floor():
		_set_movement_state(MOVEMENT_GROUNDED_TAG)
	elif velocity.y < 0.0:
		_set_movement_state(MOVEMENT_JUMPING_TAG)
	else:
		_set_movement_state(MOVEMENT_FALLING_TAG)


func _activate_jump_ability() -> bool:
	if not is_on_floor():
		return false
	# jump.tres requires State.Movement.Grounded and blocks
	# while attacking/knocked down: AbilitySystem decides.
	return ability_component.try_activate_ability_by_resource(
		JUMP_ABILITY, self
	)


## Called by the jump cue (jump_ability_cue.gd, via
## has_method/call) when the ability activates: physics
## stays with the character.
func begin_jump_ability() -> void:
	if not is_on_floor():
		return
	velocity.y = JUMP_SPEED
	_set_movement_state(MOVEMENT_JUMPING_TAG)
	print("Jump activated: velocity.y = -870")


func _update_stamina(delta: float, sprint_requested: bool) -> bool:
	var stamina := ability_component.get_attribute_value_by_tag(&"Stamina")
	_sprint_cost_remaining = maxf(0.0, _sprint_cost_remaining - delta)
	if sprint_requested and stamina >= SPRINT_STAMINA_COST:
		# The 2.8 stamina cost lives in sprint.tres; here we
		# only reactivate on the interval, as in the demo.
		if _sprint_cost_remaining <= 0.0:
			if not ability_component.try_activate_ability_by_resource(
				SPRINT_ABILITY, self
			):
				return false
			_sprint_cost_remaining = SPRINT_COST_INTERVAL
		_stop_stamina_regeneration()
		return true
	if stamina < 100.0 and not _stamina_regeneration_active:
		ability_component.apply_effect_by_resource(
			STAMINA_REGENERATION, 1.0, self
		)
		_stamina_regeneration_active = true
	return false


func _stop_stamina_regeneration() -> void:
	if not _stamina_regeneration_active:
		return
	ability_component.remove_effect_by_resource(STAMINA_REGENERATION)
	_stamina_regeneration_active = false


func _set_movement_state(state_tag: StringName) -> void:
	for movement_tag: StringName in [
		MOVEMENT_GROUNDED_TAG,
		MOVEMENT_AIRBORNE_TAG,
		MOVEMENT_JUMPING_TAG,
		MOVEMENT_FALLING_TAG,
	]:
		if movement_tag != state_tag and ability_component.has_tag(movement_tag):
			ability_component.remove_tag(movement_tag)
	if state_tag in [MOVEMENT_JUMPING_TAG, MOVEMENT_FALLING_TAG]:
		if not ability_component.has_tag(MOVEMENT_AIRBORNE_TAG):
			ability_component.add_tag(MOVEMENT_AIRBORNE_TAG)
	if not ability_component.has_tag(state_tag):
		ability_component.add_tag(state_tag)


func _on_ability_activated(spec: Object) -> void:
	print("ability activated: ", spec)


func _on_ability_failed(ability_name: StringName, reason: String) -> void:
	print("ability blocked: ", ability_name, " (", reason, ")")`,
    // GDScript não roda no navegador: saída simulada como o
    // console da demo ao desbloquear e ativar o jump.
    saida: `$ godot --headless --script player_fighter.gd
[ok] ASComponent: container player_fighter.tres carregado
[ok] Ability.Movement.Sprint desbloqueada
[ok] Ability.Movement.Jump desbloqueada
State.Movement.Grounded
PlayerFighter pronto: sprint e jump desbloqueados
[ok] Ability.Movement.Jump ativada — cue chama begin_jump_ability()
Jump ativado: velocity.y = -870
State.Movement.Jumping + State.Movement.Airborne`,
    saidaEn: `$ godot --headless --script player_fighter.gd
[ok] ASComponent: player_fighter.tres container loaded
[ok] Ability.Movement.Sprint unlocked
[ok] Ability.Movement.Jump unlocked
State.Movement.Grounded
PlayerFighter ready: sprint and jump unlocked
[ok] Ability.Movement.Jump activated — cue calls begin_jump_ability()
Jump activated: velocity.y = -870
State.Movement.Jumping + State.Movement.Airborne`,
  },
};

let monacoIniciado = false;
let arquivoAtual = estado.arquivo;
// Código editado vence o exemplo; por arquivo e por idioma, pra
// trocar PT/EN não apagar o que foi mexido em nenhum dos dois.
function codigoAtual() {
  const salvo = estado.codigos[arquivoAtual]?.[idioma];
  if (typeof salvo === "string") return salvo;
  const arquivo = arquivos[arquivoAtual];
  return en() ? arquivo.codigoEn : arquivo.codigo;
}
/** @param {string} valor */
function guardarCodigo(valor) {
  estado.codigos[arquivoAtual] ??= {};
  estado.codigos[arquivoAtual][idioma] = valor;
  salvarEstadoAgendado();
}
function monacoFallback() {
  // Sem Monaco (pacote local não carregou), o editor vira textarea editável —
  // a feature continua funcionando em vez de mostrar área vazia.
  const caixa = exigirElemento(document.getElementById("monaco"), "#monaco");
  if (caixa.querySelector("textarea")) return;
  const area = document.createElement("textarea");
  area.className = "editor-fallback";
  area.setAttribute("aria-label", en() ? "Code editor" : "Editor de código");
  area.spellcheck = false;
  area.wrap = "soft";
  area.value = codigoAtual();
  area.addEventListener("input", () => guardarCodigo(area.value));
  caixa.append(area);
  janela.__monacoFallback = area;
}
// O Monaco não traz GDScript nas linguagens básicas: registra
// a linguagem com tokenizer Monarch próprio (keywords, tipos,
// anotações @export/@onready, comentários com # e strings).
function registrarGdscript() {
  const monaco = janela.monaco;
  if (!monaco) return;
  if (monaco.languages.getLanguages().some((l) => l.id === "gdscript")) return;
  monaco.languages.register({
    id: "gdscript",
    extensions: [".gd"],
    aliases: ["GDScript", "gdscript"],
  });
  monaco.languages.setLanguageConfiguration("gdscript", {
    comments: { lineComment: "#" },
    brackets: [
      ["{", "}"],
      ["[", "]"],
      ["(", ")"],
    ],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
    ],
  });
  monaco.languages.setMonarchTokensProvider("gdscript", {
    keywords: [
      "extends",
      "class_name",
      "signal",
      "enum",
      "const",
      "var",
      "func",
      "return",
      "if",
      "elif",
      "else",
      "for",
      "while",
      "match",
      "when",
      "pass",
      "break",
      "continue",
      "and",
      "or",
      "not",
      "in",
      "is",
      "as",
      "await",
      "static",
      "self",
      "super",
      "true",
      "false",
      "null",
      "void",
    ],
    types: [
      "int",
      "float",
      "bool",
      "String",
      "StringName",
      "Array",
      "Dictionary",
      "Vector2",
      "Vector3",
      "Node",
      "Node2D",
      "Node3D",
      "Resource",
      "PackedScene",
    ],
    tokenizer: {
      root: [
        [/#.*$/, "comment"],
        [/@\w+/, "annotation"],
        [/&"[^"]*"/, "string"],
        [/"([^"\\]|\\.)*"/, "string"],
        [/'([^'\\]|\\.)*'/, "string"],
        [/\b\d+(\.\d+)?\b/, "number"],
        [
          /[A-Za-z_]\w*/,
          {
            cases: {
              "@keywords": "keyword",
              "@types": "type",
              "@default": "identifier",
            },
          },
        ],
        [/[{}()[\]]/, "@brackets"],
        [/[+\-*/%=<>!&|]+/, "operator"],
      ],
    },
  });
}
function iniciarMonaco() {
  if (janela.__monacoEditor) {
    janela.__monacoEditor.layout();
    return;
  }
  if (monacoIniciado) return;
  const requireAmd = janela.require;
  if (!requireAmd) {
    monacoFallback();
    return;
  }
  monacoIniciado = true;
  // Monaco local, da dependência do lab (mesma versão do
  // tanstack): loader AMD + worker same-origin, sem CDN.
  const baseMonaco = new URL(
    "../node_modules/monaco-editor/min/",
    import.meta.url,
  ).href;
  janela.MonacoEnvironment = { baseUrl: baseMonaco };
  requireAmd.config({ paths: { vs: `${baseMonaco}vs` } });
  requireAmd(
    ["vs/editor/editor.main"],
    () => {
      const monaco = janela.monaco;
      if (!monaco) return;
      registrarGdscript();
      const arquivo = arquivos[arquivoAtual];
      const codigoInicial = codigoAtual();
      // Tema do Monaco na paleta do site, pra não parecer uma caixa
      // cinza colada dentro da janela zinc/azul.
      monaco.editor.defineTheme("brunosrz", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "comment", foreground: "6f7a6a", fontStyle: "italic" },
          { token: "keyword", foreground: "8fc7ff" },
          { token: "string", foreground: "d8a97e" },
          { token: "number", foreground: "fbbf24" },
        ],
        colors: {
          "editor.background": "#101013",
          "editor.foreground": "#d4d4d8",
          "editorLineNumber.foreground": "#55555f",
          "editorLineNumber.activeForeground": "#a1a1aa",
          "editorCursor.foreground": "#3399ff",
          "editor.selectionBackground": "#3399ff33",
          "editor.lineHighlightBackground": "#ffffff08",
          "editorIndentGuide.background1": "#26262c",
          "editorIndentGuide.activeBackground1": "#3a3a42",
          "editorWidget.background": "#1d1d20",
          "editorWidget.border": "#2b2b31",
        },
      });
      const editor = monaco.editor.create(
        exigirElemento(document.getElementById("monaco"), "#monaco"),
        {
          value: codigoInicial,
          language: arquivo.linguagem,
          theme: raiz.dataset.tema === "claro" ? "vs" : "brunosrz",
          automaticLayout: true,
          // Hover/suggest como fixed: sem isso o overflow:hidden da
          // janela do playground corta a dica na borda do editor.
          fixedOverflowWidgets: true,
          // Quebra de linha ligada em todos os arquivos: nada de
          // scroll horizontal escondendo o fim da linha.
          wordWrap: "on",
          wrappingIndent: "indent",
          scrollbar: { horizontal: "hidden" },
          minimap: { enabled: false },
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
          fontSize: 13,
          lineHeight: 21,
          padding: { top: 14, bottom: 14 },
          renderLineHighlight: "line",
          scrollBeyondLastLine: false,
        },
      );
      janela.__monacoEditor = editor;
      editor.onDidChangeModelContent(() => {
        guardarCodigo(editor.getValue());
      });
    },
    () => {
      monacoIniciado = false;
      monacoFallback();
    },
  );
}
// A aba restaurada é ativada no fim do arquivo (ativarAba), que
// inicializa Monaco/saída/terminal/PDF conforme a aba salva.
function mostrarArquivo() {
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll("[data-arquivo]")
  )) {
    b.setAttribute("aria-selected", String(b.dataset.arquivo === arquivoAtual));
  }
  const arquivo = arquivos[arquivoAtual];
  if (janela.__monacoEditor) {
    const modelo = janela.__monacoEditor.getModel();
    janela.monaco?.editor.setModelLanguage(modelo, arquivo.linguagem);
    janela.__monacoEditor.setValue(codigoAtual());
  } else if (janela.__monacoFallback) {
    janela.__monacoFallback.value = codigoAtual();
  }
}
mostrarArquivo();
for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
  document.querySelectorAll("[data-arquivo]")
)) {
  botao.addEventListener("click", () => {
    arquivoAtual = /** @type {ArquivoPlayground} */ (botao.dataset.arquivo);
    estado.arquivo = arquivoAtual;
    salvarEstado();
    mostrarArquivo();
  });
}
exigirElemento(
  document.getElementById("resetar-codigo"),
  "#resetar-codigo",
).addEventListener("click", () => {
  if (estado.codigos[arquivoAtual]) {
    delete estado.codigos[arquivoAtual][idioma];
    if (!Object.keys(estado.codigos[arquivoAtual]).length) {
      delete estado.codigos[arquivoAtual];
    }
  }
  estado.saida = null;
  salvarEstado();
  mostrarArquivo();
  mostrarPlaceholderSaida();
});
// ---------- playground: saída do editor (xterm só leitura) ----------
// A saída usa o mesmo simulador de terminal da aba Terminal
// (xterm.js), no mesmo padrão visual: JetBrains Mono, line-height
// 1.5, cores ANSI e scroll próprio — conteúdo longo rola dentro
// do painel, na altura casada com o editor, sem esticar a janela.
const temaTerminal = {
  background: "rgba(13, 13, 16, 0)",
  foreground: "#d4d4d8",
  cursor: "#70baff",
  cursorAccent: "#0d0d10",
  selectionBackground: "rgba(51, 153, 255, 0.28)",
  black: "#18181b",
  red: "#f87171",
  green: "#77d6a2",
  yellow: "#fbbf24",
  blue: "#70baff",
  magenta: "#c084fc",
  cyan: "#67e8f9",
  white: "#fafafa",
  brightBlack: "#71717a",
  brightRed: "#fca5a5",
  brightGreen: "#86efac",
  brightYellow: "#fcd34d",
  brightBlue: "#93c5fd",
  brightMagenta: "#d8b4fe",
  brightCyan: "#a5f3fc",
  brightWhite: "#ffffff",
};
/** @type {TerminalXterm | null} */
let saidaTerm = null;
/** @type {FitAddonXterm | null} */
let saidaFit = null;
/** @type {Promise<void> | null} */
let saidaPromessa = null;
let saidaPlaceholder = !estado.saida;
function iniciarSaida() {
  if (saidaTerm) {
    saidaFit?.fit();
    return Promise.resolve();
  }
  if (saidaPromessa) return saidaPromessa;
  const caixa = exigirElemento(
    document.getElementById("saida-xterm"),
    "#saida-xterm",
  );
  const ConstrutorTerminal = janela.Terminal;
  if (!ConstrutorTerminal) {
    // Sem xterm local, cai num <pre> com scroll interno bem feito.
    if (!caixa.querySelector(".saida-fallback")) {
      const pre = document.createElement("pre");
      pre.className = "saida-fallback";
      pre.style.color = estado.saida?.erro ? "#f87171" : "";
      pre.textContent = estado.saida
        ? estado.saida.texto
        : en()
          ? "Output shows up here."
          : "Saída aparece aqui.";
      caixa.append(pre);
      pre.scrollTop = pre.scrollHeight;
    }
    return Promise.resolve();
  }
  saidaPromessa = (async () => {
    // Mesma espera da fonte do terminal interativo: sem ela o
    // xterm mede a célula errado e as letras grudam.
    try {
      await document.fonts.load('13.5px "JetBrains Mono"');
    } catch {
      /* segue com a stack de reserva */
    }
    saidaTerm = new ConstrutorTerminal({
      convertEol: true,
      allowTransparency: true,
      disableStdin: true,
      fontFamily:
        '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: 13.5,
      fontWeight: 400,
      fontWeightBold: 700,
      lineHeight: 1.5,
      letterSpacing: 0,
      cursorBlink: false,
      cursorStyle: "bar",
      cursorInactiveStyle: "none",
      scrollback: 1000,
      theme: temaTerminal,
    });
    const pacoteFitAddon = janela.FitAddon;
    if (pacoteFitAddon) {
      saidaFit = new pacoteFitAddon.FitAddon();
      saidaTerm.loadAddon(saidaFit);
    }
    saidaTerm.open(caixa);
    saidaFit?.fit();
    const fitSaida = saidaFit;
    if (fitSaida && window.ResizeObserver) {
      new ResizeObserver(() => fitSaida.fit()).observe(caixa);
    }
    if (estado.saida) {
      // Última execução restaurada, colorida do mesmo jeito.
      saidaTerm.write(
        estado.saida.erro
          ? `\x1b[38;2;248;113;113m${estado.saida.texto}\x1b[0m`
          : colorirSaida(estado.saida.texto),
      );
      saidaTerm.scrollToBottom();
    } else {
      saidaTerm.writeln(
        `\x1b[38;2;113;113;122m${en() ? "Output shows up here." : "Saída aparece aqui."}\x1b[0m`,
      );
    }
  })();
  return saidaPromessa;
}
/** @param {string} texto */
function colorirSaida(texto) {
  // ANSI no espírito de cargo/terminal: comando em azul, ok verde,
  // gate âmbar, plano azul, erro vermelho.
  return texto
    .split("\n")
    .map((linha) => {
      if (linha.startsWith("$ ")) {
        return `\x1b[38;2;112;186;255m$\x1b[0m ${linha.slice(2)}`;
      }
      if (/^\s*(Compiling|Finished|Running)\b/.test(linha)) {
        return linha.replace(
          /^(\s*)(Compiling|Finished|Running)/,
          "$1\x1b[1;38;2;119;214;162m$2\x1b[0m",
        );
      }
      return linha
        .replace("[ok]", "\x1b[38;2;119;214;162m[ok]\x1b[0m")
        .replace("[erro]", "\x1b[38;2;248;113;113m[erro]\x1b[0m")
        .replace("[error]", "\x1b[38;2;248;113;113m[error]\x1b[0m")
        .replace("[gate]", "\x1b[38;2;251;191;36m[gate]\x1b[0m")
        .replace("[plano]", "\x1b[38;2;112;186;255m[plano]\x1b[0m")
        .replace("[plan]", "\x1b[38;2;112;186;255m[plan]\x1b[0m")
        .replace("[concluído]", "\x1b[1;38;2;119;214;162m[concluído]\x1b[0m")
        .replace("[done]", "\x1b[1;38;2;119;214;162m[done]\x1b[0m");
    })
    .join("\r\n");
}
function mostrarPlaceholderSaida() {
  saidaPlaceholder = true;
  const texto = en() ? "Output shows up here." : "Saída aparece aqui.";
  if (saidaTerm) {
    saidaTerm.reset();
    saidaTerm.writeln(`\x1b[38;2;113;113;122m${texto}\x1b[0m`);
  } else {
    const pre = /** @type {HTMLElement | null} */ (
      document.querySelector("#saida-xterm .saida-fallback")
    );
    if (pre) {
      pre.textContent = texto;
      pre.style.color = "";
    }
  }
}
/**
 * @param {string} texto
 * @param {boolean} [erro]
 */
async function escreverSaida(texto, erro = false) {
  saidaPlaceholder = false;
  estado.saida = { texto, erro };
  salvarEstado();
  await iniciarSaida();
  if (saidaTerm) {
    saidaTerm.reset();
    saidaTerm.write(
      erro ? `\x1b[38;2;248;113;113m${texto}\x1b[0m` : colorirSaida(texto),
    );
    saidaTerm.scrollToBottom();
    return;
  }
  const pre = /** @type {HTMLElement | null} */ (
    document.querySelector("#saida-xterm .saida-fallback")
  );
  if (pre) {
    pre.textContent = texto;
    pre.style.color = erro ? "#f87171" : "";
    pre.scrollTop = pre.scrollHeight;
  }
}
// ---------- playground: validação antes de rodar ----------
// Rust, Python, Go e GDScript não rodam no navegador, mas saída
// simulada não pode fingir sucesso: apagar o código ou trocar por
// texto aleatório tem que voltar erro no formato da linguagem,
// em vermelho, como o compilador/interpretador devolveria. Quem
// decide é parser de verdade dos pacotes do lab, carregado preguiçoso no
// primeiro clique em Rodar: tree-sitter WASM (web-tree-sitter +
// gramáticas do tree-sitter-wasms) pra TypeScript, Rust, Go e
// Python, e o analisador GDScript em WASM
// (@gdscript-analyzer/wasm, diagnósticos de verdade do Godot 4)
// pra GDScript, que não tem gramática no tree-sitter-wasms. Por cima do
// parse, a validação estrutural abaixo confere o ponto de
// entrada de cada exemplo (fn main, package main, extends/func,
// def/import) — "aa" sozinho parseia como expressão em Python e
// GDScript, mas não é o programa do exemplo. Se o pacote local falhar, a
// estrutural vira reserva e a saída avisa, sem fingir parse.
function nomeArquivoEditor() {
  if (arquivoAtual === "imagens") {
    return en() ? "optimize_images.py" : "otimizar_imagens.py";
  }
  return {
    briefingjs: "briefingjs.ts",
    vectora: "vectora.rs",
    healthcheck: "healthcheck.go",
    ability: "player_fighter.gd",
  }[arquivoAtual];
}
function comandoEditor() {
  const arquivo = nomeArquivoEditor();
  if (arquivoAtual === "briefingjs") return `$ tsc --noEmit ${arquivo}`;
  if (arquivoAtual === "vectora") return "$ cargo run";
  if (arquivoAtual === "imagens") return `$ python3 ${arquivo} public`;
  if (arquivoAtual === "healthcheck") return `$ go run ${arquivo}`;
  return `$ godot --headless --script ${arquivo}`;
}
// Apaga comentários e strings preservando linha/coluna, pra
// validação estrutural não tropeçar em chave dentro de texto.
/**
 * @param {string} codigo
 * @param {string} linguagem
 * @returns {ResultadoMascara}
 */
function mascararCodigo(codigo, linguagem) {
  const resultado = codigo.split("");
  const comentarioLinha = ["python", "gdscript"].includes(linguagem)
    ? "#"
    : "//";
  const aspas =
    linguagem === "python" || linguagem === "gdscript"
      ? ["'''", '"""', "'", '"']
      : linguagem === "typescript"
        ? ['"', "'", "`"]
        : linguagem === "go"
          ? ['"', "`"]
          : ['"'];
  /** @param {number} inicio @param {number} fim */
  const apagar = (inicio, fim) => {
    for (let i = inicio; i < fim; i++) {
      if (codigo[i] !== "\n") resultado[i] = " ";
    }
  };
  let indice = 0;
  /** @type {ErroMascara | null} */
  let erro = null;
  while (indice < codigo.length) {
    if (codigo.startsWith(comentarioLinha, indice)) {
      let fim = codigo.indexOf("\n", indice);
      if (fim === -1) fim = codigo.length;
      apagar(indice, fim);
      indice = fim;
      continue;
    }
    if (
      ["typescript", "rust", "go"].includes(linguagem) &&
      codigo.startsWith("/*", indice)
    ) {
      const fecha = codigo.indexOf("*/", indice + 2);
      if (fecha === -1) {
        erro = { indice, tipo: "comentario" };
        apagar(indice, codigo.length);
        break;
      }
      apagar(indice, fecha + 2);
      indice = fecha + 2;
      continue;
    }
    // Char literal de Rust/Go ('x', '\n'); lifetime ('static) não casa.
    if (["rust", "go"].includes(linguagem) && codigo[indice] === "'") {
      const charLiteral = codigo.slice(indice).match(/^'(?:\\.|[^'\\\n])'/);
      if (charLiteral) {
        apagar(indice, indice + charLiteral[0].length);
        indice += charLiteral[0].length;
        continue;
      }
    }
    const delimitador = aspas.find((a) => codigo.startsWith(a, indice));
    if (delimitador) {
      let fim = indice + delimitador.length;
      let fechou = false;
      while (fim < codigo.length) {
        if (delimitador !== "`" && codigo[fim] === "\\") {
          fim += 2;
          continue;
        }
        if (codigo.startsWith(delimitador, fim)) {
          fechou = true;
          break;
        }
        if (delimitador.length === 1 && codigo[fim] === "\n") break;
        fim++;
      }
      if (!fechou) erro = { indice, tipo: "string" };
      apagar(indice, fechou ? fim + delimitador.length : fim);
      indice = fechou ? fim + delimitador.length : fim;
      continue;
    }
    indice++;
  }
  return { texto: resultado.join(""), erro };
}
/**
 * @param {string} codigo
 * @param {number} indice
 * @returns {{ linha: number, coluna: number }}
 */
function posicaoNoCodigo(codigo, indice) {
  const linhas = codigo.slice(0, indice).split("\n");
  return { linha: linhas.length, coluna: (linhas.at(-1) ?? "").length + 1 };
}
/**
 * @param {string} codigo
 * @param {string} mascarado
 * @returns {{ indice: number, token: string, linha: number, coluna: number } | null}
 */
function primeiroTrechoSignificativo(codigo, mascarado) {
  const achado = mascarado.match(/\S/);
  if (!achado || achado.index === undefined) return null;
  const indice = achado.index;
  const token =
    codigo.slice(indice).match(/^[A-Za-z_À-ÖØ-öø-ÿ][\wÀ-ÖØ-öø-ÿ]*|^\S/)?.[0] ??
    "EOF";
  return { indice, token, ...posicaoNoCodigo(codigo, indice) };
}
/**
 * @param {string} codigo
 * @param {string} mascarado
 * @returns {{ esperado: string | null, encontrado: string, linha: number, coluna: number } | null}
 */
function verificarDelimitadores(codigo, mascarado) {
  /** @type {{ [char: string]: string }} */
  const fechamentoDe = { "(": ")", "[": "]", "{": "}" };
  /** @type {{ [char: string]: string }} */
  const aberturaDe = { ")": "(", "]": "[", "}": "{" };
  /** @type {{ char: string, linha: number, coluna: number }[]} */
  const pilha = [];
  for (let i = 0; i < mascarado.length; i++) {
    const char = mascarado[i];
    if (fechamentoDe[char]) {
      pilha.push({ char, ...posicaoNoCodigo(codigo, i) });
    } else if (aberturaDe[char]) {
      const topo = pilha.at(-1);
      if (!topo || topo.char !== aberturaDe[char]) {
        return {
          esperado: topo ? fechamentoDe[topo.char] : null,
          encontrado: char,
          ...posicaoNoCodigo(codigo, i),
        };
      }
      pilha.pop();
    }
  }
  const topo = pilha.at(-1);
  if (topo) {
    return {
      esperado: fechamentoDe[topo.char],
      encontrado: "EOF",
      linha: topo.linha,
      coluna: topo.coluna,
    };
  }
  return null;
}
// Linha só de palavras soltas ("hello world", "Ahh") não é código
// em nenhuma das linguagens do editor — fora os começos legítimos
// (import, extends, package...) e expressões com operador-palavra
// (x is None, x instanceof Foo). Em Go, campo de struct/interface
// ("Nome string") é legítimo e fica fora da checagem.
/**
 * @param {string} mascarado
 * @param {string} linguagem
 * @returns {{ linha: number, coluna: number, token: string, colunaSegunda: number, tokenSegunda: string } | null}
 */
function linhaDeTextoSolto(mascarado, linguagem) {
  /** @type {{ [linguagem: string]: Set<string> }} */
  const permitidasPorLinguagem = {
    typescript: new Set(
      "const let var function class interface type enum import export return if else for while do switch case default try catch finally throw new await async static public private protected readonly abstract declare namespace module extends implements break continue debugger typeof void delete yield".split(
        " ",
      ),
    ),
    rust: new Set(
      "use fn struct enum impl trait const static mod pub type macro_rules extern async unsafe crate return if else for while loop match break continue let mut ref move dyn where true false".split(
        " ",
      ),
    ),
    python: new Set(
      "import from def class return if elif else for while with try except finally raise assert pass break continue global nonlocal del yield await async lambda not True False None match case".split(
        " ",
      ),
    ),
    gdscript: new Set(
      "extends class_name signal enum const var func return if elif else for while match when pass break continue static await yield assert true false null".split(
        " ",
      ),
    ),
    go: new Set(
      "package import type var const func return if else for switch select case default defer go break continue goto fallthrough".split(
        " ",
      ),
    ),
  };
  const permitidas = permitidasPorLinguagem[linguagem] ?? new Set();
  /** @type {{ [linguagem: string]: Set<string> }} */
  const operadoresPorLinguagem = {
    typescript: new Set(["instanceof", "in", "of"]),
    rust: new Set(["as", "in"]),
    python: new Set(["and", "or", "not", "is", "in"]),
    gdscript: new Set(["and", "or", "not", "is", "in", "as"]),
    go: new Set(),
  };
  const operadores = operadoresPorLinguagem[linguagem] ?? new Set();
  const identificador = "[A-Za-z_$À-ÖØ-öø-ÿ][\\w$À-ÖØ-öø-ÿ]*";
  const variasPalavras = new RegExp(
    `^${identificador}(?:\\s+${identificador})+$`,
  );
  const palavraSozinha = new RegExp(`^${identificador}$`);
  let profundidadeParenteses = 0;
  let profundidadeChaves = 0;
  /** @type {number | null} */
  let profundidadeTipo = null;
  const linhas = mascarado.split("\n");
  for (let i = 0; i < linhas.length; i++) {
    const conteudo = linhas[i].trim();
    if (!conteudo) continue;
    const solta =
      variasPalavras.test(conteudo) ||
      (["python", "gdscript"].includes(linguagem) &&
        palavraSozinha.test(conteudo));
    if (solta && profundidadeParenteses === 0 && profundidadeTipo === null) {
      const palavras = conteudo.split(/\s+/);
      const temOperador = palavras.some((p) => operadores.has(p));
      if (!permitidas.has(palavras[0]) && !temOperador) {
        const coluna = linhas[i].search(/\S/) + 1;
        return {
          linha: i + 1,
          coluna,
          token: palavras[0],
          colunaSegunda:
            palavras.length > 1
              ? coluna + conteudo.indexOf(palavras[1], palavras[0].length)
              : coluna,
          tokenSegunda: palavras[1] ?? palavras[0],
        };
      }
    }
    for (const char of conteudo) {
      if (char === "(" || char === "[") profundidadeParenteses++;
      if (char === ")" || char === "]") {
        profundidadeParenteses = Math.max(0, profundidadeParenteses - 1);
      }
    }
    if (linguagem === "go") {
      const deltaChaves =
        (conteudo.match(/\{/g)?.length ?? 0) -
        (conteudo.match(/\}/g)?.length ?? 0);
      if (/(?:^|\s)(?:struct|interface)\s*\{$/.test(conteudo)) {
        profundidadeTipo = profundidadeChaves + deltaChaves;
      }
      profundidadeChaves += deltaChaves;
      if (profundidadeTipo !== null && profundidadeChaves < profundidadeTipo) {
        profundidadeTipo = null;
      }
    }
  }
  return null;
}
// Indentação de Python/GDScript: bloco depois de dois-pontos,
// dedent casando com nível conhecido, sem misturar tab e espaço.
/**
 * @param {string} codigo
 * @param {string} mascarado
 * @param {string} linguagem
 * @returns {{ tipo: "mistura" | "bloco" | "inesperado" | "desrecuo" | "dois-pontos", linha: number, coluna: number } | null}
 */
function erroDeIndentacao(codigo, mascarado, linguagem) {
  const cabecalhos =
    linguagem === "python"
      ? /^(?:async\s+def|def|class|if|elif|else|for|while|with|try|except|finally|match|case)\b/
      : /^(?:func|if|elif|else|for|while|match)\b/;
  const linhasOriginais = codigo.split("\n");
  const linhas = mascarado.split("\n");
  const niveis = [0];
  /** @type {LinhaAnteriorIndentacao | null} */
  let anterior = null;
  let profundidade = 0;
  for (let i = 0; i < linhas.length; i++) {
    const conteudo = linhas[i].trim();
    if (!conteudo) continue;
    const delta =
      (conteudo.match(/[[({]/g)?.length ?? 0) -
      (conteudo.match(/[\])}]/g)?.length ?? 0);
    if (profundidade > 0 || anterior?.continuacao) {
      profundidade = Math.max(0, profundidade + delta);
      /** @type {number} */
      const recuoAnterior = anterior?.recuo ?? 0;
      anterior = {
        linha: i + 1,
        recuo: recuoAnterior,
        // Condição quebrada em várias linhas fecha com "):" —
        // é essa linha que abre o bloco, no recuo da abertura.
        bloco: profundidade === 0 && /:\s*$/.test(conteudo),
        continuacao: conteudo.endsWith("\\"),
      };
      continue;
    }
    const prefixo = linhasOriginais[i].match(/^[\t ]*/)?.[0] ?? "";
    if (prefixo.includes("\t") && prefixo.includes(" ")) {
      return { tipo: "mistura", linha: i + 1, coluna: 1 };
    }
    const recuo = [...prefixo].reduce(
      (total, char) => total + (char === " " ? 1 : 4),
      0,
    );
    if (anterior?.bloco && recuo <= anterior.recuo) {
      return { tipo: "bloco", linha: i + 1, coluna: recuo + 1 };
    }
    if (recuo > (niveis.at(-1) ?? 0)) {
      if (!anterior?.bloco) {
        return { tipo: "inesperado", linha: i + 1, coluna: recuo + 1 };
      }
      niveis.push(recuo);
    } else if (recuo < (niveis.at(-1) ?? 0)) {
      while (niveis.length > 1 && recuo < (niveis.at(-1) ?? 0)) niveis.pop();
      if (recuo !== (niveis.at(-1) ?? 0)) {
        return { tipo: "desrecuo", linha: i + 1, coluna: recuo + 1 };
      }
    }
    if (
      cabecalhos.test(conteudo) &&
      profundidade + delta === 0 &&
      !/:\s*$/.test(conteudo) &&
      !/:\s+\S/.test(conteudo)
    ) {
      return { tipo: "dois-pontos", linha: i + 1, coluna: recuo + 1 };
    }
    profundidade = Math.max(0, profundidade + delta);
    anterior = {
      linha: i + 1,
      recuo,
      // Linha terminando em dois-pontos abre bloco (inclui braço
      // de match do GDScript e case do Python).
      bloco: /:\s*$/.test(conteudo),
      continuacao: conteudo.endsWith("\\"),
    };
  }
  if (anterior?.bloco) {
    return {
      tipo: "bloco",
      linha: anterior.linha + 1,
      coluna: anterior.recuo + 1,
    };
  }
  return null;
}
/**
 * @param {string} codigo
 * @param {number} linha
 * @param {number} [coluna]
 * @param {number} [tamanho]
 */
function trechoDoErro(codigo, linha, coluna = 1, tamanho = 1) {
  const texto = codigo.split("\n")[linha - 1] ?? "";
  const numero = String(linha);
  return `${numero} | ${texto}\n${" ".repeat(numero.length)} | ${" ".repeat(Math.max(0, coluna - 1))}${"^".repeat(Math.max(1, tamanho))}`;
}
/**
 * @param {string} codigo
 * @returns {string | null}
 */
function validarCodigoEditor(codigo) {
  const linguagem = arquivos[arquivoAtual].linguagem;
  const arquivo = nomeArquivoEditor();
  const comando = comandoEditor();
  const mascarado = mascararCodigo(codigo, linguagem);
  const primeiro = primeiroTrechoSignificativo(codigo, mascarado.texto);
  /** @param {string} detalhe */
  const erro = (detalhe) => `${comando}\n${detalhe}`;
  const vazio = en()
    ? "empty code; nothing to run"
    : "código vazio; nada para executar";

  if (!primeiro) {
    if (linguagem === "typescript") {
      return erro(`${arquivo}:1:1 - error: ${vazio}.`);
    }
    if (linguagem === "rust") {
      return erro(
        "error[E0601]: `main` function not found in crate `vectora`\n" +
          "  = help: consider adding a `main` function to `vectora.rs`\n" +
          "error: could not compile `vectora` due to 1 previous error",
      );
    }
    if (linguagem === "python") {
      return erro(`  File "${arquivo}", line 1\nSyntaxError: ${vazio}`);
    }
    if (linguagem === "go") {
      return erro(`./${arquivo}:1:1: expected 'package', found 'EOF'`);
    }
    return erro(
      `Parse Error: Unexpected end of file (${vazio}).\n` +
        `   at: GDScript::reload (res://${arquivo}:1)`,
    );
  }

  if (mascarado.erro) {
    const { linha, coluna } = posicaoNoCodigo(codigo, mascarado.erro.indice);
    const string = mascarado.erro.tipo === "string";
    if (linguagem === "typescript") {
      return erro(
        `${arquivo}:${linha}:${coluna} - error ${string ? "TS1002: Unterminated string literal" : "TS1010: '*/' expected"}.`,
      );
    }
    if (linguagem === "rust") {
      return erro(
        `error: unterminated ${string ? "string literal" : "block comment"}\n` +
          ` --> ${arquivo}:${linha}:${coluna}\n${trechoDoErro(codigo, linha, coluna)}\n` +
          "error: could not compile `vectora` due to 1 previous error",
      );
    }
    if (linguagem === "python") {
      return erro(
        `  File "${arquivo}", line ${linha}\n` +
          `    ${(codigo.split("\n")[linha - 1] ?? "").trim()}\n` +
          `SyntaxError: unterminated string literal (detected at line ${linha})`,
      );
    }
    if (linguagem === "go") {
      return erro(
        `./${arquivo}:${linha}:${coluna}: ${string ? "string literal not terminated" : "comment not terminated"}`,
      );
    }
    return erro(
      `Parse Error: Unterminated string.\n   at: GDScript::reload (res://${arquivo}:${linha})`,
    );
  }

  // Primeiro token já denuncia texto aleatório nas linguagens com
  // ponto de entrada rígido.
  if (linguagem === "go" && primeiro.token !== "package") {
    const encontrado = /^[A-Za-z_]/.test(primeiro.token)
      ? primeiro.token
      : `'${primeiro.token}'`;
    return erro(
      `./${arquivo}:${primeiro.linha}:${primeiro.coluna}: expected 'package', found ${encontrado}`,
    );
  }
  if (linguagem === "rust") {
    const itens = new Set(
      "# use fn struct enum impl trait const static mod pub type macro_rules extern async unsafe crate".split(
        " ",
      ),
    );
    if (!itens.has(primeiro.token)) {
      return erro(
        `error: expected item, found \`${primeiro.token}\`\n` +
          ` --> ${arquivo}:${primeiro.linha}:${primeiro.coluna}\n` +
          `${trechoDoErro(codigo, primeiro.linha, primeiro.coluna, primeiro.token.length)}\n` +
          "error: could not compile `vectora` due to 1 previous error",
      );
    }
  }
  if (linguagem === "gdscript") {
    const comecos = new Set(
      "@ extends class_name signal enum const var func static".split(" "),
    );
    if (!comecos.has(primeiro.token)) {
      const detalhe = /^[A-Za-z_]/.test(primeiro.token)
        ? `Unexpected identifier "${primeiro.token}" in class body`
        : `Unexpected token "${primeiro.token}"`;
      return erro(
        `Parse Error: ${detalhe}.\n` +
          `${trechoDoErro(codigo, primeiro.linha, primeiro.coluna, primeiro.token.length)}\n` +
          `   at: GDScript::reload (res://${arquivo}:${primeiro.linha})`,
      );
    }
  }

  const solta = linhaDeTextoSolto(mascarado.texto, linguagem);
  if (solta) {
    if (linguagem === "typescript") {
      return erro(
        `${arquivo}:${solta.linha}:${solta.coluna} - error TS2304: Cannot find name '${solta.token}'.`,
      );
    }
    if (linguagem === "rust") {
      return erro(
        `error: expected item, found \`${solta.token}\`\n` +
          ` --> ${arquivo}:${solta.linha}:${solta.coluna}\n` +
          `${trechoDoErro(codigo, solta.linha, solta.coluna, solta.token.length)}\n` +
          "error: could not compile `vectora` due to 1 previous error",
      );
    }
    if (linguagem === "python") {
      const texto = (codigo.split("\n")[solta.linha - 1] ?? "").trim();
      return erro(
        `  File "${arquivo}", line ${solta.linha}\n    ${texto}\n` +
          `    ${" ".repeat(Math.max(0, solta.colunaSegunda - solta.coluna))}${"^".repeat(solta.tokenSegunda.length)}\n` +
          "SyntaxError: invalid syntax",
      );
    }
    if (linguagem === "go") {
      return erro(
        `./${arquivo}:${solta.linha}:${solta.coluna}: syntax error: unexpected ${solta.token}`,
      );
    }
    return erro(
      `Parse Error: Unexpected identifier "${solta.token}" in class body.\n` +
        `${trechoDoErro(codigo, solta.linha, solta.coluna, solta.token.length)}\n` +
        `   at: GDScript::reload (res://${arquivo}:${solta.linha})`,
    );
  }

  const delimitador = verificarDelimitadores(codigo, mascarado.texto);
  if (delimitador) {
    const { linha, coluna, esperado, encontrado } = delimitador;
    if (linguagem === "typescript") {
      return erro(
        `${arquivo}:${linha}:${coluna} - error TS1005: '${esperado ?? encontrado}' expected.`,
      );
    }
    if (linguagem === "rust") {
      return erro(
        `error: mismatched closing delimiter: \`${encontrado}\`${esperado ? `, expected \`${esperado}\`` : ""}\n` +
          ` --> ${arquivo}:${linha}:${coluna}\n${trechoDoErro(codigo, linha, coluna)}\n` +
          "error: could not compile `vectora` due to 1 previous error",
      );
    }
    if (linguagem === "python") {
      const detalhe =
        encontrado === "EOF"
          ? `SyntaxError: '${esperado}' was never closed`
          : `SyntaxError: closing parenthesis '${encontrado}' does not match opening parenthesis '${esperado === ")" ? "(" : esperado === "]" ? "[" : "{"}'`;
      return erro(`  File "${arquivo}", line ${linha}\n${detalhe}`);
    }
    if (linguagem === "go") {
      return erro(
        `./${arquivo}:${linha}:${coluna}: syntax error: unexpected ${encontrado === "EOF" ? "EOF" : encontrado}${esperado ? `, expected ${esperado}` : ""}`,
      );
    }
    return erro(
      `Parse Error: Expected closing "${esperado ?? encontrado}".\n` +
        `   at: GDScript::reload (res://${arquivo}:${linha})`,
    );
  }

  if (["python", "gdscript"].includes(linguagem)) {
    const indentacao = erroDeIndentacao(codigo, mascarado.texto, linguagem);
    if (indentacao) {
      const mensagensPython = {
        mistura: "TabError: inconsistent use of tabs and spaces in indentation",
        bloco: "IndentationError: expected an indented block",
        inesperado: "IndentationError: unexpected indent",
        desrecuo:
          "IndentationError: unindent does not match any outer indentation level",
        "dois-pontos": "SyntaxError: expected ':'",
      };
      const mensagensGd = {
        mistura: "Parse Error: Mixed tabs and spaces in indentation",
        bloco: "Parse Error: Expected indented block",
        inesperado: "Parse Error: Unexpected indent",
        desrecuo: "Parse Error: Unindent does not match any outer level",
        "dois-pontos": 'Parse Error: Expected ":"',
      };
      if (linguagem === "python") {
        return erro(
          `  File "${arquivo}", line ${indentacao.linha}\n${mensagensPython[indentacao.tipo]}`,
        );
      }
      return erro(
        `${mensagensGd[indentacao.tipo]}.\n` +
          `   at: GDScript::reload (res://${arquivo}:${indentacao.linha})`,
      );
    }
  }

  // Ponto de entrada / estrutura mínima de cada exemplo.
  if (linguagem === "typescript") {
    const temPalavraChave =
      /\b(?:const|let|var|function|class|interface|type|enum|import|export|return|if|for|while|switch|try|throw|new|await|async|console)\b/.test(
        mascarado.texto,
      );
    if (!temPalavraChave) {
      const detalhe = /^[A-Za-z_$]/.test(primeiro.token)
        ? `error TS2304: Cannot find name '${primeiro.token}'`
        : "error TS1005: ';' expected";
      return erro(
        `${arquivo}:${primeiro.linha}:${primeiro.coluna} - ${detalhe}.`,
      );
    }
  }
  if (linguagem === "rust" && !/\bfn\s+main\s*\(/.test(mascarado.texto)) {
    return erro(
      "error[E0601]: `main` function not found in crate `vectora`\n" +
        ` --> ${arquivo}:${primeiro.linha}:${primeiro.coluna}\n` +
        `${trechoDoErro(codigo, primeiro.linha, primeiro.coluna, primeiro.token.length)}\n` +
        "  = help: consider adding a `main` function to `vectora.rs`\n" +
        "error: could not compile `vectora` due to 1 previous error",
    );
  }
  if (linguagem === "python") {
    const temEstrutura =
      /^\s*(?:async\s+def|def|import|from\s+\S+\s+import)\b/m.test(
        mascarado.texto,
      );
    if (!temEstrutura) {
      const esperado = en()
        ? "expected 'def' or 'import'"
        : "esperado 'def' ou 'import'";
      return erro(
        `  File "${arquivo}", line ${primeiro.linha}\nSyntaxError: ${esperado}`,
      );
    }
  }
  if (linguagem === "go") {
    const pacote = mascarado.texto.match(/^\s*package\s+([A-Za-z_]\w*)/m);
    if (!pacote) {
      return erro(
        `./${arquivo}:${primeiro.linha}:${primeiro.coluna}: expected 'IDENT', found '${primeiro.token}'`,
      );
    }
    if (pacote[1] !== "main") {
      return erro(`package ${pacote[1]} is not a main package`);
    }
    if (!/\bfunc\s+main\s*\(/.test(mascarado.texto)) {
      return erro(
        `./${arquivo}:${primeiro.linha}:${primeiro.coluna}: function main is undeclared in the main package`,
      );
    }
  }
  if (
    linguagem === "gdscript" &&
    !/^\s*(?:extends|func)\b/m.test(mascarado.texto)
  ) {
    const esperado = en()
      ? 'Expected "extends" or "func"'
      : 'Esperado "extends" ou "func"';
    return erro(
      `Parse Error: ${esperado}.\n` +
        `   at: GDScript::reload (res://${arquivo}:${primeiro.linha})`,
    );
  }
  return null;
}
// ---------- playground: parsers reais dos pacotes do lab ----------
// Carregamento preguiçoso por linguagem, no primeiro Rodar: nada
// disso pesa na abertura da página. Gramática WASM fica em cache
// na memória; trocar de arquivo só baixa a gramática nova.
const PACOTE_TREE_SITTER = new URL(
  "../node_modules/web-tree-sitter",
  import.meta.url,
).href;
const PACOTE_GRAMATICAS = new URL(
  "../node_modules/tree-sitter-wasms/out",
  import.meta.url,
).href;
const PACOTE_GDSCRIPT = new URL(
  "../node_modules/@gdscript-analyzer/wasm/gdscript_wasm.js",
  import.meta.url,
).href;
/** @type {Promise<ModuloTreeSitter> | null} */
let treeSitterPromessa = null;
/** @type {{ [linguagem: string]: GramaticaTreeSitter }} */
const gramaticasCarregadas = {};
/** @type {AnalisadorGdscript | null} */
let analisadorGdscript = null;
/**
 * @param {string} linguagem
 * @returns {Promise<ParserTreeSitter | AnalisadorGdscript>}
 */
async function carregarParser(linguagem) {
  if (linguagem === "gdscript") {
    if (!analisadorGdscript) {
      const modulo = /** @type {ModuloGdscript} */ (
        await import(PACOTE_GDSCRIPT)
      );
      await modulo.default();
      analisadorGdscript = new modulo.Analyzer();
    }
    return analisadorGdscript;
  }
  if (!treeSitterPromessa) {
    treeSitterPromessa = (async () => {
      const modulo = /** @type {ModuloTreeSitter} */ (
        await import(`${PACOTE_TREE_SITTER}/tree-sitter.js`)
      );
      await modulo.Parser.init({
        locateFile: () => `${PACOTE_TREE_SITTER}/tree-sitter.wasm`,
      });
      return modulo;
    })();
    // Falha de carga não fica cacheada: próximo clique tenta de novo.
    treeSitterPromessa.catch(() => {
      treeSitterPromessa = null;
    });
  }
  const modulo = await treeSitterPromessa;
  if (!gramaticasCarregadas[linguagem]) {
    gramaticasCarregadas[linguagem] = await modulo.Language.load(
      `${PACOTE_GRAMATICAS}/tree-sitter-${linguagem}.wasm`,
    );
  }
  const parser = new modulo.Parser();
  parser.setLanguage(gramaticasCarregadas[linguagem]);
  return parser;
}
// Primeiro nó de erro da árvore, com linha/coluna (1-based).
/**
 * @param {NoTreeSitter} no
 * @returns {{ linha: number, coluna: number, tamanho: number, faltando: string | null } | null}
 */
function primeiroErroTreeSitter(no) {
  if (no.isError || no.isMissing || no.type === "ERROR") {
    return {
      linha: no.startPosition.row + 1,
      coluna: no.startPosition.column + 1,
      tamanho: Math.max(1, no.endIndex - no.startIndex),
      faltando: no.isMissing ? no.type : null,
    };
  }
  for (const filho of no.children) {
    const erro = primeiroErroTreeSitter(filho);
    if (erro) return erro;
  }
  return null;
}
// Parse de verdade: devolve o erro formatado na linguagem, ou
// null se parseou. Lança se o pacote não entregar o parser — quem
// chama decide o fallback honesto.
/**
 * @param {string} codigo
 * @returns {Promise<string | null>}
 */
async function erroDeParse(codigo) {
  const linguagem = arquivos[arquivoAtual].linguagem;
  const arquivo = nomeArquivoEditor();
  const comando = comandoEditor();
  const parser = await carregarParser(linguagem);
  /** @type {number} */
  let linha;
  /** @type {number} */
  let coluna;
  let tamanho = 1;
  /** @type {string | null} */
  let faltando = null;
  if (linguagem === "gdscript") {
    // Diagnóstico real do analisador: só severidade de erro
    // barra a execução; aviso (divisão inteira etc.) não.
    const uri = "inmemory://player_fighter.gd";
    const analisador = /** @type {AnalisadorGdscript} */ (parser);
    analisador.openDocument(uri, codigo, null);
    const diagnostico = analisador
      .diagnostics(uri)
      .find((d) => d.severity === "error");
    if (!diagnostico) return null;
    // Range vem em offset de bytes UTF-8; converte pra índice
    // da string antes de tirar linha/coluna.
    const bytes = new TextEncoder().encode(codigo);
    const indice = new TextDecoder().decode(
      bytes.slice(0, diagnostico.range.start),
    ).length;
    ({ linha, coluna } = posicaoNoCodigo(codigo, indice));
    tamanho = Math.max(1, diagnostico.range.end - diagnostico.range.start);
    return (
      `${comando}\nParse Error: ${diagnostico.message}\n` +
      `${trechoDoErro(codigo, linha, coluna, tamanho)}\n` +
      `   at: GDScript::reload (res://${arquivo}:${linha})`
    );
  } else {
    const arvore = /** @type {ParserTreeSitter} */ (parser).parse(codigo);
    if (!arvore.rootNode.hasError) return null;
    const erro = primeiroErroTreeSitter(arvore.rootNode);
    if (!erro) return null;
    ({ linha, coluna, tamanho, faltando } = erro);
  }
  const token =
    codigo
      .split("\n")
      [linha - 1]?.slice(coluna - 1)
      .match(/^[A-Za-z_À-ÖØ-öø-ÿ][\wÀ-ÖØ-öø-ÿ]*|^\S/)?.[0] ?? "EOF";
  const trecho = trechoDoErro(codigo, linha, coluna, tamanho);
  if (linguagem === "typescript") {
    return (
      `${comando}\n${arquivo}:${linha}:${coluna} - error ` +
      `${faltando ? `TS1005: '${faltando}' expected` : `TS1005: ';' expected, found '${token}'`}.`
    );
  }
  if (linguagem === "rust") {
    return (
      `${comando}\nerror: expected item, found \`${token}\`\n` +
      ` --> ${arquivo}:${linha}:${coluna}\n${trecho}\n` +
      "error: could not compile `vectora` due to 1 previous error"
    );
  }
  if (linguagem === "python") {
    const texto = (codigo.split("\n")[linha - 1] ?? "").trim();
    return (
      `${comando}\n  File "${arquivo}", line ${linha}\n    ${texto}\n` +
      "SyntaxError: invalid syntax"
    );
  }
  if (linguagem === "go") {
    return (
      `${comando}\n./${arquivo}:${linha}:${coluna}: syntax error: ` +
      `unexpected ${token}${faltando ? `, expected ${faltando}` : ""}`
    );
  }
  return (
    `${comando}\nParse Error: Unexpected token "${token}".\n${trecho}\n` +
    `   at: GDScript::reload (res://${arquivo}:${linha})`
  );
}
const botaoRodar = exigirElemento(
  /** @type {HTMLButtonElement | null} */ (
    document.getElementById("rodar-codigo")
  ),
  "#rodar-codigo",
);
botaoRodar.addEventListener("click", async () => {
  const codigo = janela.__monacoEditor
    ? janela.__monacoEditor.getValue()
    : janela.__monacoFallback
      ? janela.__monacoFallback.value
      : codigoAtual();
  const linguagem = arquivos[arquivoAtual].linguagem;
  // Estrutural primeiro: vazio/texto solto/sem ponto de entrada
  // nem precisa baixar parser pra saber que está errado.
  const erroValidacao = validarCodigoEditor(codigo);
  if (erroValidacao) {
    escreverSaida(erroValidacao, true);
    return;
  }
  // Parser de verdade decide o resto da sintaxe. Botão ocupado
  // enquanto baixa gramática, pra clique repetido não empilhar.
  const rotulo = botaoRodar.textContent;
  botaoRodar.disabled = true;
  botaoRodar.textContent = en() ? "Parsing…" : "Parseando…";
  let avisoReserva = "";
  try {
    const erroParse = await erroDeParse(codigo);
    if (erroParse) {
      escreverSaida(erroParse, true);
      return;
    }
  } catch {
    // Parser fora: não finge parse. A estrutural já passou; a saída
    // sai com o aviso de que foi reserva, não parser real.
    avisoReserva = en()
      ? "(parser unavailable — structural check only)\n"
      : "(parser indisponível — só validação estrutural)\n";
  } finally {
    botaoRodar.disabled = false;
    botaoRodar.textContent = rotulo;
  }
  if (["rust", "python", "go", "gdscript"].includes(linguagem)) {
    // Rust, Python, Go e GDScript não rodam no navegador: a
    // saída é simulada como o comando real do exemplo (cargo
    // run, python3, go run, godot), guardada junto do arquivo.
    const arquivo = arquivos[arquivoAtual];
    escreverSaida(
      avisoReserva + (en() ? (arquivo.saidaEn ?? "") : (arquivo.saida ?? "")),
    );
    return;
  }
  /** @type {string[]} */
  const linhas = [];
  const consoleFalso = {
    /** @param {unknown[]} args */
    log: (...args) => linhas.push(args.join(" ")),
  };
  try {
    const executavel = codigo.replace(/export function/g, "function");
    new Function("console", executavel)(consoleFalso);
    escreverSaida(
      avisoReserva +
        (linhas.join("\n") ||
          (en()
            ? "(no output — add a console.log)"
            : "(sem saída — defina um console.log)")),
    );
  } catch (erro) {
    escreverSaida(`${en() ? "Error" : "Erro"}: ${mensagemDeErro(erro)}`, true);
  }
});

// ---------- playground: terminal xterm ----------
// Visual no padrão do terminal do Vectora e do Ghostty: JetBrains
// Mono, line-height folgado, fundo translúcido, prompt discreto,
// histórico nas setas e Tab completando. Comandos de verdade pra
// brincar (help lista) e modo JS que roda JavaScript no navegador
// como o console do inspetor — soma, variável, console.log.
let terminalIniciado = false;
/** @param {boolean} [focar] */
async function iniciarTerminal(focar = false) {
  if (terminalIniciado) {
    if (focar) janela.__termLab?.focus();
    return;
  }
  const caixa = exigirElemento(document.getElementById("xterm"), "#xterm");
  const ConstrutorTerminal = janela.Terminal;
  if (!ConstrutorTerminal) {
    caixa.textContent = en()
      ? "Terminal failed to load (local package)."
      : "Terminal não carregou (pacote local).";
    return;
  }
  terminalIniciado = true;
  // Sem a fonte carregada o xterm mede a célula com a fonte de
  // reserva e as letras saem grudadas; espera a JetBrains Mono.
  try {
    await document.fonts.load('13.5px "JetBrains Mono"');
  } catch {
    /* segue com a stack de reserva */
  }
  const term = new ConstrutorTerminal({
    convertEol: true,
    allowTransparency: true,
    fontFamily:
      '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 13.5,
    fontWeight: 400,
    fontWeightBold: 700,
    lineHeight: 1.5,
    letterSpacing: 0,
    cursorBlink: true,
    cursorStyle: "block",
    scrollback: 500,
    theme: temaTerminal,
  });
  /** @type {FitAddonXterm | null} */
  let fit = null;
  const pacoteFitAddon = janela.FitAddon;
  if (pacoteFitAddon) {
    fit = new pacoteFitAddon.FitAddon();
    term.loadAddon(fit);
  }
  janela.__termLab = term;
  term.open(caixa);
  fit?.fit();
  const fitTerminal = fit;
  if (fitTerminal && window.ResizeObserver) {
    new ResizeObserver(() => fitTerminal.fit()).observe(caixa);
  }
  // Restaurar a aba no reload não rouba o foco (nem rola a página);
  // clicar na aba, sim.
  if (focar) term.focus();
  // Cores ANSI na paleta do site, compartilhadas pelos comandos.
  /** @type {{ [nome: string]: (texto: string | null) => string }} */
  const cor = {
    cinza: (s) => `\x1b[38;2;161;161;170m${s}\x1b[0m`,
    azul: (s) => `\x1b[38;2;112;186;255m${s}\x1b[0m`,
    verde: (s) => `\x1b[38;2;119;214;162m${s}\x1b[0m`,
    ambar: (s) => `\x1b[38;2;251;191;36m${s}\x1b[0m`,
    vermelho: (s) => `\x1b[38;2;248;113;113m${s}\x1b[0m`,
  };
  // Histórico, transcrição e rascunho vêm do estado: recarregar
  // devolve o terminal como estava, setas inclusive.
  let linha = estado.terminal.rascunho;
  const historico = [...estado.terminal.historico];
  let indiceHistorico = -1;
  let rascunho = "";
  let modoJs = false;
  // input() esperando a próxima linha como resposta (programação
  // básica, mais abaixo); prompt vira "> " enquanto espera.
  /** @type {AguardandoInput | null} */
  let aguardandoInput = null;
  // Cursor dentro da linha (índice em pontos de código): setas
  // laterais movem, inserir/apagar acontece onde o cursor está,
  // não só no fim. Redesenhar reposiciona o cursor no lugar.
  let cursor = [...linha].length;
  const promptTexto = () =>
    aguardandoInput
      ? `${cor.ambar(">")} `
      : modoJs
        ? `${cor.ambar("js>")} `
        : `${cor.azul("brunosrz@lab")} ${cor.verde("$")} `;
  const prompt = () => {
    const resto = [...linha].length - cursor;
    term.write(
      `\r\n${promptTexto()}${linha}${resto > 0 ? `\x1b[${resto}D` : ""}`,
    );
  };
  const redesenhar = () => {
    const resto = [...linha].length - cursor;
    term.write(
      `\r\x1b[K${promptTexto()}${linha}${resto > 0 ? `\x1b[${resto}D` : ""}`,
    );
  };
  // Troca linha/cursor, persiste o rascunho e redesenha.
  /** @param {string} nova @param {number} [novoCursor] */
  const definirLinha = (nova, novoCursor = [...nova].length) => {
    linha = nova;
    cursor = Math.max(0, Math.min(novoCursor, [...linha].length));
    estado.terminal.rascunho = linha;
    salvarEstadoAgendado();
    redesenhar();
  };
  /**
   * @param {"cmd" | "out"} t
   * @param {string} v
   */
  const registrar = (t, v) => {
    estado.terminal.transcricao ??= [];
    estado.terminal.transcricao.push({ t, v });
    estado.terminal.transcricao = estado.terminal.transcricao.slice(-300);
    estado.terminal.historico = [...historico];
    estado.terminal.rascunho = linha;
    salvarEstado();
  };
  /** @param {string} texto */
  const imprimir = (texto) => {
    term.writeln(texto);
    registrar("out", texto);
  };
  // Saída que chega depois do prompt (Promise resolvida): escreve
  // por cima da linha atual e redesenha o prompt com o rascunho.
  /** @param {string} texto */
  const imprimirAssincrono = (texto) => {
    term.write(`\r\x1b[K${texto}\r\n`);
    registrar("out", texto);
    redesenhar();
  };
  const boasVindas = en()
    ? 'brunosrz lab terminal. Type help — or try print("hi") and 2+10.'
    : 'Terminal do laboratório brunosrz. Digite help — ou tente print("oi") e 2+10.';
  const boasVindasConhecidas = new Set([
    boasVindas,
    "brunosrz lab terminal. Type help.",
    "Terminal do laboratório brunosrz. Digite help.",
    "brunosrz lab terminal. Type help — or try js 2+2.",
    "Terminal do laboratório brunosrz. Digite help — ou tente js 2+2.",
    "brunosrz lab terminal. Type help — or try 2+10.",
    "Terminal do laboratório brunosrz. Digite help — ou tente 2+10.",
  ]);
  if (estado.terminal.transcricao === null) {
    estado.terminal.transcricao = [{ t: "out", v: boasVindas }];
    salvarEstado();
  }
  for (const entrada of estado.terminal.transcricao) {
    if (entrada.t === "cmd") {
      term.writeln(`${promptTexto()}${entrada.v}`);
    } else {
      term.writeln(
        boasVindasConhecidas.has(entrada.v) ? cor.cinza(entrada.v) : entrada.v,
      );
    }
  }
  prompt();
  term.scrollToBottom();

  // ---------- modo JS: inspetor no terminal ----------
  // Roda JavaScript de verdade no navegador, como o console do
  // inspetor: expressão devolve valor, console.log é capturado,
  // variável declarada sobrevive entre execuções e erro não quebra
  // o terminal. É a página do próprio visitante — mesmo poder (e
  // mesmo risco) do console que ele já tem no navegador.
  /**
   * @param {unknown} v
   * @param {number} [nivel]
   * @returns {string}
   */
  const formatarValor = (v, nivel = 0) => {
    if (typeof v === "string") return nivel ? JSON.stringify(v) : `'${v}'`;
    if (v === null) return "null";
    if (v === undefined) return "undefined";
    if (typeof v === "bigint") return `${v}n`;
    if (typeof v === "number" || typeof v === "boolean") return String(v);
    if (typeof v === "symbol") return v.toString();
    if (typeof v === "function")
      return `[Function${v.name ? `: ${v.name}` : ""}]`;
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    if (v instanceof Date) return v.toISOString();
    if (Array.isArray(v)) {
      if (nivel > 2) return "[...]";
      const itens = v
        .slice(0, 20)
        .map((item) => formatarValor(item, nivel + 1))
        .join(", ");
      return `[ ${itens}${v.length > 20 ? ", …" : ""} ]`;
    }
    if (typeof v === "object") {
      if (typeof (/** @type {{ then?: unknown }} */ (v).then) === "function")
        return "Promise { <pending> }";
      try {
        const json = JSON.stringify(v, null, nivel ? 0 : 2);
        if (json) return json.length > 800 ? `${json.slice(0, 800)}…` : json;
      } catch {
        /* objeto circular: cai na representação genérica */
      }
      return Object.prototype.toString.call(v);
    }
    return String(v);
  };
  /** @param {unknown[]} args */
  const formatarLog = (args) =>
    args.map((a) => (typeof a === "string" ? a : formatarValor(a))).join(" ");
  /** @param {string} codigo */
  function rodarJs(codigo) {
    /** @type {string[]} */
    const linhas = [];
    const consoleFalso = {
      /** @param {unknown[]} a */
      log: (...a) => {
        linhas.push(formatarLog(a));
      },
      /** @param {unknown[]} a */
      info: (...a) => {
        linhas.push(formatarLog(a));
      },
      /** @param {unknown[]} a */
      debug: (...a) => {
        linhas.push(cor.cinza(formatarLog(a)));
      },
      /** @param {unknown[]} a */
      warn: (...a) => {
        linhas.push(cor.ambar(formatarLog(a)));
      },
      /** @param {unknown[]} a */
      error: (...a) => {
        linhas.push(cor.vermelho(formatarLog(a)));
      },
      /** @param {unknown} v */
      dir: (v) => {
        linhas.push(formatarValor(v));
      },
      /** @param {unknown} v */
      table: (v) => {
        linhas.push(formatarValor(v));
      },
    };
    // let/const/var/function/class no nível de cima viram
    // atribuição: no inspetor a variável continua existindo na
    // próxima linha, e aqui também.
    const transformado = codigo
      .replace(
        /(^|[;\n])(\s*)(?:let|const|var)\s+([A-Za-z_$][\w$]*)\s*=/g,
        "$1$2$3 =",
      )
      .replace(
        /(^|[;\n])(\s*)(?:let|const|var)\s+([A-Za-z_$][\w$]*)\s*(?=[;\n]|$)/g,
        "$1$2$3 = undefined",
      )
      .replace(
        /(^|[;\n])(\s*)function\s+([A-Za-z_$][\w$]*)\s*\(/g,
        "$1$2$3 = function $3(",
      )
      .replace(
        /(^|[;\n])(\s*)class\s+([A-Za-z_$][\w$]*)/g,
        "$1$2$3 = class $3",
      );
    try {
      // Função nova (modo sloppy) + eval direto: atribuição sem
      // declaração cai no escopo global e persiste, igual inspetor.
      // `projetos` entra como variável pronta pra brincar.
      const avaliar = new Function(
        "console",
        "projetos",
        "return eval(arguments[2]);",
      );
      const resultado = avaliar(consoleFalso, projetos, transformado);
      if (resultado && typeof resultado.then === "function") {
        resultado.then(
          /** @param {unknown} v */ (v) =>
            imprimirAssincrono(cor.cinza("← ") + formatarValor(v)),
          /** @param {unknown} e */ (e) =>
            imprimirAssincrono(cor.vermelho(`← ${formatarValor(e)}`)),
        );
      }
      linhas.push(cor.cinza("← ") + formatarValor(resultado));
    } catch (erro) {
      linhas.push(cor.vermelho(formatarValor(erro)));
    }
    return linhas.join("\n");
  }
  const textoAjudaJs = () =>
    en()
      ? [
          `${cor.azul("js <code>")}   run once: js 2+2 · js [1,2,3].map(x => x * x)`,
          `${cor.azul("js")}          enter JS mode (js> prompt), .exit leaves`,
          "Variables persist between runs: js let x = 21, then js x * 2",
          "console.log works and is captured. `projetos` comes ready:",
          "  js projetos.map(p => p.nome)",
          "Errors don't break the terminal — they print and life goes on.",
        ].join("\n")
      : [
          `${cor.azul("js <código>")} roda uma vez: js 2+2 · js [1,2,3].map(x => x * x)`,
          `${cor.azul("js")}          entra no modo JS (prompt js>), .exit sai`,
          "Variáveis persistem entre execuções: js let x = 21, depois js x * 2",
          "console.log funciona e é capturado. `projetos` já vem pronto:",
          "  js projetos.map(p => p.nome)",
          "Erro não quebra o terminal — imprime e segue o jogo.",
        ].join("\n");

  // Variáveis da programação básica (interpretador mais abaixo,
  // depois da matemática): restauradas do estado e sincronizadas
  // com o escopo da matemática — a = 5 vale pros dois lados.
  /** @type {{ [nome: string]: ValorPrograma }} */
  const variaveisProg = { ...estado.terminal.programa.variaveis };
  const constantesProg = new Set(estado.terminal.programa.constantes);

  // ---------- matemática direta ----------
  // Expressão digitada sem prefixo calcula: 2+10, sqrt(16),
  // log(100), 5!, regra de três e equação de segundo grau.
  // math.js do pacote quando carrega; sem ele (ou se recusar
  // a sintaxe daqui), parser próprio dá conta do mesmo conjunto.
  // Convenções de escola: log é base 10 (ln é o natural) e
  // sin/cos/tan trabalham em graus — sin(30) = 0,5.
  /** @type {{ [nome: string]: ValorMatematico }} */
  const escopoMatematica = {};
  for (const [nome, valor] of Object.entries(variaveisProg)) {
    if (typeof valor === "number") escopoMatematica[nome] = valor;
  }
  /** @type {ValorMatematico | null} */
  let ultimoResultado = null;
  /** @param {number} x */
  const paraRadianos = (x) => (x * Math.PI) / 180;
  /** @param {number} x */
  const paraGraus = (x) => (x * 180) / Math.PI;
  /** @param {number} n */
  const fatorial = (n) => {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
      throw new Error(
        en()
          ? "factorial needs an integer between 0 and 170"
          : "fatorial precisa de inteiro entre 0 e 170",
      );
    }
    let resultado = 1;
    for (let i = 2; i <= n; i += 1) resultado *= i;
    return resultado;
  };
  /** @type {{ [nome: string]: FuncaoMatematicaPropria }} */
  const funcoesMatematica = {
    sqrt: Math.sqrt,
    raiz: Math.sqrt,
    cbrt: Math.cbrt,
    log: (x, base = 10) => Math.log(x) / Math.log(base),
    ln: Math.log,
    log2: Math.log2,
    log10: Math.log10,
    sin: (x) => Math.sin(paraRadianos(x)),
    sen: (x) => Math.sin(paraRadianos(x)),
    cos: (x) => Math.cos(paraRadianos(x)),
    tan: (x) => Math.tan(paraRadianos(x)),
    tg: (x) => Math.tan(paraRadianos(x)),
    asin: (x) => paraGraus(Math.asin(x)),
    acos: (x) => paraGraus(Math.acos(x)),
    atan: (x) => paraGraus(Math.atan(x)),
    exp: Math.exp,
    abs: Math.abs,
    floor: Math.floor,
    ceil: Math.ceil,
    round: Math.round,
    min: Math.min,
    max: Math.max,
    fatorial,
    fat: fatorial,
  };
  /** @type {{ [nome: string]: number }} */
  const constantesMatematica = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 };
  /** @param {number} n */
  const formatarNumero = (n) => {
    if (Number.isNaN(n)) {
      throw new Error(
        en() ? "undefined result (domain)" : "resultado indefinido (domínio)",
      );
    }
    if (!Number.isFinite(n)) return n > 0 ? "∞" : "-∞";
    let v = Number(n.toPrecision(12));
    if (Object.is(v, -0)) v = 0;
    let texto =
      Math.abs(v) >= 1e15 || (v !== 0 && Math.abs(v) < 1e-9)
        ? v.toExponential(6).replace(/\.?0+e/, "e")
        : String(v);
    if (!en()) texto = texto.replace(".", ",");
    return texto;
  };
  /** @param {ValorMatematico} v */
  const formatarResultado = (v) => {
    if (typeof v === "number") return formatarNumero(v);
    if (v && typeof v === "object" && "re" in v && "im" in v) {
      if (!v.im) return formatarNumero(v.re);
      const sinal = v.im < 0 ? "-" : "+";
      const imaginario =
        Math.abs(v.im) === 1 ? "i" : `${formatarNumero(Math.abs(v.im))}i`;
      return v.re
        ? `${formatarNumero(v.re)} ${sinal} ${imaginario}`
        : `${v.im < 0 ? "-" : ""}${imaginario}`;
    }
    return String(v);
  };
  /** @param {unknown} erro */
  const erroMatematica = (erro) =>
    cor.vermelho(
      en()
        ? `math: ${mensagemDeErro(erro)} — try help math`
        : `matemática: ${mensagemDeErro(erro)} — tenta help matematica`,
    );
  // x entre dois operandos é multiplicação: 2x10, 2 x 10,
  // 3x(1+2), (1+2)x3. Em equação x é a incógnita (2x+4=10,
  // 2x(x+1)=0), por isso tentarEquacao desliga o alias.
  /** @param {string} texto @param {boolean} [aliasX] */
  const normalizarExpressao = (texto, aliasX = true) => {
    const base = texto
      .trim()
      .toLowerCase()
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/[−–]/g, "-")
      .replace(/π/g, "pi")
      .replace(/²/g, "^2")
      .replace(/³/g, "^3")
      .replace(/\*\*/g, "^")
      .replace(/√\s*\(/g, "sqrt(")
      .replace(/√\s*(\d+(?:[.,]\d+)?)/g, "sqrt($1)")
      .replace(/(\d)\s+(?=\()/g, "$1*");
    return aliasX ? base.replace(/([\d)%!])\s*x\s*(?=[\d(.])/g, "$1*") : base;
  };
  // Parser próprio (reserva sem math.js): + - * / % ^, parênteses,
  // multiplicação implícita (2pi, 2(3+4)), fatorial, porcentagem
  // no fim (50% = 0,5) e as funções acima. Vírgula separa
  // argumento (log(8,2)); se isso não fechar, tenta vírgula
  // decimal (2,5+1).
  /**
   * @param {string} original
   * @param {boolean} [virgulaDecimal]
   * @returns {number}
   */
  function avaliarExpressaoPropria(original, virgulaDecimal = false) {
    const expr = virgulaDecimal
      ? original.replace(/(\d),(\d)/g, "$1.$2")
      : original;
    let pos = 0;
    const pular = () => {
      while (expr[pos] === " ") pos += 1;
    };
    const olhar = () => {
      pular();
      return expr[pos];
    };
    const falhar = () => {
      throw new Error(
        en()
          ? `could not parse "${original}"`
          : `não consegui ler "${original}"`,
      );
    };
    /** @returns {number} */
    function primario() {
      const atual = olhar();
      if (atual === undefined) falhar();
      if (atual === "(") {
        pos += 1;
        const v = expressao();
        if (olhar() !== ")") falhar();
        pos += 1;
        return v;
      }
      const numero = /(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?/y;
      numero.lastIndex = pos;
      const casaNumero = numero.exec(expr);
      if (casaNumero) {
        pos = numero.lastIndex;
        return Number(casaNumero[0]);
      }
      const nome = /[a-z_][a-z0-9_]*/y;
      nome.lastIndex = pos;
      const casaNome = nome.exec(expr);
      if (casaNome) {
        pos = nome.lastIndex;
        const id = casaNome[0];
        if (olhar() === "(") {
          pos += 1;
          /** @type {number[]} */
          const args = [];
          if (olhar() !== ")") {
            args.push(expressao());
            while (olhar() === "," || olhar() === ";") {
              pos += 1;
              args.push(expressao());
            }
          }
          if (olhar() !== ")") falhar();
          pos += 1;
          const funcao = funcoesMatematica[id];
          if (!funcao) {
            throw new Error(
              en() ? `unknown function: ${id}` : `função desconhecida: ${id}`,
            );
          }
          return funcao(...args);
        }
        if (id in constantesMatematica) return constantesMatematica[id];
        if (id === "ans" || id === "resultado") {
          if (ultimoResultado === null) {
            throw new Error(
              en()
                ? "no previous result yet"
                : "ainda não há resultado anterior",
            );
          }
          return /** @type {number} */ (ultimoResultado);
        }
        if (typeof escopoMatematica[id] === "number") {
          return escopoMatematica[id];
        }
        if (funcoesMatematica[id]) return funcoesMatematica[id](primario());
        throw new Error(
          en() ? `unknown name: ${id}` : `nome desconhecido: ${id}`,
        );
      }
      return falhar();
    }
    /** @returns {number} */
    function potencia() {
      let base = primario();
      for (;;) {
        const atual = olhar();
        if (atual === "!") {
          pos += 1;
          base = fatorial(base);
        } else if (atual === "%") {
          // % com operando depois é resto; no fim, porcentagem.
          const depois = expr.slice(pos + 1).trimStart()[0];
          if (depois !== undefined && /[\d(.a-z_]/.test(depois)) break;
          pos += 1;
          base /= 100;
        } else break;
      }
      if (olhar() === "^") {
        pos += 1;
        return base ** unario();
      }
      return base;
    }
    /** @returns {number} */
    function unario() {
      const atual = olhar();
      if (atual === "-") {
        pos += 1;
        return -unario();
      }
      if (atual === "+") {
        pos += 1;
        return unario();
      }
      return potencia();
    }
    /** @returns {number} */
    function termo() {
      let v = unario();
      for (;;) {
        const atual = olhar();
        if (atual === "*" || atual === "/" || atual === "%") {
          pos += 1;
          const outro = unario();
          v = atual === "*" ? v * outro : atual === "/" ? v / outro : v % outro;
        } else if (
          atual !== undefined &&
          (atual === "(" || /[\d.a-z_]/.test(atual))
        ) {
          v *= unario(); // multiplicação implícita: 2pi, 3(1+2)
        } else break;
      }
      return v;
    }
    /** @returns {number} */
    function expressao() {
      let v = termo();
      for (;;) {
        const atual = olhar();
        if (atual === "+" || atual === "-") {
          pos += 1;
          const outro = termo();
          v = atual === "+" ? v + outro : v - outro;
        } else break;
      }
      return v;
    }
    const valor = expressao();
    if (olhar() !== undefined) falhar();
    return valor;
  }
  /** @param {string} original @returns {ValorMatematico} */
  function calcularExpressao(original) {
    const expr = normalizarExpressao(original);
    const mathJs = janela.math;
    if (mathJs?.evaluate) {
      try {
        const escopo = {
          ...funcoesMatematica,
          ...escopoMatematica,
          // sqrt do math.js devolve complexo (sqrt(-1) = i);
          // o Math.sqrt da reserva devolveria NaN.
          sqrt: mathJs.sqrt,
          raiz: mathJs.sqrt,
          ...(ultimoResultado === null
            ? {}
            : { ans: ultimoResultado, resultado: ultimoResultado }),
        };
        const valor = mathJs.evaluate(expr.replace(/;/g, ","), escopo);
        if (
          typeof valor !== "number" &&
          !(valor && typeof valor === "object" && "re" in valor)
        ) {
          throw new Error("tipo não numérico");
        }
        for (const [chave, v] of Object.entries(escopo)) {
          if (typeof v === "number" && !(chave in funcoesMatematica)) {
            escopoMatematica[chave] = v;
          }
        }
        return valor;
      } catch {
        /* sintaxe daqui que o math.js não aceita: parser próprio */
      }
    }
    try {
      return avaliarExpressaoPropria(expr);
    } catch (primeiro) {
      try {
        return avaliarExpressaoPropria(expr, true);
      } catch {
        throw primeiro;
      }
    }
  }
  /** @param {string} texto */
  const numeroSolto = (texto) => Number(texto.replace(",", "."));
  /** @param {string} texto @returns {string | null} */
  function tentarRegra(texto) {
    const limpo = texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
    const num = "(-?[\\d]+(?:[.,][\\d]+)?)";
    const padroes = [
      new RegExp(
        `^(?:regra(?: de tres)?|rule of three)\\s+${num}\\s+${num}\\s+${num}$`,
      ),
      new RegExp(
        `^${num}\\s+esta para\\s+${num}\\s+assim como\\s+${num}\\s+esta para\\s+x$`,
      ),
      new RegExp(`^${num}\\s+is to\\s+${num}\\s+as\\s+${num}\\s+is to\\s+x$`),
    ];
    for (const padrao of padroes) {
      const casa = limpo.match(padrao);
      if (casa) {
        const [a, b, c] = casa.slice(1).map(numeroSolto);
        if (a === 0) {
          throw new Error(
            en()
              ? "rule of three with zero base"
              : "regra de três com base zero",
          );
        }
        const x = (b * c) / a;
        ultimoResultado = x;
        return [
          cor.cinza(
            `x = ${formatarNumero(b)} × ${formatarNumero(c)} ÷ ${formatarNumero(a)}`,
          ),
          `${cor.cinza("← ")}${formatarNumero(x)}`,
        ].join("\n");
      }
    }
    // Proporção escrita como fração: 3/9 = 5/x (x em qualquer canto).
    const proporcao = limpo.match(
      new RegExp(
        `^(${num}|x)\\s*/\\s*(${num}|x)\\s*=\\s*(${num}|x)\\s*/\\s*(${num}|x)$`,
      ),
    );
    if (proporcao) {
      const lados = [proporcao[1], proporcao[3], proporcao[5], proporcao[7]];
      if (lados.filter((l) => l === "x").length === 1) {
        const [a, b, c, d] = lados.map((l) =>
          l === "x" ? null : numeroSolto(l),
        );
        // Exatamente um lado é x; os outros três são números.
        const x =
          a === null && b !== null && c !== null && d !== null
            ? (b * c) / d
            : b === null && a !== null && c !== null && d !== null
              ? (a * d) / c
              : c === null && a !== null && b !== null && d !== null
                ? (a * d) / b
                : a !== null && b !== null && c !== null
                  ? (b * c) / a
                  : Number.NaN;
        ultimoResultado = x;
        return `${cor.cinza("← ")}${formatarNumero(x)}`;
      }
    }
    if (/^(regra|rule)\b/.test(limpo)) {
      throw new Error(
        en()
          ? "usage: rule 3 9 5 (3 is to 9 as 5 is to x)"
          : "uso: regra 3 9 5 (3 está pra 9, 5 está pra x)",
      );
    }
    return null;
  }
  /** @param {string} texto @returns {string | null} */
  function tentarEquacao(texto) {
    const semPrefixo = texto.replace(
      /^(?:equa[cç][aã]o(?: de segundo grau)?|equation)\s+/i,
      "",
    );
    if (!semPrefixo.includes("=") || !semPrefixo.toLowerCase().includes("x")) {
      return null;
    }
    const partes = semPrefixo.split("=");
    if (partes.length !== 2) return null;
    // "a = x+1" é atribuição, não equação pra resolver.
    if (
      /^[a-z_][a-z0-9_]*$/i.test(partes[0].trim()) &&
      partes[0].trim().toLowerCase() !== "x"
    ) {
      return null;
    }
    const expr = normalizarExpressao(semPrefixo, false);
    if (!/^[0-9x+\-*/^().\s,=]+$/.test(expr)) return null;
    if (/\/\s*\(?\s*-?\s*x/.test(expr) || /\/\s*\([^)]*x/.test(expr)) {
      return null; // x no denominador: proporção já tratou o caso simples
    }
    const [esquerda, direita] = expr.split("=");
    /** @param {number} valor */
    const f = (valor) => {
      /** @param {string} lado */
      const substituir = (lado) =>
        lado
          .replace(/(\d)\s*x/g, "$1*x")
          .replace(/x\s*\(/g, "x*(")
          .replace(/\)\s*x/g, ")*x")
          .replace(/x/g, `(${valor})`);
      return (
        avaliarExpressaoPropria(substituir(esquerda), true) -
        avaliarExpressaoPropria(substituir(direita), true)
      );
    };
    // Coeficientes por avaliação: f(0), f(1) e f(-1) fecham
    // a, b e c de qualquer polinômio até o segundo grau,
    // inclusive fatorado — (x+1)(x-2)=0 funciona.
    const f0 = f(0);
    const f1 = f(1);
    const fMenos1 = f(-1);
    let a = (f1 + fMenos1 - 2 * f0) / 2;
    let b = (f1 - fMenos1) / 2;
    let c = f0;
    const tolerancia = 1e-9 * Math.max(1, Math.abs(f(2)));
    if (Math.abs(f(2) - (4 * a + 2 * b + c)) > tolerancia) {
      throw new Error(
        en()
          ? "only first and second degree equations here"
          : "aqui só equação de primeiro e segundo grau",
      );
    }
    /** @param {number} v */
    const limpar = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
    a = limpar(a);
    b = limpar(b);
    c = limpar(c);
    if (a === 0) {
      if (b === 0) {
        return cor.cinza(
          c === 0
            ? en()
              ? "identity: every x works"
              : "identidade: qualquer x serve"
            : en()
              ? "no solution"
              : "sem solução",
        );
      }
      const x = -c / b;
      ultimoResultado = x;
      return `${cor.cinza("x = ")}${formatarNumero(x)}`;
    }
    const delta = b * b - 4 * a * c;
    const cabecalho = cor.cinza(
      `a = ${formatarNumero(a)} · b = ${formatarNumero(b)} · c = ${formatarNumero(c)} · Δ = ${formatarNumero(delta)}`,
    );
    if (delta < 0) {
      const real = -b / (2 * a);
      const imaginario = Math.sqrt(-delta) / Math.abs(2 * a);
      const parteImaginaria =
        imaginario === 1 ? "i" : `${formatarNumero(imaginario)}i`;
      return [
        cabecalho,
        `x1 = ${formatarNumero(real)} + ${parteImaginaria}`,
        `x2 = ${formatarNumero(real)} - ${parteImaginaria}`,
      ].join("\n");
    }
    const raizDelta = Math.sqrt(delta);
    const x1 = (-b + raizDelta) / (2 * a);
    const x2 = (-b - raizDelta) / (2 * a);
    ultimoResultado = x1;
    return delta === 0
      ? [cabecalho, `x = ${formatarNumero(x1)}`].join("\n")
      : [
          cabecalho,
          `x1 = ${formatarNumero(x1)}`,
          `x2 = ${formatarNumero(x2)}`,
        ].join("\n");
  }
  /** @param {string} texto */
  function calcularMatematica(texto) {
    const regra = tentarRegra(texto);
    if (regra !== null) return regra;
    const equacao = tentarEquacao(texto);
    if (equacao !== null) return equacao;
    const limpo = texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
    const porcentagem = limpo.match(/^(.+?)%\s+(?:de|of)\s+(.+)$/);
    if (porcentagem) {
      const valor =
        (Number(calcularExpressao(porcentagem[1])) / 100) *
        Number(calcularExpressao(porcentagem[2]));
      ultimoResultado = valor;
      return `${cor.cinza("← ")}${formatarResultado(valor)}`;
    }
    const frase = limpo.match(
      /^(raiz quadrada de|raiz cubica de|square root of|cube root of|logaritmo de|logarithm of|fatorial de|factorial of)\s+(.+)$/,
    );
    if (frase) {
      const funcao =
        frase[1].startsWith("raiz quadrada") || frase[1].startsWith("square")
          ? "sqrt"
          : frase[1].startsWith("raiz cubica") || frase[1].startsWith("cube")
            ? "cbrt"
            : frase[1].startsWith("fatorial") ||
                frase[1].startsWith("factorial")
              ? "fatorial"
              : "log";
      const valor = calcularExpressao(`${funcao}(${frase[2]})`);
      ultimoResultado = valor;
      return `${cor.cinza("← ")}${formatarResultado(valor)}`;
    }
    const atribuicao = normalizarExpressao(texto).match(
      /^([a-z_][a-z0-9_]*)\s*=\s*(.+)$/,
    );
    if (
      atribuicao &&
      !(atribuicao[1] in funcoesMatematica) &&
      !(atribuicao[1] in constantesMatematica) &&
      atribuicao[1] !== "ans" &&
      atribuicao[1] !== "resultado"
    ) {
      const valor = calcularExpressao(atribuicao[2]);
      escopoMatematica[atribuicao[1]] = valor;
      variaveisProg[atribuicao[1]] = valor;
      salvarPrograma();
      ultimoResultado = valor;
      return `${atribuicao[1]} = ${formatarResultado(valor)}`;
    }
    const valor = calcularExpressao(texto);
    ultimoResultado = valor;
    return `${cor.cinza("← ")}${formatarResultado(valor)}`;
  }
  const nomesMatematica = new Set([
    ...Object.keys(funcoesMatematica),
    ...Object.keys(constantesMatematica),
    "ans",
    "resultado",
    "x",
    "de",
    "of",
    "esta",
    "para",
    "assim",
    "como",
    "is",
    "to",
    "as",
  ]);
  /** @param {string} texto */
  function ehMatematica(texto) {
    const limpo = texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
    if (
      /^(regra|rule of three|equacao|equation|raiz quadrada de|raiz cubica de|square root of|cube root of|logaritmo de|logarithm of|fatorial de|factorial of)\b/.test(
        limpo,
      )
    ) {
      return true;
    }
    if (/^[a-z_][a-z0-9_]*\s*=/.test(limpo) && !limpo.startsWith("x=")) {
      return true;
    }
    if (!/^[0-9(+\-.√π]/.test(limpo) && !/^[a-z_]/.test(limpo)) return false;
    if (
      !/[0-9]/.test(limpo) &&
      !/^(pi|tau|e|ans|resultado)$/.test(limpo) &&
      !/^[a-z_]+\s*\(/.test(limpo)
    ) {
      return false;
    }
    if (!/^[0-9a-z_+\-*/^%().,;!=\s√π×÷]+$/.test(limpo)) return false;
    // x operador sai antes de conferir os nomes, senão "2x10"
    // parece o nome "x10" e cai em comando não encontrado.
    // Na equação o x que sobra é a incógnita, que já está no
    // conjunto — "2x+4=10" continua equação.
    const semAlias = limpo.replace(/([\d)%!])\s*x(?=\s*[\d(.])/g, "$1*");
    // Só sequestra a linha se todo nome for de matemática —
    // "2 bananas" continua comando não encontrado.
    return (semAlias.match(/[a-z_][a-z0-9_]*/g) ?? []).every(
      /** @param {string} nome */ (nome) =>
        nomesMatematica.has(nome) || nome in escopoMatematica,
    );
  }
  const textoAjudaMatematica = () =>
    en()
      ? [
          "Math works straight in the shell, no prefix:",
          `  ${cor.azul("2+10 · 2x10 · 3x(1+2) · 2^10 · 10%3")}   arithmetic (x multiplies, ^ power)`,
          `  ${cor.azul("sqrt(16) · raiz(16) · √16 · cbrt(27)")}   roots`,
          `  ${cor.azul("log(100) · log(8,2) · ln(e) · log2(8)")}   log is base 10, ln natural`,
          `  ${cor.azul("sin(30) · cos(60) · tan(45)")}   trig in degrees`,
          `  ${cor.azul("pi · e · 5! · fatorial(5) · 15% de 200")}   constants, factorial, percent`,
          `  ${cor.azul("rule 3 9 5")}   rule of three: 3 is to 9 as 5 is to x`,
          `  ${cor.azul("3 is to 9 as 5 is to x · 3/9 = 5/x")}   same, spelled out`,
          `  ${cor.azul("2x^2+3x-5=0")}   quadratic equation, roots included`,
          `  ${cor.azul("a = 5 · a*2 · ans")}   variables and last result stick around`,
          cor.cinza(
            "Decimal comma works too: 2,5+1. bundled math.js, own parser as backup.",
          ),
        ].join("\n")
      : [
          "Matemática funciona direto no shell, sem prefixo:",
          `  ${cor.azul("2+10 · 2x10 · 3x(1+2) · 2^10 · 10%3")}   aritmética (x multiplica, ^ potência)`,
          `  ${cor.azul("sqrt(16) · raiz(16) · √16 · cbrt(27)")}   raízes`,
          `  ${cor.azul("log(100) · log(8,2) · ln(e) · log2(8)")}   log é base 10, ln é o natural`,
          `  ${cor.azul("sin(30) · cos(60) · tan(45)")}   trigonometria em graus`,
          `  ${cor.azul("pi · e · 5! · fatorial(5) · 15% de 200")}   constantes, fatorial, porcentagem`,
          `  ${cor.azul("regra 3 9 5")}   regra de três: 3 está pra 9, 5 está pra x`,
          `  ${cor.azul("3 está para 9 assim como 5 está para x")}   idem, por extenso`,
          `  ${cor.azul("3/9 = 5/x · 2x^2+3x-5=0")}   proporção e equação de segundo grau`,
          `  ${cor.azul("a = 5 · a*2 · ans")}   variável e último resultado ficam guardados`,
          cor.cinza(
            "Vírgula decimal funciona: 2,5+1. math.js do pacote, parser próprio de reserva.",
          ),
        ].join("\n");

  // ---------- programação básica no shell ----------
  // print, variável, if/for/while, função, len/upper/lower/type
  // e input simulado, sintaxe amigável Python/JS misturada — e em
  // português também: se/senão, para, enquanto, função, retorne.
  // Interpretador próprio pequeno, sem eval, com limite de passos
  // e de saída pra um while infinito não travar a página. Erro
  // imprime e segue o jogo; variável e função persistem no reload.
  /** @param {string} pt @param {string} textoEn */
  const erroProg = (pt, textoEn) => new Error(en() ? textoEn : pt);
  /** @param {string} s */
  const semAcento = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  /**
   * @param {ValorPrograma} v
   * @returns {v is FuncaoProg}
   */
  const ehFuncaoProg = (v) =>
    Boolean(
      v && typeof v === "object" && /** @type {FuncaoProg} */ (v).__progFuncao,
    );
  /** @param {ValorPrograma | undefined} v */
  const tipoProg = (v) => {
    if (v === null || v === undefined) return en() ? "null" : "nulo";
    if (Array.isArray(v)) return en() ? "list" : "lista";
    if (ehFuncaoProg(v) || typeof v === "function")
      return en() ? "function" : "função";
    /** @type {{ [tipo: string]: string }} */
    const mapa = en()
      ? {
          number: "number",
          string: "string",
          boolean: "boolean",
          object: "object",
        }
      : {
          number: "número",
          string: "texto",
          boolean: "booleano",
          object: "objeto",
        };
    return mapa[typeof v] ?? typeof v;
  };
  /**
   * @param {ValorPrograma | undefined} v
   * @param {boolean} [detalhado]
   * @returns {string}
   */
  const formatarProg = (v, detalhado = false) => {
    if (typeof v === "string") return detalhado ? JSON.stringify(v) : v;
    if (v === null || v === undefined) return en() ? "null" : "nulo";
    if (typeof v === "number") {
      try {
        return formatarNumero(v);
      } catch {
        return String(v);
      }
    }
    if (typeof v === "boolean") return String(v);
    if (Array.isArray(v)) {
      return `[${v.map((item) => formatarProg(item, true)).join(", ")}]`;
    }
    if (ehFuncaoProg(v)) return `<${en() ? "function" : "função"} ${v.nome}>`;
    if (typeof v === "object") {
      const itens = Object.entries(v).map(
        ([chave, valor]) => `${chave}: ${formatarProg(valor, true)}`,
      );
      return `{${itens.join(", ")}}`;
    }
    return String(v);
  };
  /** @param {ValorPrograma | undefined} v */
  const verdadeiroProg = (v) =>
    !(
      v === false ||
      v === null ||
      v === undefined ||
      v === 0 ||
      v === "" ||
      (Array.isArray(v) && v.length === 0)
    );

  /** @param {string} codigo @returns {TokenProg[]} */
  function tokenizarProg(codigo) {
    /** @type {TokenProg[]} */
    const tokens = [];
    let i = 0;
    /**
     * @param {TokenProg["tipo"]} tipo
     * @param {string | number} valor
     * @param {number} inicio
     * @param {number} fim
     * @param {{ [campo: string]: string | number }} [extra]
     */
    const empurrar = (tipo, valor, inicio, fim, extra = {}) =>
      tokens.push(
        /** @type {TokenProg} */ ({ tipo, valor, inicio, fim, ...extra }),
      );
    while (i < codigo.length) {
      const c = codigo[i];
      if (c === " " || c === "\t" || c === "\n" || c === "\r") {
        i += 1;
        continue;
      }
      // Comentário é # (Python) ou // no começo/ depois de ";".
      // Entre operandos, // é divisão inteira: 7 // 2 = 3.
      const ultimoToken = tokens[tokens.length - 1];
      if (
        c === "#" ||
        (c === "/" &&
          codigo[i + 1] === "/" &&
          (!ultimoToken ||
            (ultimoToken.tipo === "simbolo" &&
              [";", "{", "}"].includes(ultimoToken.valor))))
      ) {
        while (i < codigo.length && codigo[i] !== "\n") i += 1;
        continue;
      }
      const inicio = i;
      if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(codigo[i + 1] ?? ""))) {
        const casa = codigo
          .slice(i)
          .match(/^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/);
        const textoCasa = casa?.[0] ?? "";
        i += textoCasa.length;
        empurrar("numero", Number(textoCasa), inicio, i);
        // 2x10 multiplica aqui também, igual na matemática.
        if (
          (codigo[i] === "x" || codigo[i] === "X") &&
          /[0-9(]/.test(codigo[i + 1] ?? "")
        ) {
          empurrar("simbolo", "*", i, i + 1);
          i += 1;
        }
        continue;
      }
      const fstring =
        (c === "f" || c === "F") && ["'", '"'].includes(codigo[i + 1] ?? "");
      if (fstring || c === "'" || c === '"' || c === "`") {
        const aspas = fstring ? codigo[i + 1] : c;
        i += fstring ? 2 : 1;
        let texto = "";
        let fechou = false;
        while (i < codigo.length) {
          const atual = codigo[i];
          if (atual === "\\" && i + 1 < codigo.length) {
            const esc = codigo[i + 1];
            texto +=
              esc === "n"
                ? "\n"
                : esc === "t"
                  ? "\t"
                  : esc === "r"
                    ? "\r"
                    : esc;
            i += 2;
            continue;
          }
          if (atual === aspas) {
            fechou = true;
            i += 1;
            break;
          }
          texto += atual;
          i += 1;
        }
        if (!fechou) {
          throw erroProg(
            "texto sem fechar as aspas",
            "string missing its closing quote",
          );
        }
        empurrar(fstring ? "ftexto" : "texto", texto, inicio, i);
        continue;
      }
      if (/[\p{L}_$]/u.test(c)) {
        const casa = codigo.slice(i).match(/^[\p{L}_$][\p{L}\p{N}_$]*/u);
        const textoCasa = casa?.[0] ?? "";
        i += textoCasa.length;
        empurrar("nome", textoCasa, inicio, i);
        continue;
      }
      const duplo = codigo.slice(i, i + 2);
      if (
        [
          "**",
          "//",
          "==",
          "!=",
          "<=",
          ">=",
          "+=",
          "-=",
          "*=",
          "/=",
          "%=",
          "++",
          "--",
          "=>",
        ].includes(duplo)
      ) {
        empurrar("simbolo", duplo, inicio, i + 2);
        i += 2;
        continue;
      }
      if ("+-*/%^()[]{},:;.=<>!".includes(c)) {
        empurrar("simbolo", c, inicio, i + 1);
        i += 1;
        continue;
      }
      throw erroProg(
        `caractere inesperado: ${c}`,
        `unexpected character: ${c}`,
      );
    }
    empurrar("fim", "", codigo.length, codigo.length);
    return tokens;
  }

  /** @param {string} codigo @returns {DeclaracaoProg[]} */
  function analisarProg(codigo) {
    const tokens = tokenizarProg(codigo);
    let pos = 0;
    let dentroChaves = 0;
    let dentroColon = 0;
    const atual = () => tokens[pos];
    const olhar = (n = 1) => tokens[Math.min(pos + n, tokens.length - 1)];
    /** @param {string} s @param {TokenProg} [t] */
    const ehSimbolo = (s, t = atual()) => t.tipo === "simbolo" && t.valor === s;
    /** @param {string[]} palavras */
    const ehPalavra = (...palavras) => {
      const tokenAtual = atual();
      return (
        tokenAtual.tipo === "nome" &&
        palavras.includes(semAcento(tokenAtual.valor))
      );
    };
    const consumir = () => tokens[pos++];
    /** @param {TokenProg} t */
    const descrever = (t) =>
      t.tipo === "fim"
        ? en()
          ? "end of line"
          : "fim da linha"
        : `"${t.valor}"`;
    /** @param {string} s */
    const esperarSimbolo = (s) => {
      if (!ehSimbolo(s)) {
        throw erroProg(
          `esperava "${s}", achei ${descrever(atual())}`,
          `expected "${s}", found ${descrever(atual())}`,
        );
      }
      pos += 1;
    };
    const pularSeparadores = () => {
      while (ehSimbolo(";")) pos += 1;
    };

    /** @returns {DeclaracaoProg[]} */
    function bloco() {
      if (ehSimbolo("{")) {
        pos += 1;
        dentroChaves += 1;
        const stmts = lista();
        dentroChaves -= 1;
        esperarSimbolo("}");
        return stmts;
      }
      if (ehSimbolo(":")) {
        pos += 1;
        // Suite com ":" no nível de cima pega os ";" seguintes
        // (while x < 3: print(x); x += 1). Aninhada ou dentro de
        // chaves, pega uma declaração só — senão o print depois
        // de um if dentro do for cairia dentro do if.
        if (dentroChaves > 0 || dentroColon > 0) return [declaracao()];
        dentroColon += 1;
        /** @type {DeclaracaoProg[]} */
        /** @type {DeclaracaoProg[]} */
        const stmts = [];
        pularSeparadores();
        while (
          atual().tipo !== "fim" &&
          !ehSimbolo("}") &&
          !ehPalavra("else", "senao", "elif")
        ) {
          stmts.push(declaracao());
          pularSeparadores();
        }
        dentroColon -= 1;
        return stmts;
      }
      return [declaracao()];
    }
    /** @returns {DeclaracaoProg[]} */
    function lista() {
      const stmts = [];
      pularSeparadores();
      while (atual().tipo !== "fim" && !ehSimbolo("}")) {
        stmts.push(declaracao());
        pularSeparadores();
      }
      return stmts;
    }
    /** @returns {ParametroProg[]} */
    function parametros() {
      esperarSimbolo("(");
      /** @type {ParametroProg[]} */
      const params = [];
      if (!ehSimbolo(")")) {
        for (;;) {
          if (atual().tipo !== "nome") {
            throw erroProg(
              `parâmetro precisa de nome, achei ${descrever(atual())}`,
              `parameter needs a name, found ${descrever(atual())}`,
            );
          }
          const nome = /** @type {string} */ (consumir().valor);
          /** @type {ExpressaoProg | null} */
          let padrao = null;
          if (ehSimbolo("=")) {
            pos += 1;
            padrao = expressao();
          }
          params.push({ nome, padrao });
          if (!ehSimbolo(",")) break;
          pos += 1;
        }
      }
      esperarSimbolo(")");
      return params;
    }
    /** @returns {DeclaracaoProg} */
    function analisarSe() {
      consumir(); // if / se / elif
      const condicao = expressao();
      const entao = bloco();
      pularSeparadores();
      /** @type {DeclaracaoProg[] | null} */
      let senao = null;
      if (ehPalavra("elif")) {
        senao = [analisarSe()];
      } else if (ehPalavra("else", "senao")) {
        consumir();
        senao = ehPalavra("if", "se") ? [analisarSe()] : bloco();
      }
      return { tipo: "se", condicao, entao, senao };
    }
    /** @returns {DeclaracaoProg} */
    function analisarPara() {
      consumir(); // for / para
      // JS: for (let i = 0; i < 5; i++) { ... }
      if (ehSimbolo("(")) {
        let profundidade = 0;
        let temPontoVirgula = false;
        for (let j = pos; j < tokens.length; j += 1) {
          if (ehSimbolo("(", tokens[j])) profundidade += 1;
          else if (ehSimbolo(")", tokens[j])) {
            profundidade -= 1;
            if (profundidade === 0) break;
          } else if (ehSimbolo(";", tokens[j]) && profundidade === 1) {
            temPontoVirgula = true;
          }
        }
        if (temPontoVirgula) {
          pos += 1;
          const inicio = ehSimbolo(";") ? null : declaracao();
          esperarSimbolo(";");
          /** @type {ExpressaoProg} */
          const condicao = ehSimbolo(";")
            ? { tipo: "bool", valor: true }
            : expressao();
          esperarSimbolo(";");
          const passo = ehSimbolo(")") ? null : expressao();
          esperarSimbolo(")");
          return { tipo: "paraJs", inicio, condicao, passo, corpo: bloco() };
        }
      }
      if (atual().tipo !== "nome") {
        throw erroProg(
          "uso: for i in range(5): print(i)",
          "usage: for i in range(5): print(i)",
        );
      }
      const variavel = /** @type {string} */ (consumir().valor);
      if (ehPalavra("in", "em")) {
        consumir();
        const iteravel = expressao();
        return { tipo: "paraCada", variavel, iteravel, corpo: bloco() };
      }
      if (ehSimbolo("=") || ehPalavra("de")) {
        consumir();
        const de = expressao();
        if (!ehPalavra("to", "ate")) {
          throw erroProg(
            "uso: for i = 1 to 5: print(i)",
            "usage: for i = 1 to 5: print(i)",
          );
        }
        consumir();
        const ate = expressao();
        /** @type {ExpressaoProg | null} */
        let passo = null;
        if (ehPalavra("step", "passo")) {
          consumir();
          passo = expressao();
        }
        return {
          tipo: "paraContagem",
          variavel,
          de,
          ate,
          passo,
          corpo: bloco(),
        };
      }
      throw erroProg(
        "uso: for i in range(5): print(i) — ou for i = 1 to 5: print(i)",
        "usage: for i in range(5): print(i) — or for i = 1 to 5: print(i)",
      );
    }
    /** @returns {DeclaracaoProg} */
    function declaracao() {
      pularSeparadores();
      if (ehPalavra("let", "const", "var")) {
        const constante =
          semAcento(/** @type {string} */ (consumir().valor)) === "const";
        /** @type {{ nome: string, valor: ExpressaoProg }[]} */
        /** @type {{ nome: string, valor: ExpressaoProg }[]} */
        const itens = [];
        for (;;) {
          if (atual().tipo !== "nome") {
            throw erroProg(
              `variável precisa de nome, achei ${descrever(atual())}`,
              `variable needs a name, found ${descrever(atual())}`,
            );
          }
          const nome = /** @type {string} */ (consumir().valor);
          /** @type {ExpressaoProg} */
          let valor = { tipo: "nulo" };
          if (ehSimbolo("=")) {
            pos += 1;
            valor = expressao();
          }
          itens.push({ nome, valor });
          if (!ehSimbolo(",")) break;
          pos += 1;
        }
        return { tipo: "declaracao", constante, itens };
      }
      if (ehPalavra("if", "se")) return analisarSe();
      if (ehPalavra("for", "para")) return analisarPara();
      if (ehPalavra("while", "enquanto")) {
        consumir();
        const condicao = expressao();
        return { tipo: "enquanto", condicao, corpo: bloco() };
      }
      if (
        ehPalavra("function", "def", "funcao") &&
        olhar().tipo === "nome" &&
        ehSimbolo("(", olhar(2))
      ) {
        const inicio = atual().inicio;
        consumir();
        const nome = /** @type {string} */ (consumir().valor);
        const params = parametros();
        const corpo = bloco();
        return {
          tipo: "funcao",
          nome,
          params,
          corpo,
          fonte: codigo.slice(inicio, tokens[pos - 1].fim),
        };
      }
      if (ehPalavra("return", "retorne", "retorna")) {
        consumir();
        /** @type {ExpressaoProg} */
        const valor =
          atual().tipo === "fim" ||
          ehSimbolo(";") ||
          ehSimbolo("}") ||
          ehPalavra("else", "senao", "elif")
            ? { tipo: "nulo" }
            : expressao();
        return { tipo: "retorno", valor };
      }
      if (ehPalavra("break", "pare")) {
        consumir();
        return { tipo: "pare" };
      }
      if (ehPalavra("continue", "continuar")) {
        consumir();
        return { tipo: "continue" };
      }
      return { tipo: "expressao", expr: expressao() };
    }
    /** @returns {ExpressaoProg} */
    function expressao() {
      const esq = ou();
      if (
        atual().tipo === "simbolo" &&
        ["=", "+=", "-=", "*=", "/=", "%="].includes(
          /** @type {string} */ (atual().valor),
        ) &&
        ["nome", "indice", "propriedade"].includes(esq.tipo)
      ) {
        const op = /** @type {string} */ (consumir().valor);
        return { tipo: "atribuicao", alvo: esq, op, valor: expressao() };
      }
      return esq;
    }
    /** @returns {ExpressaoProg} */
    function ou() {
      let esq = e();
      while (ehPalavra("or", "ou") || ehSimbolo("||")) {
        consumir();
        esq = { tipo: "binario", op: "or", esq, dir: e() };
      }
      return esq;
    }
    /** @returns {ExpressaoProg} */
    function e() {
      let esq = comparacao();
      while (ehPalavra("and", "e") || ehSimbolo("&&")) {
        consumir();
        esq = { tipo: "binario", op: "and", esq, dir: comparacao() };
      }
      return esq;
    }
    /** @returns {ExpressaoProg} */
    function comparacao() {
      let esq = soma();
      for (;;) {
        if (
          atual().tipo === "simbolo" &&
          ["==", "!=", "<", "<=", ">", ">="].includes(
            /** @type {string} */ (atual().valor),
          )
        ) {
          const op = /** @type {string} */ (consumir().valor);
          esq = { tipo: "binario", op, esq, dir: soma() };
        } else if (ehPalavra("in", "em")) {
          consumir();
          esq = { tipo: "binario", op: "in", esq, dir: soma() };
        } else break;
      }
      return esq;
    }
    /** @returns {ExpressaoProg} */
    function soma() {
      let esq = termo();
      while (ehSimbolo("+") || ehSimbolo("-")) {
        const op = /** @type {string} */ (consumir().valor);
        esq = { tipo: "binario", op, esq, dir: termo() };
      }
      return esq;
    }
    /** @returns {ExpressaoProg} */
    function termo() {
      let esq = unario();
      for (;;) {
        if (
          atual().tipo === "simbolo" &&
          ["*", "/", "//", "%"].includes(/** @type {string} */ (atual().valor))
        ) {
          const op = /** @type {string} */ (consumir().valor);
          esq = { tipo: "binario", op, esq, dir: unario() };
        } else if (
          // Multiplicação implícita contida: 2(3+4), 2pi, (2)(3).
          (ehSimbolo("(") &&
            ["numero", "texto", "grupo", "lista"].includes(esq.tipo)) ||
          (esq.tipo === "numero" &&
            atual().tipo === "nome" &&
            (["pi", "e", "tau"].includes(
              semAcento(/** @type {string} */ (atual().valor)),
            ) ||
              atual().valor in variaveisProg))
        ) {
          esq = { tipo: "binario", op: "*", esq, dir: unario() };
        } else break;
      }
      return esq;
    }
    /** @returns {ExpressaoProg} */
    function unario() {
      if (ehSimbolo("-") || ehSimbolo("+")) {
        const op = /** @type {string} */ (consumir().valor);
        return { tipo: "unario", op, valor: unario() };
      }
      if (ehSimbolo("!") || ehPalavra("not", "nao")) {
        consumir();
        return { tipo: "unario", op: "not", valor: unario() };
      }
      if ((ehSimbolo("++") || ehSimbolo("--")) && olhar().tipo === "nome") {
        const op = /** @type {string} */ (consumir().valor);
        return {
          tipo: "incremento",
          nome: /** @type {string} */ (consumir().valor),
          delta: op === "++" ? 1 : -1,
        };
      }
      return potencia();
    }
    /** @returns {ExpressaoProg} */
    function potencia() {
      const base = posfixo();
      if (ehSimbolo("**") || ehSimbolo("^")) {
        consumir();
        return { tipo: "binario", op: "**", esq: base, dir: unario() };
      }
      return base;
    }
    /** @returns {ExpressaoProg} */
    function posfixo() {
      let no = primario();
      for (;;) {
        if (ehSimbolo("(")) {
          pos += 1;
          /** @type {ExpressaoProg[]} */
          const args = [];
          if (!ehSimbolo(")")) {
            args.push(expressao());
            while (ehSimbolo(",")) {
              pos += 1;
              if (ehSimbolo(")")) break;
              args.push(expressao());
            }
          }
          esperarSimbolo(")");
          no = { tipo: "chamada", funcao: no, args };
        } else if (ehSimbolo("[")) {
          pos += 1;
          /** @type {ExpressaoProg | null} */
          const de = ehSimbolo(":") ? null : expressao();
          if (ehSimbolo(":")) {
            pos += 1;
            const ate = ehSimbolo("]") ? null : expressao();
            esperarSimbolo("]");
            no = { tipo: "fatia", objeto: no, de, ate };
          } else {
            esperarSimbolo("]");
            no = { tipo: "indice", objeto: no, indice: de };
          }
        } else if (ehSimbolo(".")) {
          pos += 1;
          if (atual().tipo !== "nome") {
            throw erroProg(
              `esperava nome depois do ponto, achei ${descrever(atual())}`,
              `expected a name after the dot, found ${descrever(atual())}`,
            );
          }
          no = {
            tipo: "propriedade",
            objeto: no,
            nome: /** @type {string} */ (consumir().valor),
          };
        } else if ((ehSimbolo("++") || ehSimbolo("--")) && no.tipo === "nome") {
          const op = /** @type {string} */ (consumir().valor);
          no = {
            tipo: "incremento",
            nome: no.nome,
            delta: op === "++" ? 1 : -1,
          };
        } else break;
      }
      return no;
    }
    /** @returns {ExpressaoProg} */
    function primario() {
      const t = atual();
      if (t.tipo === "numero") {
        consumir();
        return { tipo: "numero", valor: t.valor };
      }
      if (t.tipo === "texto") {
        consumir();
        return { tipo: "texto", valor: t.valor };
      }
      if (t.tipo === "ftexto") {
        consumir();
        return { tipo: "ftexto", valor: t.valor };
      }
      if (ehSimbolo("(")) {
        // (x, y) => x + y é função; (expr) é grupo; (1, 2) é lista.
        let profundidade = 0;
        let fecha = -1;
        for (let j = pos; j < tokens.length; j += 1) {
          if (ehSimbolo("(", tokens[j])) profundidade += 1;
          else if (ehSimbolo(")", tokens[j])) {
            profundidade -= 1;
            if (profundidade === 0) {
              fecha = j;
              break;
            }
          }
        }
        if (
          fecha !== -1 &&
          ehSimbolo("=>", tokens[fecha + 1] ?? { tipo: "fim" })
        ) {
          const params = parametros();
          esperarSimbolo("=>");
          /** @type {DeclaracaoProg[]} */
          /** @type {DeclaracaoProg[]} */
          const corpo = ehSimbolo("{")
            ? bloco()
            : [{ tipo: "retorno", valor: expressao() }];
          return { tipo: "funcaoExpr", nome: null, params, corpo };
        }
        pos += 1;
        if (ehSimbolo(")")) {
          pos += 1;
          return { tipo: "lista", itens: [] };
        }
        const primeiro = expressao();
        if (ehSimbolo(",")) {
          const itens = [primeiro];
          while (ehSimbolo(",")) {
            pos += 1;
            if (ehSimbolo(")")) break;
            itens.push(expressao());
          }
          esperarSimbolo(")");
          return { tipo: "lista", itens };
        }
        esperarSimbolo(")");
        return { tipo: "grupo", valor: primeiro };
      }
      if (ehSimbolo("[")) {
        pos += 1;
        /** @type {ExpressaoProg[]} */
        const itens = [];
        if (!ehSimbolo("]")) {
          itens.push(expressao());
          while (ehSimbolo(",")) {
            pos += 1;
            if (ehSimbolo("]")) break;
            itens.push(expressao());
          }
        }
        esperarSimbolo("]");
        return { tipo: "lista", itens };
      }
      if (ehSimbolo("{")) {
        pos += 1;
        /** @type {{ chave: string, valor: ExpressaoProg }[]} */
        const itens = [];
        if (!ehSimbolo("}")) {
          for (;;) {
            const chave =
              atual().tipo === "nome" || atual().tipo === "texto"
                ? String(consumir().valor)
                : null;
            if (chave === null) {
              throw erroProg(
                `chave de objeto precisa de nome, achei ${descrever(atual())}`,
                `object key needs a name, found ${descrever(atual())}`,
              );
            }
            esperarSimbolo(":");
            itens.push({ chave, valor: expressao() });
            if (!ehSimbolo(",")) break;
            pos += 1;
            if (ehSimbolo("}")) break;
          }
        }
        esperarSimbolo("}");
        return { tipo: "objeto", itens };
      }
      if (t.tipo === "nome") {
        const palavra = semAcento(t.valor);
        if (["true", "verdadeiro"].includes(palavra)) {
          consumir();
          return { tipo: "bool", valor: true };
        }
        if (["false", "falso"].includes(palavra)) {
          consumir();
          return { tipo: "bool", valor: false };
        }
        if (["null", "nulo", "none", "undefined"].includes(palavra)) {
          consumir();
          return { tipo: "nulo" };
        }
        if (["function", "def", "funcao"].includes(palavra)) {
          consumir();
          const nome =
            atual().tipo === "nome"
              ? /** @type {string} */ (consumir().valor)
              : null;
          const params = parametros();
          const corpo = bloco();
          return { tipo: "funcaoExpr", nome, params, corpo };
        }
        if (ehSimbolo("=>", olhar())) {
          const nome = /** @type {string} */ (consumir().valor);
          consumir(); // =>
          /** @type {DeclaracaoProg[]} */
          /** @type {DeclaracaoProg[]} */
          const corpo = ehSimbolo("{")
            ? bloco()
            : [{ tipo: "retorno", valor: expressao() }];
          return {
            tipo: "funcaoExpr",
            nome: null,
            params: [{ nome, padrao: null }],
            corpo,
          };
        }
        consumir();
        return { tipo: "nome", nome: t.valor };
      }
      throw erroProg(
        `não consegui ler ${descrever(t)} — tenta help programacao`,
        `could not read ${descrever(t)} — try help programming`,
      );
    }
    const stmts = lista();
    if (atual().tipo !== "fim") {
      throw erroProg(
        `sobrou ${descrever(atual())} no fim da linha`,
        `leftover ${descrever(atual())} at the end of the line`,
      );
    }
    return stmts;
  }

  /** @type {AmbienteProg} */
  const ambienteGlobalProg = {
    vars: variaveisProg,
    constantes: constantesProg,
    pai: null,
  };
  function salvarPrograma() {
    /**
     * @param {ValorPrograma} v
     * @param {number} [nivel]
     * @returns {ValorPersistido}
     */
    const persistivel = (v, nivel = 0) => {
      if (v === null || typeof v === "boolean" || typeof v === "string")
        return v;
      if (typeof v === "number") return Number.isFinite(v) ? v : null;
      if (Array.isArray(v) && nivel < 5) {
        return v.slice(0, 200).map((item) => persistivel(item, nivel + 1));
      }
      if (v && typeof v === "object" && !ehFuncaoProg(v) && nivel < 5) {
        return Object.fromEntries(
          Object.entries(v)
            .slice(0, 50)
            .map(([chave, valor]) => [chave, persistivel(valor, nivel + 1)]),
        );
      }
      return null;
    };
    /** @type {{ [nome: string]: ValorPersistido }} */
    const variaveis = {};
    /** @type {{ [nome: string]: string }} */
    const funcoes = {};
    for (const [nome, valor] of Object.entries(variaveisProg).slice(0, 50)) {
      if (ehFuncaoProg(valor)) {
        if (valor.fonte) funcoes[nome] = valor.fonte.slice(0, 2000);
      } else {
        variaveis[nome] = persistivel(valor);
      }
    }
    const programa = {
      variaveis,
      constantes: [...constantesProg].slice(0, 50),
      funcoes,
    };
    if (JSON.stringify(programa).length > 20000) return;
    estado.terminal.programa = programa;
    salvarEstado();
  }
  /**
   * @param {AmbienteProg} env
   * @param {string} nome
   * @returns {AmbienteProg | null}
   */
  const buscarAmbiente = (env, nome) => {
    /** @type {AmbienteProg | null} */
    let e = env;
    for (; e; e = e.pai) {
      if (nome in e.vars) return e;
    }
    return null;
  };
  /** @param {AmbienteProg} env @param {string} nome @param {ValorPrograma} valor @returns {ValorPrograma} */
  function atribuirProg(env, nome, valor) {
    const dono = buscarAmbiente(env, nome) ?? env;
    if (dono.constantes.has(nome)) {
      throw erroProg(
        `${nome} é const — não dá pra trocar o valor`,
        `${nome} is const — its value cannot change`,
      );
    }
    dono.vars[nome] = valor;
    if (dono === ambienteGlobalProg && typeof valor === "number") {
      escopoMatematica[nome] = valor;
    }
    return valor;
  }
  /** @param {AmbienteProg} env @param {string} nome @returns {ValorPrograma} */
  function lerNomeProg(env, nome) {
    const dono = buscarAmbiente(env, nome);
    if (dono) return dono.vars[nome];
    if (nome === "pi") return Math.PI;
    if (nome === "tau") return Math.PI * 2;
    if (nome === "e") return Math.E;
    if (nome === "ans" || nome === "resultado") {
      if (ultimoResultado === null) {
        throw erroProg(
          "ainda não há resultado anterior",
          "no previous result yet",
        );
      }
      return ultimoResultado;
    }
    if (nome in funcoesEmbutidasProg) return { __embutida: nome };
    throw erroProg(
      `variável desconhecida: ${nome} — cria com ${nome} = valor`,
      `unknown variable: ${nome} — create it with ${nome} = value`,
    );
  }
  /** @param {ValorPrograma} v @param {string} contexto @returns {number} */
  const numeroProg = (v, contexto) => {
    if (typeof v === "number") return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    throw erroProg(
      `${contexto} precisa de número, veio ${tipoProg(v)}`,
      `${contexto} needs a number, got ${tipoProg(v)}`,
    );
  };
  /** @param {string} op @param {ValorPrograma} esq @param {ValorPrograma} dir @returns {ValorPrograma} */
  function aplicarOperador(op, esq, dir) {
    if (op === "==" || op === "!=") {
      const igual = JSON.stringify(esq ?? null) === JSON.stringify(dir ?? null);
      return op === "==" ? igual : !igual;
    }
    if (op === "in") {
      if (Array.isArray(dir)) {
        return dir.some(
          (item) =>
            JSON.stringify(item ?? null) === JSON.stringify(esq ?? null),
        );
      }
      if (typeof dir === "string" && typeof esq === "string") {
        return dir.includes(esq);
      }
      throw erroProg(
        "in precisa de lista ou texto do lado direito",
        "in needs a list or string on the right side",
      );
    }
    if (["<", "<=", ">", ">="].includes(op)) {
      if (
        !(typeof esq === "number" && typeof dir === "number") &&
        !(typeof esq === "string" && typeof dir === "string")
      ) {
        throw erroProg(
          `não dá pra comparar ${tipoProg(esq)} com ${tipoProg(dir)}`,
          `cannot compare ${tipoProg(esq)} with ${tipoProg(dir)}`,
        );
      }
      return op === "<"
        ? /** @type {number} */ (esq) < /** @type {number} */ (dir)
        : op === "<="
          ? /** @type {number} */ (esq) <= /** @type {number} */ (dir)
          : op === ">"
            ? /** @type {number} */ (esq) > /** @type {number} */ (dir)
            : /** @type {number} */ (esq) >= /** @type {number} */ (dir);
    }
    if (op === "+") {
      if (typeof esq === "string" || typeof dir === "string") {
        return formatarProg(esq) + formatarProg(dir);
      }
      if (Array.isArray(esq) && Array.isArray(dir)) return [...esq, ...dir];
      return numeroProg(esq, "+") + numeroProg(dir, "+");
    }
    if (op === "*") {
      if (typeof esq === "string" && typeof dir === "number") {
        if (!Number.isInteger(dir) || dir < 0 || esq.length * dir > 10000) {
          throw erroProg(
            "repetição de texto grande demais",
            "string repeat too large",
          );
        }
        return esq.repeat(dir);
      }
      if (typeof dir === "string" && typeof esq === "number") {
        return aplicarOperador("*", dir, esq);
      }
      if (Array.isArray(esq) && typeof dir === "number") {
        if (!Number.isInteger(dir) || dir < 0 || esq.length * dir > 1000) {
          throw erroProg(
            "repetição de lista grande demais",
            "list repeat too large",
          );
        }
        return Array.from({ length: dir }, () => [...esq]).flat();
      }
      return numeroProg(esq, "*") * numeroProg(dir, "*");
    }
    const a = numeroProg(esq, op);
    const b = numeroProg(dir, op);
    if ((op === "/" || op === "//" || op === "%") && b === 0) {
      throw erroProg("divisão por zero", "division by zero");
    }
    if (op === "-") return a - b;
    if (op === "/") return a / b;
    if (op === "//") return Math.floor(a / b);
    if (op === "%") return a % b;
    if (op === "**") return a ** b;
    throw erroProg(`operador desconhecido: ${op}`, `unknown operator: ${op}`);
  }
  /** @param {FuncaoProg} funcao @param {ValorPrograma[]} args @param {ContextoProg} ctx @returns {ValorPrograma} */
  function chamarFuncaoProg(funcao, args, ctx) {
    if (ctx.profundidade >= 100) {
      throw erroProg(
        "recursão fundo demais (100 chamadas)",
        "recursion too deep (100 calls)",
      );
    }
    const obrigatorios = funcao.params.filter((p) => !p.padrao).length;
    if (args.length < obrigatorios || args.length > funcao.params.length) {
      throw erroProg(
        `${funcao.nome ?? "função"} espera ${funcao.params.length} argumento(s), veio ${args.length}`,
        `${funcao.nome ?? "function"} expects ${funcao.params.length} argument(s), got ${args.length}`,
      );
    }
    /** @type {AmbienteProg} */
    const env = { vars: {}, constantes: new Set(), pai: funcao.env };
    funcao.params.forEach((param, i) => {
      env.vars[param.nome] =
        i < args.length
          ? args[i]
          : avaliarProg(/** @type {ExpressaoProg} */ (param.padrao), env, ctx);
    });
    ctx.profundidade += 1;
    try {
      executarListaProg(funcao.corpo, env, ctx);
      return null;
    } catch (sinal) {
      const sinalProg = /** @type {SinalProgLancado | null} */ (sinal);
      if (sinalProg && sinalProg.__sinal === "retorno")
        return /** @type {ValorPrograma} */ (sinalProg.valor);
      throw sinal;
    } finally {
      ctx.profundidade -= 1;
    }
  }
  /** @param {ValorPrograma} objeto @param {string} nome @param {ValorPrograma[]} args @returns {ValorPrograma} */
  function metodoProg(objeto, nome, args) {
    const metodo = semAcento(nome);
    if (typeof objeto === "string") {
      if (["upper", "maiusculas"].includes(metodo)) return objeto.toUpperCase();
      if (["lower", "minusculas"].includes(metodo)) return objeto.toLowerCase();
      if (["strip", "trim"].includes(metodo)) return objeto.trim();
      if (metodo === "split") return objeto.split(String(args[0] ?? " "));
      if (metodo === "replace") {
        return objeto.replaceAll(String(args[0] ?? ""), String(args[1] ?? ""));
      }
      if (["includes", "contem"].includes(metodo)) {
        return objeto.includes(String(args[0] ?? ""));
      }
    }
    if (Array.isArray(objeto)) {
      if (["push", "append", "adicionar"].includes(metodo)) {
        objeto.push(...args);
        return objeto;
      }
      if (["pop", "remover"].includes(metodo)) return objeto.pop() ?? null;
      if (["join", "juntar"].includes(metodo)) {
        return objeto
          .map((item) => formatarProg(item))
          .join(String(args[0] ?? ", "));
      }
      if (["includes", "contem"].includes(metodo))
        return objeto.includes(args[0]);
      if (["sort", "ordenar"].includes(metodo)) {
        objeto.sort((a, b) =>
          typeof a === "number" && typeof b === "number"
            ? a - b
            : String(a).localeCompare(String(b)),
        );
        return objeto;
      }
    }
    if (objeto && typeof objeto === "object") {
      const registro = /** @type {{ [chave: string]: ValorPrograma }} */ (
        objeto
      );
      if (ehFuncaoProg(registro[nome])) return registro[nome];
    }
    throw erroProg(
      `${tipoProg(objeto)} não tem método ${nome}`,
      `${tipoProg(objeto)} has no method ${nome}`,
    );
  }
  /** @type {{ [nome: string]: FuncaoEmbutidaProg }} */
  const funcoesEmbutidasProg = {
    print: (args, ctx) => {
      if (ctx.saida.length >= 200) {
        throw erroProg(
          "saída longa demais (200 linhas)",
          "output too long (200 lines)",
        );
      }
      ctx.saida.push(args.map((a) => formatarProg(a)).join(" "));
      return null;
    },
    imprima: (args, ctx) => funcoesEmbutidasProg.print(args, ctx),
    input: () => {
      throw erroProg(
        'input vai direto na linha: nome = input("Seu nome? ")',
        'input goes straight in the line: name = input("Your name? ")',
      );
    },
    ler: (args, ctx) => funcoesEmbutidasProg.input(args, ctx),
    len: (args) => {
      const v = args[0];
      if (typeof v === "string" || Array.isArray(v)) return v.length;
      if (v && typeof v === "object") return Object.keys(v).length;
      throw erroProg(
        `len precisa de texto ou lista, veio ${tipoProg(v)}`,
        `len needs a string or list, got ${tipoProg(v)}`,
      );
    },
    tamanho: (args, ctx) => funcoesEmbutidasProg.len(args, ctx),
    upper: (args) => String(args[0] ?? "").toUpperCase(),
    maiusculas: (args, ctx) => funcoesEmbutidasProg.upper(args, ctx),
    lower: (args) => String(args[0] ?? "").toLowerCase(),
    minusculas: (args, ctx) => funcoesEmbutidasProg.lower(args, ctx),
    type: (args) => tipoProg(args[0]),
    tipo: (args, ctx) => funcoesEmbutidasProg.type(args, ctx),
    str: (args) => formatarProg(args[0]),
    texto: (args, ctx) => funcoesEmbutidasProg.str(args, ctx),
    int: (args) => {
      const v = Math.trunc(Number(args[0]));
      if (Number.isNaN(v)) {
        throw erroProg(
          `não dá pra virar inteiro: ${formatarProg(args[0], true)}`,
          `cannot convert to integer: ${formatarProg(args[0], true)}`,
        );
      }
      return v;
    },
    inteiro: (args, ctx) => funcoesEmbutidasProg.int(args, ctx),
    float: (args) => {
      const v = Number(String(args[0]).replace(",", "."));
      if (Number.isNaN(v)) {
        throw erroProg(
          `não dá pra virar número: ${formatarProg(args[0], true)}`,
          `cannot convert to number: ${formatarProg(args[0], true)}`,
        );
      }
      return v;
    },
    decimal: (args, ctx) => funcoesEmbutidasProg.float(args, ctx),
    bool: (args) => verdadeiroProg(args[0]),
    booleano: (args, ctx) => funcoesEmbutidasProg.bool(args, ctx),
    range: (args) => {
      const [de, ate, passo] =
        args.length === 1 ? [0, args[0], 1] : [args[0], args[1], args[2] ?? 1];
      const inicio = numeroProg(de, "range");
      const fim = numeroProg(ate, "range");
      const salto = numeroProg(passo, "range");
      if (salto === 0)
        throw erroProg("range com passo zero", "range with zero step");
      /** @type {number[]} */
      const lista = [];
      for (let v = inicio; salto > 0 ? v < fim : v > fim; v += salto) {
        lista.push(v);
        if (lista.length > 10000) {
          throw erroProg("range grande demais", "range too large");
        }
      }
      return lista;
    },
    intervalo: (args, ctx) => funcoesEmbutidasProg.range(args, ctx),
    abs: (args) => Math.abs(numeroProg(args[0], "abs")),
    sqrt: (args) => Math.sqrt(numeroProg(args[0], "sqrt")),
    raiz: (args, ctx) => funcoesEmbutidasProg.sqrt(args, ctx),
    round: (args) => Math.round(numeroProg(args[0], "round")),
    arredondar: (args, ctx) => funcoesEmbutidasProg.round(args, ctx),
    min: (args) => Math.min(...args.flat().map((v) => numeroProg(v, "min"))),
    menor: (args, ctx) => funcoesEmbutidasProg.min(args, ctx),
    max: (args) => Math.max(...args.flat().map((v) => numeroProg(v, "max"))),
    maior: (args, ctx) => funcoesEmbutidasProg.max(args, ctx),
    sum: (args) => {
      const lista = Array.isArray(args[0]) ? args[0] : args;
      return lista.reduce(
        /** @param {number} total @param {ValorPrograma} v */ (total, v) =>
          total + numeroProg(v, "sum"),
        0,
      );
    },
    soma: (args, ctx) => funcoesEmbutidasProg.sum(args, ctx),
    sorted: (args) => {
      if (!Array.isArray(args[0])) {
        throw erroProg("sorted precisa de lista", "sorted needs a list");
      }
      return [...args[0]].sort((a, b) =>
        typeof a === "number" && typeof b === "number"
          ? a - b
          : String(a).localeCompare(String(b)),
      );
    },
    ordenar: (args, ctx) => funcoesEmbutidasProg.sorted(args, ctx),
    reversed: (args) =>
      Array.isArray(args[0])
        ? [...args[0]].reverse()
        : [...String(args[0] ?? "")].reverse().join(""),
    inverter: (args, ctx) => funcoesEmbutidasProg.reversed(args, ctx),
  };
  /** @param {ExpressaoProg} no @param {AmbienteProg} env @param {ContextoProg} ctx @returns {ValorPrograma} */
  function avaliarProg(no, env, ctx) {
    ctx.passos += 1;
    if (ctx.passos > 50000) {
      throw erroProg(
        "passos demais (50 mil) — loop infinito?",
        "too many steps (50k) — infinite loop?",
      );
    }
    switch (no.tipo) {
      case "numero":
      case "texto":
      case "bool":
        return no.valor;
      case "nulo":
        return null;
      case "ftexto":
        return no.valor.replace(
          /\{([^{}]+)\}/g,
          /** @param {string} _m @param {string} expr */ (_m, expr) =>
            formatarProg(avaliarExpressaoProg(expr, env, ctx)),
        );
      case "lista":
        return no.itens.map((item) => avaliarProg(item, env, ctx));
      case "objeto":
        return Object.fromEntries(
          no.itens.map((item) => [
            item.chave,
            avaliarProg(item.valor, env, ctx),
          ]),
        );
      case "grupo":
        return avaliarProg(no.valor, env, ctx);
      case "nome":
        return lerNomeProg(env, no.nome);
      case "funcaoExpr":
        return {
          __progFuncao: true,
          nome: no.nome,
          params: no.params,
          corpo: no.corpo,
          env,
          fonte: null,
        };
      case "unario": {
        if (no.op === "not")
          return !verdadeiroProg(avaliarProg(no.valor, env, ctx));
        const v = numeroProg(avaliarProg(no.valor, env, ctx), no.op);
        return no.op === "-" ? -v : v;
      }
      case "incremento": {
        const atualValor = numeroProg(lerNomeProg(env, no.nome), no.nome);
        return atribuirProg(env, no.nome, atualValor + no.delta);
      }
      case "binario": {
        if (no.op === "and") {
          const esq = avaliarProg(no.esq, env, ctx);
          return verdadeiroProg(esq) ? avaliarProg(no.dir, env, ctx) : esq;
        }
        if (no.op === "or") {
          const esq = avaliarProg(no.esq, env, ctx);
          return verdadeiroProg(esq) ? esq : avaliarProg(no.dir, env, ctx);
        }
        return aplicarOperador(
          no.op,
          avaliarProg(no.esq, env, ctx),
          avaliarProg(no.dir, env, ctx),
        );
      }
      case "atribuicao": {
        let valor = avaliarProg(no.valor, env, ctx);
        if (no.op !== "=") {
          const atualValor =
            no.alvo.tipo === "nome"
              ? lerNomeProg(env, no.alvo.nome)
              : avaliarProg(no.alvo, env, ctx);
          valor = aplicarOperador(no.op.slice(0, -1), atualValor, valor);
        }
        if (no.alvo.tipo === "nome") {
          return atribuirProg(env, no.alvo.nome, valor);
        }
        const objeto = avaliarProg(
          /** @type {{ objeto: ExpressaoProg }} */ (no.alvo).objeto,
          env,
          ctx,
        );
        if (no.alvo.tipo === "indice") {
          const indice = avaliarProg(
            /** @type {ExpressaoProg} */ (no.alvo.indice),
            env,
            ctx,
          );
          if (Array.isArray(objeto)) {
            objeto[
              /** @type {number} */ (indice) < 0
                ? objeto.length + /** @type {number} */ (indice)
                : /** @type {number} */ (indice)
            ] = valor;
            return valor;
          }
          if (objeto && typeof objeto === "object") {
            /** @type {{ [chave: string]: ValorPrograma }} */ (objeto)[
              String(indice)
            ] = valor;
            return valor;
          }
        }
        if (objeto && typeof objeto === "object") {
          /** @type {{ [chave: string]: ValorPrograma }} */ (objeto)[
            /** @type {{ nome: string }} */ (no.alvo).nome
          ] = valor;
          return valor;
        }
        throw erroProg(
          `não dá pra atribuir em ${tipoProg(objeto)}`,
          `cannot assign into ${tipoProg(objeto)}`,
        );
      }
      case "indice": {
        const objeto = avaliarProg(no.objeto, env, ctx);
        const indice = avaliarProg(
          /** @type {ExpressaoProg} */ (no.indice),
          env,
          ctx,
        );
        if (typeof objeto === "string" || Array.isArray(objeto)) {
          const posicao =
            typeof indice === "number" && indice < 0
              ? objeto.length + indice
              : indice;
          if (!(String(posicao) in Object(objeto))) {
            throw erroProg(
              `índice fora do alcance: ${formatarProg(indice)}`,
              `index out of range: ${formatarProg(indice)}`,
            );
          }
          return objeto[/** @type {number} */ (posicao)];
        }
        if (objeto && typeof objeto === "object") {
          return (
            /** @type {{ [chave: string]: ValorPrograma }} */ (objeto)[
              String(indice)
            ] ?? null
          );
        }
        throw erroProg(
          `${tipoProg(objeto)} não tem índice`,
          `${tipoProg(objeto)} is not indexable`,
        );
      }
      case "fatia": {
        const objeto = avaliarProg(no.objeto, env, ctx);
        if (typeof objeto !== "string" && !Array.isArray(objeto)) {
          throw erroProg(
            "fatia precisa de texto ou lista",
            "slice needs a string or list",
          );
        }
        const de = no.de ? avaliarProg(no.de, env, ctx) : undefined;
        const ate = no.ate ? avaliarProg(no.ate, env, ctx) : undefined;
        return objeto.slice(
          /** @type {number | undefined} */ (de),
          /** @type {number | undefined} */ (ate),
        );
      }
      case "propriedade": {
        const objeto = avaliarProg(no.objeto, env, ctx);
        if (["length", "tamanho", "size"].includes(semAcento(no.nome))) {
          if (typeof objeto === "string" || Array.isArray(objeto)) {
            return objeto.length;
          }
        }
        if (objeto && typeof objeto === "object") {
          return (
            /** @type {{ [chave: string]: ValorPrograma }} */ (objeto)[
              no.nome
            ] ?? null
          );
        }
        throw erroProg(
          `${tipoProg(objeto)} não tem propriedade ${no.nome}`,
          `${tipoProg(objeto)} has no property ${no.nome}`,
        );
      }
      case "chamada": {
        const args = no.args.map((arg) => avaliarProg(arg, env, ctx));
        if (no.funcao.tipo === "propriedade") {
          const objeto = avaliarProg(no.funcao.objeto, env, ctx);
          const metodo = metodoProg(objeto, no.funcao.nome, args);
          return ehFuncaoProg(metodo)
            ? chamarFuncaoProg(metodo, args, ctx)
            : metodo;
        }
        if (
          no.funcao.tipo === "nome" &&
          !buscarAmbiente(env, no.funcao.nome) &&
          !(no.funcao.nome in funcoesEmbutidasProg)
        ) {
          throw erroProg(
            `função desconhecida: ${no.funcao.nome} — cria com function ${no.funcao.nome}(x) { return x } ou tenta help programacao`,
            `unknown function: ${no.funcao.nome} — create it with function ${no.funcao.nome}(x) { return x } or try help programming`,
          );
        }
        const callee = avaliarProg(no.funcao, env, ctx);
        if (ehFuncaoProg(callee)) return chamarFuncaoProg(callee, args, ctx);
        const embutida =
          callee && typeof callee === "object" && !Array.isArray(callee)
            ? /** @type {{ [chave: string]: ValorPrograma }} */ (callee)
                .__embutida
            : undefined;
        if (typeof embutida === "string") {
          return funcoesEmbutidasProg[embutida](args, ctx);
        }
        const nome =
          no.funcao.tipo === "nome"
            ? no.funcao.nome
            : formatarProg(callee, true);
        throw erroProg(
          `função desconhecida: ${nome} — cria com function ${nome}(x) { return x } ou tenta help programacao`,
          `unknown function: ${nome} — create it with function ${nome}(x) { return x } or try help programming`,
        );
      }
      default:
        throw erroProg(
          `nó desconhecido: ${/** @type {{ tipo: string }} */ (no).tipo}`,
          `unknown node: ${/** @type {{ tipo: string }} */ (no).tipo}`,
        );
    }
  }
  /** @param {string} codigo @param {AmbienteProg} env @param {ContextoProg} ctx @returns {ValorPrograma} */
  function avaliarExpressaoProg(codigo, env, ctx) {
    const stmts = analisarProg(codigo);
    const primeiro = stmts[0];
    if (stmts.length !== 1 || primeiro.tipo !== "expressao") {
      throw erroProg("expressão inválida", "invalid expression");
    }
    return avaliarProg(primeiro.expr, env, ctx);
  }
  /** @param {DeclaracaoProg} no @param {AmbienteProg} env @param {ContextoProg} ctx @returns {ValorPrograma | null} */
  function executarNoProg(no, env, ctx) {
    ctx.passos += 1;
    if (ctx.passos > 50000) {
      throw erroProg(
        "passos demais (50 mil) — loop infinito?",
        "too many steps (50k) — infinite loop?",
      );
    }
    switch (no.tipo) {
      case "expressao":
        return avaliarProg(no.expr, env, ctx);
      case "declaracao": {
        /** @type {ValorPrograma | null} */
        let ultimo = null;
        for (const item of no.itens) {
          if (
            item.nome in env.vars &&
            env === ambienteGlobalProg &&
            no.constante
          ) {
            throw erroProg(
              `${item.nome} já existe — const não redefine`,
              `${item.nome} already exists — const cannot redefine`,
            );
          }
          ultimo = avaliarProg(item.valor, env, ctx);
          env.vars[item.nome] = ultimo;
          if (no.constante) env.constantes.add(item.nome);
          else env.constantes.delete(item.nome);
          if (env === ambienteGlobalProg && typeof ultimo === "number") {
            escopoMatematica[item.nome] = ultimo;
          }
        }
        return ultimo;
      }
      case "se":
        return executarListaProg(
          verdadeiroProg(avaliarProg(no.condicao, env, ctx))
            ? no.entao
            : (no.senao ?? []),
          env,
          ctx,
        );
      case "paraCada": {
        const iteravel = avaliarProg(no.iteravel, env, ctx);
        const itens = typeof iteravel === "string" ? [...iteravel] : iteravel;
        if (!Array.isArray(itens)) {
          throw erroProg(
            `for precisa de lista ou texto, veio ${tipoProg(iteravel)}`,
            `for needs a list or string, got ${tipoProg(iteravel)}`,
          );
        }
        for (const item of itens) {
          atribuirProg(env, no.variavel, item);
          try {
            executarListaProg(no.corpo, env, ctx);
          } catch (sinal) {
            const sinalProg = /** @type {SinalProgLancado | null} */ (sinal);
            if (sinalProg?.__sinal === "pare") break;
            if (sinalProg?.__sinal === "continue") continue;
            throw sinal;
          }
        }
        return null;
      }
      case "paraContagem": {
        const de = numeroProg(avaliarProg(no.de, env, ctx), "for");
        const ate = numeroProg(avaliarProg(no.ate, env, ctx), "for");
        const passo = no.passo
          ? numeroProg(avaliarProg(no.passo, env, ctx), "for")
          : de <= ate
            ? 1
            : -1;
        if (passo === 0)
          throw erroProg("for com passo zero", "for with zero step");
        for (let v = de; passo > 0 ? v <= ate : v >= ate; v += passo) {
          atribuirProg(env, no.variavel, v);
          try {
            executarListaProg(no.corpo, env, ctx);
          } catch (sinal) {
            const sinalProg = /** @type {SinalProgLancado | null} */ (sinal);
            if (sinalProg?.__sinal === "pare") break;
            if (sinalProg?.__sinal === "continue") continue;
            throw sinal;
          }
        }
        return null;
      }
      case "paraJs": {
        if (no.inicio) executarNoProg(no.inicio, env, ctx);
        while (verdadeiroProg(avaliarProg(no.condicao, env, ctx))) {
          try {
            executarListaProg(no.corpo, env, ctx);
          } catch (sinal) {
            const sinalProg = /** @type {SinalProgLancado | null} */ (sinal);
            if (sinalProg?.__sinal === "pare") break;
            if (sinalProg?.__sinal !== "continue") throw sinal;
          }
          if (no.passo) avaliarProg(no.passo, env, ctx);
        }
        return null;
      }
      case "enquanto":
        while (verdadeiroProg(avaliarProg(no.condicao, env, ctx))) {
          try {
            executarListaProg(no.corpo, env, ctx);
          } catch (sinal) {
            const sinalProg = /** @type {SinalProgLancado | null} */ (sinal);
            if (sinalProg?.__sinal === "pare") break;
            if (sinalProg?.__sinal !== "continue") throw sinal;
          }
        }
        return null;
      case "funcao": {
        /** @type {FuncaoProg} */
        const funcao = {
          __progFuncao: true,
          nome: no.nome,
          params: no.params,
          corpo: no.corpo,
          env,
          fonte: no.fonte,
        };
        atribuirProg(env, no.nome, funcao);
        return funcao;
      }
      case "retorno":
        throw { __sinal: "retorno", valor: avaliarProg(no.valor, env, ctx) };
      case "pare":
        throw { __sinal: "pare" };
      case "continue":
        throw { __sinal: "continue" };
      default:
        throw erroProg(
          `declaração desconhecida: ${/** @type {{ tipo: string }} */ (no).tipo}`,
          `unknown statement: ${/** @type {{ tipo: string }} */ (no).tipo}`,
        );
    }
  }
  /**
   * @param {DeclaracaoProg[]} stmts
   * @param {AmbienteProg} env
   * @param {ContextoProg} ctx
   * @param {boolean} [topo]
   * @returns {ValorPrograma | null}
   */
  function executarListaProg(stmts, env, ctx, topo = false) {
    /** @type {ValorPrograma | null} */
    let ultimo = null;
    for (const no of stmts) {
      ultimo = executarNoProg(no, env, ctx);
      if (!topo) continue;
      // No nível de cima, resultado aparece como no REPL:
      // expressão ganha "← valor", atribuição confirma o valor
      // e função definida avisa. print já imprimiu, não repete.
      if (no.tipo === "expressao" && no.expr.tipo !== "atribuicao") {
        if (ultimo !== null && ultimo !== undefined) {
          ctx.saida.push(`${cor.cinza("← ")}${formatarProg(ultimo, true)}`);
        }
      } else if (
        (no.tipo === "expressao" &&
          no.expr.tipo === "atribuicao" &&
          no.expr.alvo.tipo === "nome") ||
        no.tipo === "declaracao"
      ) {
        const nome =
          no.tipo === "declaracao"
            ? no.itens[no.itens.length - 1].nome
            : /** @type {{ alvo: { nome: string } }} */ (no.expr).alvo.nome;
        ctx.saida.push(`${nome} = ${formatarProg(ultimo, true)}`);
      } else if (no.tipo === "funcao") {
        ctx.saida.push(
          cor.cinza(
            en()
              ? `function ${no.nome} defined — try ${no.nome}(...)`
              : `função ${no.nome} definida — tenta ${no.nome}(...)`,
          ),
        );
      }
    }
    return ultimo;
  }
  /** @param {string} codigo */
  function executarCodigoProg(codigo) {
    /** @type {ContextoProg} */
    const ctx = { saida: [], passos: 0, profundidade: 0 };
    try {
      executarListaProg(analisarProg(codigo), ambienteGlobalProg, ctx, true);
    } catch (sinal) {
      const sinalProg = /** @type {SinalProgLancado | null} */ (sinal);
      if (sinalProg?.__sinal === "retorno") {
        throw erroProg(
          "return só dentro de função",
          "return only works inside a function",
        );
      }
      if (sinalProg?.__sinal === "pare" || sinalProg?.__sinal === "continue") {
        throw erroProg(
          "break/continue só dentro de for/while",
          "break/continue only work inside for/while",
        );
      }
      // Saída parcial antes do erro não se perde.
      if (ctx.saida.length)
        /** @type {SinalProgLancado} */ (sinal).saidaParcial =
          ctx.saida.join("\n");
      throw sinal;
    }
    return ctx.saida.join("\n");
  }
  // input simulado sem travar: acha a chamada input(...) fora de
  // texto, pergunta na tela e a próxima linha digitada vira a
  // resposta (substituída como texto no código e executada).
  const PLACEHOLDER_INPUT = "\u0000resposta\u0000";
  /** @param {string} codigo @returns {{ inicio: number, fim: number, argumento: string } | null} */
  function encontrarInput(codigo) {
    /** @type {string | null} */
    let aspas = null;
    for (let i = 0; i < codigo.length; i += 1) {
      const c = codigo[i];
      if (aspas) {
        if (c === "\\") i += 1;
        else if (c === aspas) aspas = null;
        continue;
      }
      if (c === "'" || c === '"' || c === "`") {
        aspas = c;
        continue;
      }
      const casa = codigo.slice(i).match(/^(input|ler|perguntar)\s*\(/i);
      if (!casa) continue;
      if (i > 0 && /[\p{L}\p{N}_$.]/u.test(codigo[i - 1])) continue;
      const abre = i + casa[0].length - 1;
      let profundidade = 0;
      /** @type {string | null} */
      let aspasInternas = null;
      for (let j = abre; j < codigo.length; j += 1) {
        const cj = codigo[j];
        if (aspasInternas) {
          if (cj === "\\") j += 1;
          else if (cj === aspasInternas) aspasInternas = null;
          continue;
        }
        if (cj === "'" || cj === '"' || cj === "`") aspasInternas = cj;
        else if (cj === "(") profundidade += 1;
        else if (cj === ")") {
          profundidade -= 1;
          if (profundidade === 0) {
            return {
              inicio: i,
              fim: j + 1,
              argumento: codigo.slice(abre + 1, j),
            };
          }
        }
      }
      return null;
    }
    return null;
  }
  /** @param {string} codigo @returns {null} */
  function processarProgramacao(codigo) {
    const pedido = encontrarInput(codigo);
    if (pedido) {
      // Declarações antes do input rodam antes da pergunta, pra
      // não repetirem quando a resposta chegar. Bloco com ":"
      // não separa — input dentro de loop/if pede a resposta uma
      // vez e usa o mesmo valor (documentado no help).
      const antes = codigo.slice(0, pedido.inicio);
      const separador = antes.lastIndexOf(";");
      if (
        separador !== -1 &&
        !/^\s*(if|se|for|para|while|enquanto|function|def|funcao|função)\b/i.test(
          antes,
        ) &&
        !antes.includes(":")
      ) {
        processarProgramacao(antes.slice(0, separador));
        return processarProgramacao(codigo.slice(separador + 1));
      }
      let pergunta = en() ? "Type: " : "Digite: ";
      if (pedido.argumento.trim()) {
        try {
          /** @type {ContextoProg} */
          const ctx = { saida: [], passos: 0, profundidade: 0 };
          pergunta = formatarProg(
            avaliarExpressaoProg(pedido.argumento, ambienteGlobalProg, ctx),
          );
        } catch {
          pergunta = pedido.argumento.trim().replace(/^["']|["']$/g, "");
        }
      }
      const resto =
        codigo.slice(0, pedido.inicio) +
        PLACEHOLDER_INPUT +
        codigo.slice(pedido.fim);
      aguardandoInput = { pergunta, resto };
      estado.terminal.aguardandoInput = { pergunta, resto };
      salvarEstado();
      imprimir(pergunta);
      return null;
    }
    try {
      const saida = executarCodigoProg(codigo);
      if (saida) imprimir(saida);
    } catch (erro) {
      const erroLancado = /** @type {ErroComMensagem} */ (erro);
      if (erroLancado.saidaParcial) imprimir(erroLancado.saidaParcial);
      imprimir(
        cor.vermelho(
          en()
            ? `error: ${mensagemDeErro(erro)} — try help programming`
            : `erro: ${mensagemDeErro(erro)} — tenta help programacao`,
        ),
      );
    }
    salvarPrograma();
    return null;
  }
  /** @param {string} texto */
  function ehProgramacaoForte(texto) {
    const limpo = texto.trim();
    if (
      /^(let|const|var|if|se|for|para|while|enquanto|function|def|funcao|função|return|retorne|retorna|break|pare|continue|continuar)\b/i.test(
        limpo,
      )
    ) {
      return true;
    }
    if (
      /^(print|imprima|input|ler|perguntar|len|tamanho|upper|maiusculas|lower|minusculas|type|tipo|str|texto|int|inteiro|float|decimal|range|intervalo|sum|soma|sorted|ordenar|reversed|inverter)\s*\(/i.test(
        limpo,
      )
    ) {
      return true;
    }
    if (/^[A-Za-z_$][\w$]*\s*(\+\+|--)\s*$/.test(limpo)) return true;
    const atribuicao = limpo.match(
      /^([A-Za-z_$][\w$]*)\s*(\+|-|\*|\/|%)?=(?!=)\s*(.+)$/,
    );
    if (atribuicao) {
      const direita = atribuicao[3];
      // Frase da matemática continua da matemática (e sincroniza
      // a variável de volta): a = 15% de 200 · a = 2,5
      if (/%\s+(de|of)\s+/i.test(direita)) return false;
      if (/^[\d\s.,+\-*/^%()]+$/.test(direita) && direita.includes(",")) {
        return false;
      }
      return true;
    }
    const chamada = limpo.match(/^([A-Za-z_$][\w$]*)\s*\(/);
    if (chamada && ehFuncaoProg(variaveisProg[chamada[1]])) return true;
    if (/^(f?["'`]|\[)/.test(limpo)) return true;
    return false;
  }
  /** @param {string} texto */
  function ehProgramacao(texto) {
    if (ehProgramacaoForte(texto)) return true;
    const limpo = texto.trim();
    const inicio = limpo.match(/^([A-Za-z_$][\w$]*)/);
    if (inicio && inicio[1] in variaveisProg) return true;
    if (/^[A-Za-z_$][\w$]*\s*\(.*\)\s*$/.test(limpo)) return true;
    if (
      /(==|!=|>=|<=|&&|\|\|)/.test(limpo) ||
      /\b(and|or|not|nao|não)\b/i.test(limpo)
    ) {
      return true;
    }
    return false;
  }
  const textoAjudaProgramacao = () =>
    en()
      ? [
          "Basic programming, straight in the shell (Python/JS mix):",
          `  ${cor.azul('print("hi") · print(2 + 2) · print("x", 42)')}   print values`,
          `  ${cor.azul('name = "Bruno" · let age = 30 · const PI2 = 6.28')}   variables`,
          `  ${cor.azul("age + 1 · age >= 18 · name")}   expression shows its value`,
          `  ${cor.azul('if age >= 18: print("adult") else: print("minor")')}   if/else`,
          `  ${cor.azul("for i in range(5): print(i)")}   for (also for i = 1 to 5)`,
          `  ${cor.azul("x = 0; while x < 3: print(x); x += 1")}   while`,
          `  ${cor.azul("function double(x) { return x * 2 }")}   then double(21)`,
          `  ${cor.azul('len("abc") · upper(name) · lower(name) · type(age)')}   helpers`,
          `  ${cor.azul('name = input("Your name? ")')}   asks, next line is the answer`,
          `  ${cor.azul("list = [3, 1, 2] · list[0] · sum(list) · sorted(list)")}   lists`,
          `  ${cor.azul('print(f"hi {name}, age {age}")')}   f-string`,
          cor.cinza(
            "Variables and functions survive reloads. vars lists them. Errors print, terminal lives.",
          ),
        ].join("\n")
      : [
          "Programação básica, direto no shell (Python/JS misturado):",
          `  ${cor.azul('print("oi") · print(2 + 2) · print("x", 42)')}   imprime valores`,
          `  ${cor.azul('nome = "Bruno" · let idade = 30 · const PI2 = 6.28')}   variáveis`,
          `  ${cor.azul("idade + 1 · idade >= 18 · nome")}   expressão mostra o valor`,
          `  ${cor.azul('if idade >= 18: print("maior") else: print("menor")')}   if/else (se/senão também)`,
          `  ${cor.azul("for i in range(5): print(i)")}   for (também for i = 1 to 5)`,
          `  ${cor.azul("x = 0; while x < 3: print(x); x += 1")}   while (enquanto também)`,
          `  ${cor.azul("function dobro(x) { return x * 2 }")}   depois dobro(21)`,
          `  ${cor.azul('len("abc") · upper(nome) · lower(nome) · type(idade)')}   ajudantes (tamanho/tipo também)`,
          `  ${cor.azul('nome = input("Seu nome? ")')}   pergunta, a próxima linha é a resposta`,
          `  ${cor.azul("lista = [3, 1, 2] · lista[0] · sum(lista) · sorted(lista)")}   listas`,
          `  ${cor.azul('print(f"oi {nome}, idade {idade}")')}   f-string`,
          cor.cinza(
            "Variável e função sobrevivem ao reload. vars lista tudo. Erro imprime, terminal vive.",
          ),
        ].join("\n");
  // Funções salvas voltam definidas; input pendente volta esperando.
  for (const fonte of Object.values(estado.terminal.programa.funcoes)) {
    try {
      executarCodigoProg(fonte);
    } catch {
      /* fonte salva inválida: ignora, terminal abre mesmo assim */
    }
  }
  if (estado.terminal.aguardandoInput) {
    aguardandoInput = { ...estado.terminal.aguardandoInput };
    redesenhar();
  }

  // ---------- comandos ----------
  /** @param {string} s */
  const normalizar = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");
  /** @param {string} alvo */
  const acharProjeto = (alvo) => {
    const n = normalizar(alvo);
    if (!n) return null;
    return (
      projetos.find((p) => normalizar(p.nome) === n) ||
      projetos.find((p) => normalizar(p.nome).startsWith(n)) ||
      null
    );
  };
  /** @type {{ [nome: string]: string }} */
  const links = {
    github: "https://github.com/brunosrz",
    youtube: "https://www.youtube.com/@machiatodev",
    site: "https://brunosrz.com",
    bau: "https://github.com/brunosrz/bau-de-berries",
    ability: "https://github.com/brunosrz/AbilitySystem",
    bot: "https://github.com/vectora-company/vectora-bot",
  };
  for (const p of projetos) links[normalizar(p.nome)] = p.link;

  function textoAjuda() {
    const linhas = en()
      ? [
          [null, "About"],
          ["about", "who Bruno is, in two lines"],
          ["whoami", "the short version"],
          [
            "projects [name]",
            "list projects, or detail one (projects briefingjs)",
          ],
          ["stack", "the full stack, by layer"],
          ["contact", "where to find me"],
          [null, "Math (no prefix needed)"],
          ["2+10 · 2x10 · sqrt(16)", "direct expression: log, roots, 5!, pi"],
          ["rule 3 9 5", "rule of three (regra 3 9 5 works too)"],
          ["2x^2+3x-5=0", "quadratic equation, roots included"],
          ["help math", "full math syntax"],
          [null, "Programming"],
          ['print("hi") · print(2+2)', "print values, Python style"],
          ['name = "Bruno" · let age = 30', "variables that stick around"],
          ["if / for / while / function", "basic programming, right here"],
          ["help programming", "full programming syntax"],
          [null, "Play"],
          ["js <code>", "run JavaScript like the browser console (js 2+2)"],
          ["js", "enter JS mode — variables persist, .exit leaves"],
          ["briefingjs build", "simulate a briefingjs build of this lab"],
          ["open <target>", "open github, youtube, site or a project"],
          ["theme [light|dark]", "show or switch the site theme"],
          ["lang [pt|en]", "show or switch the language"],
          [null, "Shell"],
          ["echo <text>", "print text back"],
          ["date / time", "now, in your timezone"],
          ["history", "commands you ran (arrows navigate them)"],
          ["clear", "clear the screen (Ctrl+L too)"],
          ["joke", "a dev joke, no refunds"],
        ]
      : [
          [null, "Sobre"],
          ["sobre", "quem é o Bruno, em duas linhas"],
          ["whoami", "a versão curta"],
          [
            "projetos [nome]",
            "lista os projetos, ou detalha um (projetos briefingjs)",
          ],
          ["stack", "a stack completa, por camada"],
          ["contato", "onde me encontrar"],
          [null, "Matemática (sem prefixo)"],
          ["2+10 · 2x10 · sqrt(16)", "expressão direta: log, raiz, 5!, pi"],
          ["regra 3 9 5", "regra de três: 3 está pra 9, 5 está pra x"],
          ["2x^2+3x-5=0", "equação de segundo grau, com as raízes"],
          ["help matematica", "sintaxe completa da matemática"],
          [null, "Programação"],
          ['print("oi") · print(2+2)', "imprime valores, estilo Python"],
          ['nome = "Bruno" · let idade = 30', "variáveis que ficam guardadas"],
          ["if / for / while / function", "programação básica, aqui mesmo"],
          ["help programacao", "sintaxe completa da programação"],
          [null, "Brincar"],
          [
            "js <código>",
            "roda JavaScript como o console do navegador (js 2+2)",
          ],
          ["js", "entra no modo JS — variáveis persistem, .exit sai"],
          ["briefingjs build", "simula um build do briefingjs neste lab"],
          ["abrir <alvo>", "abre github, youtube, site ou um projeto"],
          ["tema [claro|escuro]", "mostra ou troca o tema do site"],
          ["idioma [pt|en]", "mostra ou troca o idioma"],
          [null, "Shell"],
          ["eco <texto>", "imprime o texto de volta"],
          ["data / hora", "agora, no seu fuso"],
          ["historico", "comandos que você rodou (setas navegam)"],
          ["limpar", "limpa a tela (Ctrl+L também)"],
          ["piada", "piada de dev, sem reembolso"],
        ];
    const titulo = en()
      ? "Commands (Tab completes, ↑/↓ navigate history):"
      : "Comandos (Tab completa, ↑/↓ navegam o histórico):";
    return [
      titulo,
      ...linhas.map(([comando, descricao]) =>
        comando === null
          ? `\n${cor.cinza(descricao)}`
          : `  ${cor.azul(comando.padEnd(22))}${descricao}`,
      ),
    ].join("\n");
  }

  // Argumento solto de comando de programação: print oi imprime
  // "oi", upper bruno vira BRUNO, mas print nome usa a variável
  // se ela existir e print 2+2 calcula.
  /** @param {string} args */
  const argumentoProg = (args) => {
    const limpo = args.trim();
    if (!limpo) return null;
    if (/^(f?["'`(]|\[|-?\d)/.test(limpo)) return limpo;
    if (/^[A-Za-z_$][\w$]*$/.test(limpo) && limpo in variaveisProg) {
      return limpo;
    }
    if (/[+\-*/%^<>=!&|]/.test(limpo)) return limpo;
    return JSON.stringify(limpo);
  };
  /** @param {string} nome @returns {ComandoTerminal} */
  const comandoProg = (nome) => ({
    comArgumento: true,
    run: (args) => {
      const argumento = argumentoProg(args);
      if (argumento === null) return textoAjudaProgramacao();
      processarProgramacao(`${nome}(${argumento})`);
      return null;
    },
  });

  /** @type {{ [nome: string]: ComandoTerminal }} */
  const comandos = {
    help: {
      alias: ["ajuda"],
      comArgumento: true,
      run: (args) => {
        const alvo = normalizar(args);
        if (alvo === "js") return textoAjudaJs();
        if (["matematica", "math", "calc", "calculadora"].includes(alvo)) {
          return textoAjudaMatematica();
        }
        if (
          ["programacao", "programming", "codigo", "code", "print"].includes(
            alvo,
          )
        ) {
          return textoAjudaProgramacao();
        }
        if (alvo === "briefingjs") return comandos.briefingjs.run("--help");
        return textoAjuda();
      },
    },
    sobre: {
      alias: ["about"],
      run: () =>
        en()
          ? "Bruno Soares, independent software engineer. Started in 2020; focused on applied AI and full-stack products.\nPrinciple: make the powerful parts useful, observable, and under human control."
          : "Bruno Soares, engenheiro de software independente. Comecei em 2020; foco em IA aplicada e produtos full stack.\nPrincípio: tornar o que é poderoso útil, observável e sob controle humano.",
    },
    whoami: {
      run: () =>
        en()
          ? `bruno soares (brunosrz) — independent software engineer\n${cor.cinza("you: curious visitor. welcome to the lab.")}`
          : `bruno soares (brunosrz) — engenheiro de software independente\n${cor.cinza("você: visitante curioso. bem-vindo ao laboratório.")}`,
    },
    projetos: {
      alias: ["projects", "projeto", "project"],
      comArgumento: true,
      run: (args) => {
        if (!args) {
          const linhas = projetos.map(
            (p) =>
              `  ${cor.azul(p.nome.padEnd(16))}${cor.cinza(p.topics.join(", "))}`,
          );
          return [
            en()
              ? "Projects (projects <name> for detail):"
              : "Projetos (projetos <nome> pra detalhar):",
            ...linhas,
          ].join("\n");
        }
        const p = acharProjeto(args);
        if (!p)
          return en()
            ? `project not found: ${args} — try projects`
            : `projeto não encontrado: ${args} — tenta projetos`;
        const repo = repos.find(
          (r) => normalizar(r.nome) === normalizar(p.nome),
        );
        return [
          `${cor.azul(p.nome)} ${cor.cinza(p.topics.join(", "))}`,
          en() ? p.textoEn : p.texto,
          ...(repo ? [`stack: ${repo.stack}`] : []),
          p.link,
        ].join("\n");
      },
    },
    stack: {
      run: () => {
        const camadas = en()
          ? [
              [
                "Languages",
                "TypeScript, Rust, Python, C++, GDScript, HTML/CSS",
              ],
              [
                "Frontend",
                "React 19, TanStack Router/Query/Virtual, Vite, Tailwind v4",
              ],
              [
                "UI",
                "Radix, shadcn/ui (cva + clsx + tailwind-merge), Lucide, Motion",
              ],
              ["State/data", "Zustand + Immer, Zod, date-fns"],
              ["Backend", "Nitro, Cloudflare Workers, Rust (Vectora domain)"],
              ["Tools", "Bun, Monaco, xterm, pdfjs, dnd-kit, Paraglide"],
              ["Tests", "Vitest, Testing Library, Playwright, pre-commit"],
            ]
          : [
              [
                "Linguagens",
                "TypeScript, Rust, Python, C++, GDScript, HTML/CSS",
              ],
              [
                "Frontend",
                "React 19, TanStack Router/Query/Virtual, Vite, Tailwind v4",
              ],
              [
                "UI",
                "Radix, shadcn/ui (cva + clsx + tailwind-merge), Lucide, Motion",
              ],
              ["Estado/dados", "Zustand + Immer, Zod, date-fns"],
              [
                "Backend",
                "Nitro, Cloudflare Workers, Rust (domínio do Vectora)",
              ],
              ["Ferramentas", "Bun, Monaco, xterm, pdfjs, dnd-kit, Paraglide"],
              ["Testes", "Vitest, Testing Library, Playwright, pre-commit"],
            ];
        return camadas
          .map(([nome, itens]) => `  ${cor.azul(nome.padEnd(14))}${itens}`)
          .join("\n");
      },
    },
    contato: {
      alias: ["contact"],
      run: () =>
        en()
          ? "github.com/brunosrz · YouTube: brunosrz — open to new challenges\n(tip: open github)"
          : "github.com/brunosrz · YouTube: brunosrz — aberto a novos desafios\n(dica: abrir github)",
    },
    js: {
      alias: ["eval", "node", "repl"],
      comArgumento: true,
      run: (args) => {
        if (!args) {
          modoJs = true;
          return cor.cinza(
            en()
              ? "JS mode — variables persist, console.log works. .exit leaves, help explains."
              : "Modo JS — variáveis persistem, console.log funciona. .exit sai, help explica.",
          );
        }
        return rodarJs(args);
      },
    },
    matematica: {
      alias: ["math", "calc", "calculadora"],
      run: () => textoAjudaMatematica(),
    },
    regra: {
      alias: ["rule"],
      comArgumento: true,
      run: (args) => {
        try {
          return calcularMatematica(`regra ${args}`);
        } catch (erro) {
          return erroMatematica(erro);
        }
      },
    },
    equacao: {
      alias: ["equation"],
      comArgumento: true,
      run: (args) => {
        if (!args) return textoAjudaMatematica();
        try {
          return calcularMatematica(args);
        } catch (erro) {
          return erroMatematica(erro);
        }
      },
    },
    programacao: {
      alias: ["programming", "codigo", "code"],
      run: () => textoAjudaProgramacao(),
    },
    print: {
      alias: ["imprima"],
      comArgumento: true,
      run: (args) => {
        if (!args.trim()) return textoAjudaProgramacao();
        if (args.trim().startsWith("(")) {
          processarProgramacao(`print${args.trim()}`);
        } else {
          processarProgramacao(`print(${argumentoProg(args)})`);
        }
        return null;
      },
    },
    input: {
      alias: ["ler", "perguntar"],
      comArgumento: true,
      run: (args) => {
        const pergunta =
          argumentoProg(args) ?? JSON.stringify(en() ? "Type: " : "Digite: ");
        processarProgramacao(`resposta = input(${pergunta})`);
        return null;
      },
    },
    len: { alias: ["tamanho"], ...comandoProg("len") },
    upper: { alias: ["maiusculas"], ...comandoProg("upper") },
    lower: { alias: ["minusculas"], ...comandoProg("lower") },
    type: { alias: ["tipo"], ...comandoProg("type") },
    variaveis: {
      alias: ["vars", "variables"],
      run: () => {
        const nomes = Object.keys(variaveisProg);
        if (!nomes.length) {
          return en()
            ? 'no variables yet — try name = "Bruno"'
            : 'nenhuma variável ainda — tenta nome = "Bruno"';
        }
        return nomes
          .map(
            (nome) =>
              `  ${cor.azul(nome.padEnd(16))}${formatarProg(variaveisProg[nome], true)}${constantesProg.has(nome) ? cor.cinza(" (const)") : ""}`,
          )
          .join("\n");
      },
    },
    briefingjs: {
      comArgumento: true,
      run: (args) => {
        const sub = args.trim().toLowerCase();
        if (sub === "build" || sub.startsWith("build ")) {
          return (
            en()
              ? [
                  `${cor.verde("$")} briefingjs build labs/html`,
                  "detecting project... plain HTML, no framework, no build step",
                  "capturing routes... / × mobile, tablet, laptop, widescreen (4 screens)",
                  "theme... 13 light variables · 13 dark, dark by default",
                  "components... repetition becomes one component, the rest is instances",
                  "proof... dist/html.txt written — a missing section is a proven bug, no need to open the .fig",
                  `output... dist/html.json + dist/html.fig ${cor.verde("✓")}`,
                ]
              : [
                  `${cor.verde("$")} briefingjs build labs/html`,
                  "detectando projeto... HTML puro, sem framework e sem etapa de build",
                  "capturando rotas... / × mobile, tablet, laptop, widescreen (4 telas)",
                  "theme... 13 variáveis claras · 13 escuras, padrão escuro",
                  "componentes... repetição vira componente uma vez, resto é instância",
                  "prova... dist/html.txt gerada — seção faltando é erro provado, sem abrir o .fig",
                  `saída... dist/html.json + dist/html.fig ${cor.verde("✓")}`,
                ]
          ).join("\n");
        }
        if (sub === "prova" || sub === "proof") {
          return en()
            ? "The .txt proof is the fast check: if it comes out empty, broken, or with fewer sections and components than it should, the .fig is wrong too — no need to open it."
            : "A prova .txt é a checagem rápida: se sair vazia, bugada ou com menos seções e componentes do que deveria, o .fig também está errado — nem precisa abrir.";
        }
        if (sub === "" || sub === "--help" || sub === "help") {
          return en()
            ? "briefingjs — code ⇄ Figma\n  briefingjs build   simulate a build of this lab\n  briefingjs prova   what the .txt proof is for"
            : "briefingjs — código ⇄ Figma\n  briefingjs build   simula um build deste lab\n  briefingjs prova   pra que serve a prova .txt";
        }
        return en()
          ? `briefingjs: unknown command "${sub}" — try briefingjs --help`
          : `briefingjs: comando desconhecido "${sub}" — tenta briefingjs --help`;
      },
    },
    abrir: {
      alias: ["open"],
      comArgumento: true,
      run: (args) => {
        const url = links[normalizar(args)] || acharProjeto(args)?.link;
        if (!url) {
          return en()
            ? "usage: open github | youtube | site | <project>"
            : "uso: abrir github | youtube | site | <projeto>";
        }
        window.open(url, "_blank", "noopener");
        return `${en() ? "opening" : "abrindo"} ${url} …`;
      },
    },
    tema: {
      alias: ["theme"],
      comArgumento: true,
      run: (args) => {
        /** @type {{ [nome: string]: Tema }} */
        const mapa = {
          claro: "claro",
          light: "claro",
          escuro: "escuro",
          dark: "escuro",
        };
        const alvo = normalizar(args);
        if (!alvo) {
          return en()
            ? `theme: ${estado.tema === "claro" ? "light" : "dark"} — use theme light|dark`
            : `tema: ${estado.tema} — use tema claro|escuro`;
        }
        const novo = mapa[alvo];
        if (!novo) {
          return en()
            ? `unknown theme: ${args} — light or dark`
            : `tema desconhecido: ${args} — claro ou escuro`;
        }
        aplicarTema(novo);
        return en()
          ? `theme: ${novo === "claro" ? "light" : "dark"}`
          : `tema: ${novo}`;
      },
    },
    idioma: {
      alias: ["lang", "language"],
      comArgumento: true,
      run: (args) => {
        const alvo = normalizar(args);
        if (!alvo) {
          return en()
            ? "language: en — use lang pt|en"
            : "idioma: pt — use idioma pt|en";
        }
        if (alvo !== "pt" && alvo !== "en") {
          return en()
            ? `unknown language: ${args} — pt or en`
            : `idioma desconhecido: ${args} — pt ou en`;
        }
        if (alvo === idioma) {
          return en() ? "already in English" : "já está em português";
        }
        idioma = alvo;
        estado.idioma = idioma;
        salvarEstado();
        const url = new URL(location.href);
        if (en()) url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        history.replaceState(null, "", url);
        aplicarIdioma();
        return en() ? "language: en" : "idioma: pt";
      },
    },
    eco: { alias: ["echo"], comArgumento: true, run: (args) => args },
    data: {
      alias: ["date"],
      run: () =>
        new Intl.DateTimeFormat(en() ? "en-US" : "pt-BR", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date()),
    },
    hora: {
      alias: ["time"],
      run: () =>
        `${new Intl.DateTimeFormat(en() ? "en-US" : "pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(
          new Date(),
        )} ${cor.cinza(Intl.DateTimeFormat().resolvedOptions().timeZone)}`,
    },
    historico: {
      alias: ["history"],
      run: () =>
        historico.length
          ? historico
              .map((c, i) => `  ${cor.cinza(String(i + 1).padStart(3))}  ${c}`)
              .join("\n")
          : en()
            ? "history is empty"
            : "histórico vazio",
    },
    limpar: { alias: ["clear", "cls"], run: () => null },
    piada: {
      alias: ["joke"],
      run: () => {
        const piadas = en()
          ? [
              "There are only 10 types of people: those who understand binary and those who don't.",
              "A SQL query walks into a bar, sees two tables and asks: mind if I join you?",
              "Why do programmers prefer dark mode? Because light attracts bugs.",
              "It works on my machine — then we'll ship your machine.",
            ]
          : [
              "Só existem 10 tipos de pessoas: as que entendem binário e as que não entendem.",
              "Uma query SQL entra num bar, vê duas tabelas e pergunta: posso me juntar a vocês?",
              "Por que programador prefere tema escuro? Porque luz atrai bug.",
              "Na minha máquina funciona — então a gente entrega a sua máquina.",
            ];
        return piadas[Math.floor(Math.random() * piadas.length)];
      },
    },
    sudo: {
      comArgumento: true,
      run: () =>
        en()
          ? "brunosrz is not in the sudoers file. This incident will be reported.\n(kidding — you're in charge here: try js, that one really runs)"
          : "brunosrz não está no arquivo sudoers. Este incidente será reportado.\n(brincadeira — aqui quem manda é você: tenta js, esse roda de verdade)",
    },
    cafe: {
      alias: ["coffee"],
      run: () =>
        en()
          ? "error 418: I'm a teapot. Real coffee only outside the terminal."
          : "erro 418: sou um bule. Café de verdade só fora do terminal.",
    },
    ls: { run: () => "projetos/  playground/  sobre.txt  contato.txt" },
    pwd: { run: () => "/home/brunosrz/lab" },
    cd: {
      comArgumento: true,
      run: () =>
        en()
          ? "cd: already in the right place"
          : "cd: já estamos no lugar certo",
    },
    versao: {
      alias: ["version"],
      run: () =>
        en()
          ? "brunosrz lab 1.0 — plain HTML, vanilla JS, state that survives reloads"
          : "brunosrz lab 1.0 — HTML, JS vanilla, estado que sobrevive ao reload",
    },
    sair: {
      alias: ["exit", "quit"],
      run: () =>
        en()
          ? "there's nowhere to exit to: this is a portfolio. help lists what you can do in here."
          : "não tem pra onde sair: é um portfólio. help lista o que dá pra fazer aqui dentro.",
    },
  };
  /** @param {string} chave */
  const acharComando = (chave) =>
    comandos[chave] ||
    Object.values(comandos).find((c) => c.alias?.includes(chave)) ||
    null;
  const nomesComandos = () => [
    ...Object.keys(comandos),
    ...Object.values(comandos).flatMap((c) => c.alias ?? []),
  ];

  /** @param {string} nome @param {string} texto */
  function naoEncontrado(nome, texto) {
    // Matemática já foi tentada antes daqui; o que sobra com cara
    // de código é JavaScript: aponta pro js.
    if (/^[[{'"`]/.test(texto) || texto.includes("=>")) {
      return en()
        ? `command not found: ${nome} — that looks like code, try help programming or js ${texto}`
        : `comando não encontrado: ${nome} — isso tem cara de código, tenta help programacao ou js ${texto}`;
    }
    const chave = normalizar(nome);
    const parecido =
      chave.length >= 3
        ? nomesComandos().find((c) => c.startsWith(chave.slice(0, 3)))
        : null;
    const dica = parecido
      ? en()
        ? ` — did you mean ${parecido}?`
        : ` — você quis dizer ${parecido}?`
      : en()
        ? " — type help"
        : " — digite help";
    return (
      (en()
        ? `command not found: ${nome}`
        : `comando não encontrado: ${nome}`) + dica
    );
  }

  // Executa uma linha digitada; devolve true se limpou a tela
  // (aí o prompt não ganha a linha em branco de respiro).
  /** @param {string} digitado */
  function executar(digitado) {
    const texto = digitado.trim();
    // input() esperando: a linha é a resposta, não comando —
    // nem entra no histórico de comandos.
    if (aguardandoInput) {
      const pendente = aguardandoInput;
      aguardandoInput = null;
      estado.terminal.aguardandoInput = null;
      registrar("cmd", digitado);
      processarProgramacao(
        pendente.resto.replace(PLACEHOLDER_INPUT, JSON.stringify(digitado)),
      );
      return false;
    }
    if (texto && historico[historico.length - 1] !== texto) {
      historico.push(texto);
      if (historico.length > 100) historico.splice(0, historico.length - 100);
    }
    registrar("cmd", digitado);
    if (modoJs) {
      const saida = [".exit", "exit", "sair", ".sair", "quit"];
      if (saida.includes(texto.toLowerCase())) {
        modoJs = false;
        imprimir(
          cor.cinza(
            en()
              ? "back to shell. Type help."
              : "de volta ao shell. Digite help.",
          ),
        );
      } else if (["help", ".help", "ajuda"].includes(texto.toLowerCase())) {
        imprimir(textoAjudaJs());
      } else if (texto) {
        imprimir(rodarJs(texto));
      }
      return false;
    }
    if (!texto) return false;
    const espaco = texto.indexOf(" ");
    const nome = espaco === -1 ? texto : texto.slice(0, espaco);
    const args = espaco === -1 ? "" : texto.slice(espaco + 1).trim();
    const chave = nome === "?" ? "help" : normalizar(nome);
    if (["limpar", "clear", "cls"].includes(chave) && !args) {
      term.clear();
      estado.terminal.transcricao = [];
      estado.terminal.rascunho = "";
      estado.terminal.historico = [...historico];
      salvarEstado();
      return true;
    }
    // Programação forte vem antes de comando e matemática:
    // print("oi"), nome = "Bruno", if/for/while/function e
    // chamada de função definida não são comando do shell.
    if (ehProgramacaoForte(texto)) {
      processarProgramacao(texto);
      return false;
    }
    const comando = acharComando(chave);
    if (!comando) {
      // Sem comando, expressão matemática calcula direto —
      // 2+10 não precisa mais do js na frente.
      if (ehMatematica(texto)) {
        try {
          imprimir(calcularMatematica(texto));
        } catch (erro) {
          imprimir(erroMatematica(erro));
        }
        return false;
      }
      if (ehProgramacao(texto)) {
        processarProgramacao(texto);
        return false;
      }
      imprimir(naoEncontrado(nome, texto));
      return false;
    }
    const resposta = comando.run(args);
    if (resposta) imprimir(resposta);
    return false;
  }

  // Tab completa comando e subargumento conhecido; com vários
  // candidatos, completa o prefixo comum ou lista as opções.
  /** @type {{ [nome: string]: () => string[] }} */
  const subCompletaveis = {
    projetos: () => projetos.map((p) => p.nome),
    projects: () => projetos.map((p) => p.nome),
    abrir: () => ["github", "youtube", "site", ...projetos.map((p) => p.nome)],
    open: () => ["github", "youtube", "site", ...projetos.map((p) => p.nome)],
    tema: () => ["claro", "escuro"],
    theme: () => ["light", "dark"],
    idioma: () => ["pt", "en"],
    lang: () => ["pt", "en"],
    briefingjs: () => ["build", "prova", "--help"],
    help: () => ["js", "matematica", "programacao", "briefingjs"],
    ajuda: () => ["js", "matematica", "programacao", "briefingjs"],
  };
  function completar() {
    if (modoJs) return;
    const parcial = linha.trimStart();
    if (!parcial) return;
    const espaco = parcial.indexOf(" ");
    let base = "";
    /** @type {string} */
    let prefixo;
    /** @type {string[]} */
    let candidatos;
    if (espaco === -1) {
      prefixo = parcial.toLowerCase();
      candidatos = nomesComandos().filter((c) => c.startsWith(prefixo));
    } else {
      const nome = parcial.slice(0, espaco).toLowerCase();
      const opcoes = subCompletaveis[nome]?.();
      if (!opcoes) return;
      base = `${nome} `;
      prefixo = parcial.slice(espaco + 1).toLowerCase();
      candidatos = opcoes.filter((c) => c.toLowerCase().startsWith(prefixo));
    }
    if (!candidatos.length) return;
    /** @param {string} valor */
    const aplicar = (valor) => definirLinha(valor);
    if (candidatos.length === 1) {
      const unico = candidatos[0];
      const espacoFinal =
        espaco === -1 && comandos[unico]?.comArgumento ? " " : "";
      aplicar(base + unico + espacoFinal);
      return;
    }
    let comum = candidatos[0];
    for (const c of candidatos) {
      while (comum && !c.toLowerCase().startsWith(comum.toLowerCase())) {
        comum = comum.slice(0, -1);
      }
    }
    if (comum.length > prefixo.length) {
      aplicar(base + comum);
      return;
    }
    term.write(`\r\n${cor.cinza(candidatos.join("  "))}\r\n`);
    redesenhar();
  }

  // Edição de linha de verdade: cursor anda com ←/→ (e Home/End,
  // Ctrl+A/E, Ctrl+←/→ por palavra), inserir e apagar acontecem
  // onde o cursor está. Sequência de escape nunca vira texto.
  /** @param {number} novo */
  const moverCursor = (novo) => {
    cursor = Math.max(0, Math.min(novo, [...linha].length));
    redesenhar();
  };
  /** @param {number} de */
  const inicioPalavra = (de) => {
    const pontos = [...linha];
    let i = de;
    while (i > 0 && pontos[i - 1] === " ") i -= 1;
    while (i > 0 && pontos[i - 1] !== " ") i -= 1;
    return i;
  };
  /** @param {number} de */
  const fimPalavra = (de) => {
    const pontos = [...linha];
    let i = de;
    while (i < pontos.length && pontos[i] === " ") i += 1;
    while (i < pontos.length && pontos[i] !== " ") i += 1;
    return i;
  };
  /** @param {string} sequencia */
  function tratarEscape(sequencia) {
    // CSI: ESC [ parâmetros final · SS3: ESC O final · Alt+tecla.
    // Parse manual: regex com ESC literal cai em
    // noControlCharactersInRegex (\x1b e \u001b idem).
    /** @type {string | undefined} */
    let final;
    let parametros = "";
    const lastChar = sequencia.at(-1) ?? "";
    if (
      sequencia.startsWith("\x1b[") &&
      sequencia.length >= 3 &&
      /^[0-9;]*$/.test(sequencia.slice(2, -1)) &&
      /^[~A-Za-z]$/.test(lastChar)
    ) {
      parametros = sequencia.slice(2, -1);
      final = lastChar;
    } else if (
      sequencia.startsWith("\x1bO") &&
      sequencia.length === 3 &&
      /^[A-Za-z]$/.test(lastChar)
    ) {
      final = lastChar;
    }
    if (final === "A") {
      if (historico.length && indiceHistorico < historico.length - 1) {
        if (indiceHistorico === -1) rascunho = linha;
        indiceHistorico += 1;
        definirLinha(historico[historico.length - 1 - indiceHistorico]);
      }
    } else if (final === "B") {
      if (indiceHistorico >= 0) {
        indiceHistorico -= 1;
        definirLinha(
          indiceHistorico === -1
            ? rascunho
            : historico[historico.length - 1 - indiceHistorico],
        );
      }
    } else if (final === "C") {
      moverCursor(parametros.includes(";5") ? fimPalavra(cursor) : cursor + 1);
    } else if (final === "D") {
      moverCursor(
        parametros.includes(";5") ? inicioPalavra(cursor) : cursor - 1,
      );
    } else if (
      final === "H" ||
      sequencia === "\x1b[1~" ||
      sequencia === "\x1b[7~"
    ) {
      moverCursor(0);
    } else if (
      final === "F" ||
      sequencia === "\x1b[4~" ||
      sequencia === "\x1b[8~"
    ) {
      moverCursor([...linha].length);
    } else if (sequencia === "\x1b[3~") {
      // Delete: apaga o caractere sob o cursor.
      const pontos = [...linha];
      if (cursor < pontos.length) {
        pontos.splice(cursor, 1);
        definirLinha(pontos.join(""), cursor);
      }
    } else if (sequencia === "\x1bb") {
      moverCursor(inicioPalavra(cursor));
    } else if (sequencia === "\x1bf") {
      moverCursor(fimPalavra(cursor));
    } else if (sequencia === "\x1b\x7f") {
      const alvo = inicioPalavra(cursor);
      const pontos = [...linha];
      pontos.splice(alvo, cursor - alvo);
      definirLinha(pontos.join(""), alvo);
    }
    // Qualquer outra sequência (F1, Insert...) é ignorada.
  }
  term.onData((dados) => {
    let i = 0;
    while (i < dados.length) {
      if (dados[i] === "\x1b") {
        const resto = dados.slice(i);
        /** @type {string | null} */
        let casa = null;
        if (resto.startsWith("\x1b[")) {
          let end = 2;
          while (end < resto.length && /[0-9;]/.test(resto[end])) end += 1;
          if (end < resto.length && /[~A-Za-z]/.test(resto[end])) {
            casa = resto.slice(0, end + 1);
          }
        }
        if (
          !casa &&
          resto.startsWith("\x1bO") &&
          resto.length > 2 &&
          /[A-Za-z]/.test(resto[2])
        ) {
          casa = resto.slice(0, 3);
        }
        if (!casa && resto.length > 1) casa = resto.slice(0, 2);
        if (!casa) break;
        tratarEscape(casa);
        i += casa.length;
        continue;
      }
      const tecla = String.fromCodePoint(dados.codePointAt(i) ?? 0);
      i += tecla.length;
      if (tecla === "\r" || tecla === "\n") {
        const digitado = linha;
        term.write("\r\n");
        linha = "";
        cursor = 0;
        indiceHistorico = -1;
        rascunho = "";
        const limpo = executar(digitado);
        if (limpo) term.write(promptTexto());
        else prompt();
      } else if (tecla === "\x7f" || tecla === "\b") {
        if (cursor > 0) {
          const pontos = [...linha];
          pontos.splice(cursor - 1, 1);
          definirLinha(pontos.join(""), cursor - 1);
        }
      } else if (tecla === "\x03") {
        const digitado = linha;
        linha = "";
        cursor = 0;
        indiceHistorico = -1;
        term.write("^C");
        registrar("cmd", `${digitado}^C`);
        modoJs = false;
        aguardandoInput = null;
        estado.terminal.aguardandoInput = null;
        salvarEstado();
        prompt();
      } else if (tecla === "\x01") {
        moverCursor(0); // Ctrl+A
      } else if (tecla === "\x05") {
        moverCursor([...linha].length); // Ctrl+E
      } else if (tecla === "\x0b") {
        definirLinha([...linha].slice(0, cursor).join(""), cursor); // Ctrl+K
      } else if (tecla === "\x17") {
        const alvo = inicioPalavra(cursor); // Ctrl+W
        const pontos = [...linha];
        pontos.splice(alvo, cursor - alvo);
        definirLinha(pontos.join(""), alvo);
      } else if (tecla === "\x15") {
        definirLinha("", 0); // Ctrl+U
      } else if (tecla === "\x0c") {
        term.clear();
        estado.terminal.transcricao = [];
        salvarEstado();
        redesenhar();
      } else if (tecla === "\t") {
        completar();
      } else if (tecla >= " ") {
        const pontos = [...linha];
        pontos.splice(cursor, 0, tecla);
        indiceHistorico = -1;
        definirLinha(pontos.join(""), cursor + 1);
      }
    }
  });
}

// ---------- playground: grafo real estilo Obsidian ----------
// Os dados vêm de grafo.json, gerado fora do site a partir dos
// clones reais (tools/gerar-grafo.py). Diferente do drill-down
// antigo, os 934 nós vivem na mesma tela num grafo de força
// (force-directed, física própria em grade espacial — sem CDN):
// hierarquia inteira montada em clusters por repo, nós menores
// nos níveis profundos e rótulos que aparecem conforme o zoom,
// como o Obsidian. Clicar num nó não troca de tela: a câmera
// anima o zoom até ele e os vizinhos. Seleção, foco da câmera
// e vista persistem no estado único, como o resto da página.
// A busca/fetch e a simulação só nascem quando a aba abre.
// Sem grafo de reserva: enquanto o grafo.json não chega, estado
// de carregamento neutro; se ele falhar, erro honesto e nenhum
// nó inventado na tela.

// [grafo-fisica:inicio]
// Parte pura (sem DOM) pra dar pra testar o layout fora do
// navegador: posição inicial em setores por hierarquia, passo
// de física e enquadramento de câmera.
/** @param {string} texto */
function hashGrafo(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 2000) / 1000 - 1; // -1..1 determinístico
}

/**
 * @param {DadosGrafo} dados
 * @returns {LayoutGrafo}
 */
function criarLayoutGrafo(dados) {
  /** @type {Map<string, NoGrafo>} */
  const porId = new Map();
  const nos = dados.nos.map((bruto, indice) => {
    const no = /** @type {NoGrafo} */ ({
      ...bruto,
      profundidade: 0,
      repo: bruto.id,
      descendentes: 1,
      grau: 0,
      indice,
      raio: 6,
      carga: -60,
      x: 450,
      y: 280,
      ancoraX: 450,
      ancoraY: 280,
      vx: 0,
      vy: 0,
      fixoX: null,
      fixoY: null,
    });
    porId.set(no.id, no);
    return no;
  });
  for (const no of nos) {
    const pai = no.pai ? porId.get(no.pai) : null;
    no.profundidade = pai ? pai.profundidade + 1 : 0;
    no.repo = no.profundidade === 1 ? no.id : pai ? pai.repo : no.id;
    const base = [26, 17, 11, 8.5, 7, 5.5][Math.min(no.profundidade, 5)];
    no.raio = base + Math.min(4, Math.log10(no.arquivos + 1) * 1.3);
    no.carga = -(3 + no.raio * no.raio * 0.032);
    no.raizCarga = Math.sqrt(Math.abs(no.carga));
  }
  /** @param {NoGrafo} no @returns {number} */
  const contarDescendentes = (no) => {
    no.descendentes =
      1 +
      no.filhos.reduce((soma, id) => {
        const filho = porId.get(id);
        return soma + (filho ? contarDescendentes(filho) : 0);
      }, 0);
    return no.descendentes;
  };
  const raiz = porId.get(dados.raiz) ?? nos[0];
  contarDescendentes(raiz);

  // Posição inicial: cada repo ganha um setor proporcional ao
  // tamanho dele (o sistema solar), e os descendentes nascem
  // no setor do pai, pra fora. A física só afrouxa e arruma —
  // ninguém nasce sorteado por cima do outro.
  const distanciaBase = [305, 108, 70, 52, 40, 34];
  /**
   * @param {NoGrafo} no
   * @param {number} x
   * @param {number} y
   * @param {number} angulo
   * @param {number} setor
   */
  const posicionar = (no, x, y, angulo, setor) => {
    no.x = x;
    no.y = y;
    no.ancoraX = x;
    no.ancoraY = y;
    const filhos = no.filhos
      .map((id) => porId.get(id))
      .filter((filho) => filho !== undefined);
    if (!filhos.length) return;
    const pesos = filhos.map((filho) => Math.sqrt(filho.descendentes));
    const total = pesos.reduce((soma, peso) => soma + peso, 0) || 1;
    const distancia =
      distanciaBase[Math.min(no.profundidade, 5)] *
      Math.min(1.65, Math.max(1, Math.sqrt(filhos.length / 7)));
    let inicio = angulo - setor / 2;
    filhos.forEach((filho, i) => {
      const fatia = (setor * pesos[i]) / total;
      const direcao =
        inicio + fatia / 2 + hashGrafo(filho.id) * Math.min(0.09, fatia * 0.2);
      const rx = distancia * (no.profundidade === 0 ? 1.22 : 1);
      const ry = distancia * (no.profundidade === 0 ? 0.84 : 1);
      posicionar(
        filho,
        x + Math.cos(direcao) * rx,
        y + Math.sin(direcao) * ry,
        direcao,
        Math.max(fatia, no.profundidade === 0 ? fatia : 0.42),
      );
      inicio += fatia;
    });
  };
  posicionar(raiz, 450, 280, -Math.PI / 2, Math.PI * 2);
  raiz.fixoX = 450;
  raiz.fixoY = 280;

  /** @type {LigacaoGrafo[]} */
  const ligacoes = [];
  /** @type {Map<string, Set<string>>} */
  const vizinhos = new Map(nos.map((no) => [no.id, new Set()]));
  /**
   * @param {NoGrafo | undefined} de
   * @param {NoGrafo | undefined} para
   * @param {string} tipo
   * @param {number} distancia
   * @param {number} forca
   */
  const ligar = (de, para, tipo, distancia, forca) => {
    if (!de || !para || de === para) return;
    ligacoes.push({ de, para, tipo, distancia, forca });
    de.grau++;
    para.grau++;
    vizinhos.get(de.id)?.add(para.id);
    vizinhos.get(para.id)?.add(de.id);
  };
  for (const no of nos) {
    if (!no.pai) continue;
    const pai = porId.get(no.pai);
    const irmaos = pai?.filhos.length ?? 1;
    const distancia =
      distanciaBase[Math.min(pai?.profundidade ?? 0, 5)] *
      Math.min(1.65, Math.max(1, Math.sqrt(irmaos / 7)));
    const forca =
      pai?.profundidade === 0 ? 0.06 : pai?.profundidade === 1 ? 0.16 : 0.22;
    ligar(pai, no, "hierarquia", distancia, forca);
  }
  for (const aresta of dados.arestas ?? []) {
    ligar(
      porId.get(aresta.de),
      porId.get(aresta.para),
      aresta.tipo,
      215,
      0.018,
    );
  }
  // Estado da física em arrays tipados: objeto por nó no loop
  // de pares custava ~9ms/passo; tipado cai pra ~1ms.
  const fisica = {
    x: Float32Array.from(nos, (no) => no.x),
    y: Float32Array.from(nos, (no) => no.y),
    vx: new Float32Array(nos.length),
    vy: new Float32Array(nos.length),
    raio: Float32Array.from(nos, (no) => no.raio),
    raizCarga: Float32Array.from(nos, (no) => no.raizCarga),
    ancoraX: Float32Array.from(nos, (no) => no.ancoraX),
    ancoraY: Float32Array.from(nos, (no) => no.ancoraY),
    ancoraForca: Float32Array.from(nos, (no) =>
      no.profundidade === 1 ? 0.03 : no.profundidade === 2 ? 0.01 : 0.004,
    ),
    fixo: new Uint8Array(nos.length),
  };
  const fisicaLigacoes = {
    de: Int32Array.from(ligacoes, (l) => l.de.indice),
    para: Int32Array.from(ligacoes, (l) => l.para.indice),
    distancia: Float32Array.from(ligacoes, (l) => l.distancia),
    forca: Float32Array.from(ligacoes, (l) => l.forca),
    pesoDe: Float32Array.from(
      ligacoes,
      (l) => l.para.grau / (l.de.grau + l.para.grau || 1),
    ),
    pesoPara: Float32Array.from(
      ligacoes,
      (l) => l.de.grau / (l.de.grau + l.para.grau || 1),
    ),
  };
  return { nos, porId, ligacoes, vizinhos, raiz, fisica, fisicaLigacoes };
}

// Um passo de física: repulsão local por grade espacial (só
// vizinho perto empurra; longe quem manda é mola + âncora do
// cluster), molas das ligações e âncora fraca na posição
// inicial pra repo não fugir do setor dele. Tudo em arrays
// tipados — é a física leve que segura 934 nós sem biblioteca.
/**
 * @param {LayoutGrafo} layout
 * @param {number} alfa
 */
function passoFisicaGrafo(layout, alfa) {
  const f = layout.fisica;
  const total = layout.nos.length;
  for (let i = 0; i < total; i++) {
    const no = layout.nos[i];
    f.fixo[i] = no.fixoX !== null ? 1 : 0;
    if (f.fixo[i]) {
      f.x[i] = no.fixoX ?? 0;
      f.y[i] = no.fixoY ?? 0;
      f.vx[i] = 0;
      f.vy[i] = 0;
    }
  }

  const celulaGrade = 64;
  const grade = new Map();
  for (let i = 0; i < total; i++) {
    const chave =
      (Math.floor(f.x[i] / celulaGrade) + 512) * 4096 +
      (Math.floor(f.y[i] / celulaGrade) + 512);
    let lista = grade.get(chave);
    if (!lista) {
      lista = [];
      grade.set(chave, lista);
    }
    lista.push(i);
  }
  for (let i = 0; i < total; i++) {
    const gx = Math.floor(f.x[i] / celulaGrade);
    const gy = Math.floor(f.y[i] / celulaGrade);
    for (let ix = gx - 1; ix <= gx + 1; ix++) {
      for (let iy = gy - 1; iy <= gy + 1; iy++) {
        const lista = grade.get((ix + 512) * 4096 + (iy + 512));
        if (!lista) continue;
        for (let t = 0; t < lista.length; t++) {
          const j = lista[t];
          if (j <= i) continue;
          const dx = f.x[j] - f.x[i];
          const dy = f.y[j] - f.y[i];
          const dist2 = dx * dx + dy * dy;
          if (dist2 > 100 * 100) continue;
          const forca =
            (f.raizCarga[i] * f.raizCarga[j] * alfa) / Math.max(dist2, 90);
          f.vx[i] -= dx * forca;
          f.vy[i] -= dy * forca;
          f.vx[j] += dx * forca;
          f.vy[j] += dy * forca;
          // Colisão no mesmo par: bolha não fica por cima da outra.
          const minimo = f.raio[i] + f.raio[j] + 5;
          if (dist2 < minimo * minimo) {
            const dist = Math.sqrt(dist2);
            if (dist < 0.01) {
              const angulo = hashGrafo(`${i}:${j}`) * Math.PI;
              const ux = Math.cos(angulo) * minimo * 0.5;
              const uy = Math.sin(angulo) * minimo * 0.5;
              if (!f.fixo[i]) {
                f.x[i] -= ux;
                f.y[i] -= uy;
              }
              if (!f.fixo[j]) {
                f.x[j] += ux;
                f.y[j] += uy;
              }
            } else {
              const empurrao = ((minimo - dist) / dist) * 0.5;
              if (!f.fixo[i]) {
                f.x[i] -= dx * empurrao;
                f.y[i] -= dy * empurrao;
              }
              if (!f.fixo[j]) {
                f.x[j] += dx * empurrao;
                f.y[j] += dy * empurrao;
              }
            }
          }
        }
      }
    }
  }

  const lig = layout.fisicaLigacoes;
  for (let l = 0; l < lig.de.length; l++) {
    const de = lig.de[l];
    const para = lig.para[l];
    const dx = f.x[para] - f.x[de];
    const dy = f.y[para] - f.y[de];
    const dist = Math.max(1, Math.hypot(dx, dy));
    const diferenca = ((dist - lig.distancia[l]) / dist) * lig.forca[l] * alfa;
    f.vx[de] += dx * diferenca * lig.pesoDe[l];
    f.vy[de] += dy * diferenca * lig.pesoDe[l];
    f.vx[para] -= dx * diferenca * lig.pesoPara[l];
    f.vy[para] -= dy * diferenca * lig.pesoPara[l];
  }

  for (let i = 0; i < total; i++) {
    if (f.fixo[i]) continue;
    f.vx[i] += (f.ancoraX[i] - f.x[i]) * f.ancoraForca[i] * alfa;
    f.vy[i] += (f.ancoraY[i] - f.y[i]) * f.ancoraForca[i] * alfa;
    f.vx[i] *= 0.62;
    f.vy[i] *= 0.62;
    const velocidade = Math.hypot(f.vx[i], f.vy[i]);
    if (velocidade > 22) {
      f.vx[i] = (f.vx[i] / velocidade) * 22;
      f.vy[i] = (f.vy[i] / velocidade) * 22;
    }
    f.x[i] += f.vx[i];
    f.y[i] += f.vy[i];
  }

  for (let i = 0; i < total; i++) {
    layout.nos[i].x = f.x[i];
    layout.nos[i].y = f.y[i];
    layout.nos[i].vx = f.vx[i];
    layout.nos[i].vy = f.vy[i];
  }
}

/**
 * @param {NoGrafo[]} nos
 * @param {number} [margem]
 * @param {number} [kMaximo]
 * @returns {VistaGrafo}
 */
function enquadrarNosGrafo(nos, margem = 76, kMaximo = 5.5) {
  if (!nos.length) return { k: 1, x: 0, y: 0 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const no of nos) {
    minX = Math.min(minX, no.x - no.raio);
    minY = Math.min(minY, no.y - no.raio);
    maxX = Math.max(maxX, no.x + no.raio);
    maxY = Math.max(maxY, no.y + no.raio);
  }
  const largura = Math.max(60, maxX - minX);
  const altura = Math.max(60, maxY - minY);
  const k = Math.min(
    kMaximo,
    Math.max(
      0.16,
      Math.min(900 / (largura + margem * 2), 560 / (altura + margem * 2)),
    ),
  );
  return {
    k,
    x: 450 - k * ((minX + maxX) / 2),
    y: 280 - k * ((minY + maxY) / 2),
  };
}
// [grafo-fisica:fim]

const grafoSvg = exigirElemento(
  /** @type {SVGSVGElement | null} */ (document.getElementById("grafo-svg")),
  "#grafo-svg",
);
/** @type {DadosGrafo | null} */
let grafoDados = null;
/** @type {LayoutGrafo | null} */
let grafoLayout = null;
/** @type {{ [id: string]: NoGrafoBruto }} */
let grafoPorId = {};
/** @type {{ [id: string]: string }} */
const grafoIdsAntigos = {
  bot: "vectora-bot",
  make: "vectora",
  bau: "bau-de-berries",
  // brunosrz.com saiu do grafo; quem estava nele cai no ZyrisEngine.
  "brunosrz-com": "zyris",
};
/** @type {string | null} */
let noSelecionado = grafoIdsAntigos[estado.grafoNo ?? ""] ?? estado.grafoNo;
/** @type {string | null} */
let grafoFocoId = estado.grafoFoco;
let grafoVista = { ...estado.grafoVista };
let grafoIniciado = false;
let grafoCarregando = false;
let grafoErro = false;
/** @type {string | null} */
let grafoPendente = null;
/** @type {EntradaHistoricoGrafo[]} */
let grafoHistorico = [];
/** @type {string | null} */
let grafoHoverId = null;
let grafoAlfa = 0;
/** @type {number | null} */
let grafoQuadroFisica = null;
/** @type {number | null} */
let grafoAnimacaoCamera = null;
/** @type {Map<string, HTMLElement>} */
const grafoElementosNo = new Map();
/** @type {{ ligacao: LigacaoGrafo, el: HTMLElement }[]} */
let grafoElementosAresta = [];
const grafoCoresRepo = [
  "#3399ff",
  "#a78bfa",
  "#fbbf24",
  "#34d399",
  "#f472b6",
  "#22d3ee",
  "#fb923c",
  "#94a3b8",
];

/** @param {unknown} s */
const escGrafo = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function salvarGrafo() {
  estado.grafoNo = noSelecionado;
  estado.grafoFoco = grafoFocoId;
  estado.grafoVista = { ...grafoVista };
  estado.grafoCameraVersao = 2;
  salvarEstadoAgendado();
}

/** @param {string} tipo */
function rotuloTipoGrafo(tipo) {
  /** @type {{ [tipo: string]: string[] }} */
  const rotulos = {
    hub: ["ecossistema", "ecosystem"],
    repo: ["repositório", "repository"],
    area: ["área", "area"],
    app: ["app", "app"],
    pacote: ["pacote", "package"],
    crate: ["crate", "crate"],
    lab: ["labs", "labs"],
    binding: ["binding", "binding"],
    modulo: ["módulo", "module"],
    pagina: ["página", "page"],
  };
  const par = rotulos[tipo] ?? [tipo, tipo];
  return en() ? par[1] : par[0];
}

/** @param {NoGrafoBruto} no */
function descricaoNoGrafo(no) {
  if (no.descricao) return en() ? no.descricao.en : no.descricao.pt;
  const linguagens = no.linguagens.map((l) => l.nome).join(", ");
  if (en()) {
    return `${rotuloTipoGrafo(no.tipo)} at ${no.caminho || no.nome}, with ${no.arquivos} code files${linguagens ? ` (${linguagens})` : ""}${no.filhos.length ? ` and ${no.filhos.length} items inside` : ""}.`;
  }
  return `${rotuloTipoGrafo(no.tipo)} em ${no.caminho || no.nome}, com ${no.arquivos} arquivos de código${linguagens ? ` (${linguagens})` : ""}${no.filhos.length ? ` e ${no.filhos.length} itens dentro` : ""}.`;
}

/** @param {string | null} id @returns {NoGrafoBruto[]} */
function ancestraisGrafo(id) {
  /** @type {NoGrafoBruto[]} */
  const caminho = [];
  let atual = id ? grafoPorId[id] : null;
  while (atual) {
    caminho.unshift(atual);
    atual = atual.pai ? grafoPorId[atual.pai] : null;
  }
  return caminho;
}

function aplicarVistaGrafo() {
  const mundo = grafoSvg.querySelector("#grafo-mundo");
  if (mundo) {
    mundo.setAttribute(
      "transform",
      `translate(${grafoVista.x} ${grafoVista.y}) scale(${grafoVista.k})`,
    );
  }
  exigirElemento(
    document.getElementById("grafo-zoom-nivel"),
    "#grafo-zoom-nivel",
  ).textContent = `${Math.round(grafoVista.k * 100)}%`;
  // Rótulo aparece por nível de zoom, como no Obsidian: repo
  // sempre, módulo profundo só quando a câmera chega perto.
  const nivel =
    grafoVista.k < 0.72
      ? 1
      : grafoVista.k < 1.25
        ? 2
        : grafoVista.k < 2
          ? 3
          : grafoVista.k < 3.1
            ? 4
            : 5;
  grafoSvg.dataset.rotulos = String(nivel);
  grafoSvg.style.setProperty(
    "--grafo-fonte",
    `${10.5 / grafoVista.k ** 0.72}px`,
  );
  grafoSvg.style.setProperty(
    "--grafo-linha",
    `${1.1 / Math.sqrt(grafoVista.k)}px`,
  );
}

function cancelarCameraGrafo() {
  if (grafoAnimacaoCamera) cancelAnimationFrame(grafoAnimacaoCamera);
  grafoAnimacaoCamera = null;
}

/**
 * @param {VistaGrafo} destino
 * @param {number} [duracao]
 */
function animarCameraGrafo(destino, duracao = 780) {
  cancelarCameraGrafo();
  const inicio = { ...grafoVista };
  if (duracao <= 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    grafoVista = { ...destino };
    aplicarVistaGrafo();
    salvarGrafo();
    return;
  }
  const comeco = performance.now();
  /** @param {number} agora */
  const quadro = (agora) => {
    const t = Math.min(1, (agora - comeco) / duracao);
    const suave = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    grafoVista = {
      k: inicio.k + (destino.k - inicio.k) * suave,
      x: inicio.x + (destino.x - inicio.x) * suave,
      y: inicio.y + (destino.y - inicio.y) * suave,
    };
    aplicarVistaGrafo();
    if (t < 1) {
      grafoAnimacaoCamera = requestAnimationFrame(quadro);
    } else {
      grafoAnimacaoCamera = null;
      salvarGrafo();
    }
  };
  grafoAnimacaoCamera = requestAnimationFrame(quadro);
}

/**
 * @param {number} fator
 * @param {number} [cx]
 * @param {number} [cy]
 * @param {boolean} [animar]
 */
function zoomGrafo(fator, cx = 450, cy = 280, animar = false) {
  const kNovo = Math.min(8, Math.max(0.16, grafoVista.k * fator));
  const razao = kNovo / grafoVista.k;
  const destino = {
    k: kNovo,
    x: cx - (cx - grafoVista.x) * razao,
    y: cy - (cy - grafoVista.y) * razao,
  };
  if (animar) {
    animarCameraGrafo(destino, 420);
  } else {
    cancelarCameraGrafo();
    grafoVista = destino;
    aplicarVistaGrafo();
    salvarGrafo();
  }
}

/**
 * @param {string} id
 * @param {boolean} [animar]
 */
function enquadrarNoGrafo(id, animar = true) {
  if (!grafoLayout) return;
  const layout = grafoLayout;
  const no = layout.porId.get(id);
  if (!no) return;
  grafoFocoId = id;
  if (no.profundidade === 0) {
    animarCameraGrafo(enquadrarNosGrafo(layout.nos, 34, 1.1), animar ? 780 : 0);
    return;
  }
  const ids = new Set([id, ...(layout.vizinhos.get(id) ?? [])]);
  const alvos = [...ids]
    .map((alvo) => layout.porId.get(alvo))
    .filter((alvo) => alvo !== undefined);
  const kMaximo =
    [1.1, 1.2, 1.9, 2.7, 3.8, 4.8][Math.min(no.profundidade, 5)] ?? 4.8;
  animarCameraGrafo(enquadrarNosGrafo(alvos, 92, kMaximo), animar ? 780 : 0);
}

// Caminho inteiro do nó até a raiz (brunosrz no centro): os nós
// ancestrais e cada trecho pai→filho da cadeia. O destaque do
// hover/seleção acende a linha em todo o caminho, não só no
// primeiro trecho até o vizinho direto.
/** @param {string | null} id */
function caminhoAteRaizGrafo(id) {
  const nos = new Set();
  const trechos = new Set();
  let atual = id ? grafoPorId[id] : null;
  while (atual) {
    nos.add(atual.id);
    if (atual.pai) trechos.add(`${atual.pai}>${atual.id}`);
    atual = atual.pai ? grafoPorId[atual.pai] : null;
  }
  return { nos, trechos };
}

function atualizarDestaqueGrafo() {
  if (!grafoLayout) return;
  const caminhoSelecionado = caminhoAteRaizGrafo(noSelecionado);
  const caminhoHover = caminhoAteRaizGrafo(grafoHoverId);
  const vizinhosSelecionado = new Set([
    ...(grafoLayout.vizinhos.get(noSelecionado ?? "") ?? []),
    ...caminhoSelecionado.nos,
  ]);
  const vizinhosHover = new Set([
    ...(grafoHoverId ? (grafoLayout.vizinhos.get(grafoHoverId) ?? []) : []),
    ...caminhoHover.nos,
  ]);
  grafoSvg.classList.toggle("tem-hover", Boolean(grafoHoverId));
  for (const [id, el] of grafoElementosNo) {
    el.classList.toggle("selecionado", id === noSelecionado);
    el.classList.toggle("vizinho", vizinhosSelecionado.has(id));
    el.classList.toggle("hover", id === grafoHoverId);
    el.classList.toggle("vizinho-hover", vizinhosHover.has(id));
    el.setAttribute("tabindex", id === noSelecionado ? "0" : "-1");
  }
  for (const { ligacao, el } of grafoElementosAresta) {
    const trecho = `${ligacao.de.id}>${ligacao.para.id}`;
    const trechoInvertido = `${ligacao.para.id}>${ligacao.de.id}`;
    const ligadaSelecao =
      ligacao.de.id === noSelecionado ||
      ligacao.para.id === noSelecionado ||
      caminhoSelecionado.trechos.has(trecho) ||
      caminhoSelecionado.trechos.has(trechoInvertido);
    const ligadaHover =
      grafoHoverId &&
      (ligacao.de.id === grafoHoverId ||
        ligacao.para.id === grafoHoverId ||
        caminhoHover.trechos.has(trecho) ||
        caminhoHover.trechos.has(trechoInvertido));
    el.classList.toggle("ligada", Boolean(ligadaSelecao));
    el.classList.toggle("ligada-hover", Boolean(ligadaHover));
  }
}

/**
 * @param {string} id
 * @param {{ zoom?: boolean, historico?: boolean, animar?: boolean }} [opcoes]
 */
function selecionarNoGrafo(
  id,
  { zoom = true, historico = true, animar = true } = {},
) {
  if (!grafoLayout?.porId.has(id)) return;
  if (historico && id !== noSelecionado) {
    grafoHistorico.push({
      no: noSelecionado,
      foco: grafoFocoId,
      vista: { ...grafoVista },
    });
    grafoHistorico = grafoHistorico.slice(-50);
  }
  noSelecionado = id;
  grafoFocoId = id;
  atualizarDestaqueGrafo();
  desenharTrilhaGrafo();
  detalheGrafo();
  if (zoom) enquadrarNoGrafo(id, animar);
  salvarGrafo();
}

function voltarGrafo() {
  const anterior = grafoHistorico.pop();
  if (anterior && grafoLayout?.porId.has(anterior.no ?? "")) {
    noSelecionado = anterior.no;
    grafoFocoId = anterior.foco;
    atualizarDestaqueGrafo();
    desenharTrilhaGrafo();
    detalheGrafo();
    animarCameraGrafo(anterior.vista);
    salvarGrafo();
    return;
  }
  const pai = grafoPorId[noSelecionado ?? ""]?.pai;
  if (pai) selecionarNoGrafo(pai, { historico: false });
  else if (grafoLayout) enquadrarNoGrafo(grafoLayout.raiz.id);
}

function desenharTrilhaGrafo() {
  const trilha = exigirElemento(
    document.getElementById("grafo-trilha"),
    "#grafo-trilha",
  );
  const caminho = ancestraisGrafo(noSelecionado);
  trilha.innerHTML = caminho
    .map(
      (no, i) =>
        `${i ? '<span class="separador">›</span>' : ""}<button data-trilha="${escGrafo(no.id)}" class="${no.id === noSelecionado ? "atual" : ""}">${escGrafo(no.nome)}</button>`,
    )
    .join("");
  for (const botao of /** @type {NodeListOf<HTMLElement>} */ (
    trilha.querySelectorAll("[data-trilha]")
  )) {
    botao.addEventListener("click", () =>
      selecionarNoGrafo(/** @type {string} */ (botao.dataset.trilha)),
    );
  }
  const voltar = exigirElemento(
    /** @type {HTMLButtonElement | null} */ (
      document.getElementById("grafo-voltar")
    ),
    "#grafo-voltar",
  );
  voltar.disabled =
    !grafoHistorico.length && !grafoPorId[noSelecionado ?? ""]?.pai;
  voltar.textContent = en() ? "← Back" : "← Voltar";
  exigirElemento(
    document.getElementById("grafo-centralizar"),
    "#grafo-centralizar",
  ).textContent = en() ? "Fit all" : "Ver tudo";
  const busca = exigirElemento(
    /** @type {HTMLInputElement | null} */ (
      document.getElementById("grafo-busca")
    ),
    "#grafo-busca",
  );
  busca.placeholder = en() ? "Search the graph" : "Buscar no grafo";
  busca.setAttribute("aria-label", busca.placeholder);
}

function detalheGrafo() {
  const detalhe = exigirElemento(
    document.getElementById("grafo-detalhe"),
    "#grafo-detalhe",
  );
  const no = grafoPorId[noSelecionado ?? ""];
  if (!no || !grafoDados) return;
  const deps = grafoDados.arestas
    .filter((a) => a.de === no.id && grafoPorId[a.para])
    .map((a) => grafoPorId[a.para]);
  const dependentes = grafoDados.arestas
    .filter((a) => a.para === no.id && grafoPorId[a.de])
    .map((a) => grafoPorId[a.de]);
  /** @param {NoGrafoBruto[]} lista */
  const chips = (lista) =>
    lista
      .map(
        (item) =>
          `<button data-chip="${escGrafo(item.id)}">${escGrafo(item.nome)}</button>`,
      )
      .join("");
  const meta = [
    no.caminho
      ? [en() ? "path" : "caminho", `<code>${escGrafo(no.caminho)}</code>`]
      : null,
    no.pacote
      ? [en() ? "package" : "pacote", `<code>${escGrafo(no.pacote)}</code>`]
      : null,
    [en() ? "code files" : "arquivos de código", String(no.arquivos)],
    no.linguagens.length
      ? [
          en() ? "languages" : "linguagens",
          no.linguagens
            .map((l) => `${escGrafo(l.nome)} (${l.arquivos})`)
            .join(", "),
        ]
      : null,
    no.filhos.length
      ? [
          en() ? "inside" : "dentro",
          `${no.filhos.length} ${en() ? "items" : "itens"}`,
        ]
      : null,
  ].filter((item) => item !== null);
  detalhe.innerHTML = `
    <span class="grafo-tipo">${escGrafo(rotuloTipoGrafo(no.tipo))}</span>
    <h3>${escGrafo(no.nome)}</h3>
    <p>${escGrafo(descricaoNoGrafo(no))}</p>
    ${
      no.ausente
        ? `<p>${en() ? "Clone was not on the machine when the graph was generated, so this node has no inside yet. Run tools/gerar-grafo.py with the clone present to fill it." : "O clone não estava na máquina quando o grafo foi gerado, então este nó ainda não tem dentro. Rode tools/gerar-grafo.py com o clone presente pra preencher."}</p>`
        : ""
    }
    <dl class="grafo-meta">
      ${meta.map(([termo, valor]) => `<div><dt>${termo}</dt><dd>${valor}</dd></div>`).join("")}
    </dl>
    ${
      no.filhos.length
        ? `<p class="pg-rotulo">${en() ? "Inside" : "Dentro"}</p><div class="grafo-filhos">${chips(no.filhos.map((id) => grafoPorId[id]).filter(Boolean))}</div>`
        : ""
    }
    ${
      deps.length
        ? `<p class="pg-rotulo">${en() ? "Depends on" : "Depende de"}</p><div class="grafo-filhos">${chips(deps)}</div>`
        : ""
    }
    ${
      dependentes.length
        ? `<p class="pg-rotulo">${en() ? "Used by" : "Usado por"}</p><div class="grafo-filhos">${chips(dependentes)}</div>`
        : ""
    }
    <div class="grafo-acoes">
      <button class="pg-acao" data-zoom-no="${escGrafo(no.id)}">${en() ? "Zoom here" : "Dar zoom aqui"} →</button>
      <a href="${escGrafo(no.link)}" target="_blank" rel="noreferrer">${en() ? "View on GitHub" : "Ver no GitHub"} →</a>
    </div>`;
  for (const chip of /** @type {NodeListOf<HTMLElement>} */ (
    detalhe.querySelectorAll("[data-chip]")
  )) {
    chip.addEventListener("click", () =>
      selecionarNoGrafo(/** @type {string} */ (chip.dataset.chip)),
    );
  }
  detalhe
    .querySelector("[data-zoom-no]")
    ?.addEventListener("click", () => enquadrarNoGrafo(no.id));
}

function textosGrafo() {
  if (!grafoDados || !grafoLayout) return;
  exigirElemento(
    document.getElementById("grafo-meta"),
    "#grafo-meta",
  ).textContent = en()
    ? `${grafoDados.nos.length} nodes · ${grafoLayout.ligacoes.length} links · real data`
    : `${grafoDados.nos.length} nós · ${grafoLayout.ligacoes.length} ligações · dados reais`;
  exigirElemento(
    document.getElementById("grafo-status"),
    "#grafo-status",
  ).textContent = en()
    ? `Generated ${grafoDados.geradoEm} from local clones (tools/gerar-grafo.py). Every node on one screen: click and the camera zooms to it and its neighbors; drag a node or the background, wheel zooms, Esc goes back.`
    : `Gerado em ${grafoDados.geradoEm} dos clones locais (tools/gerar-grafo.py). Todos os nós na mesma tela: clique e a câmera dá zoom nele e nos vizinhos; arraste um nó ou o fundo, roda dá zoom, Esc volta.`;
}

function posicionarGrafo() {
  if (!grafoLayout) return;
  for (const { ligacao, el } of grafoElementosAresta) {
    el.setAttribute("x1", ligacao.de.x.toFixed(1));
    el.setAttribute("y1", ligacao.de.y.toFixed(1));
    el.setAttribute("x2", ligacao.para.x.toFixed(1));
    el.setAttribute("y2", ligacao.para.y.toFixed(1));
  }
  for (const no of grafoLayout.nos) {
    grafoElementosNo
      .get(no.id)
      ?.setAttribute(
        "transform",
        `translate(${no.x.toFixed(1)} ${no.y.toFixed(1)})`,
      );
  }
}

function aquecerFisicaGrafo(alfa = 0.24) {
  grafoAlfa = Math.max(grafoAlfa, alfa);
  // Reduced-motion: assenta a física síncrono, mesma sequência de
  // passos — layout final determinístico, sem depender de frames.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches && grafoLayout) {
    while (grafoAlfa > 0.004) {
      passoFisicaGrafo(grafoLayout, grafoAlfa);
      grafoAlfa *= 0.965;
    }
    grafoAlfa = 0;
    posicionarGrafo();
    return;
  }
  if (grafoQuadroFisica || !grafoLayout) return;
  const quadro = () => {
    grafoQuadroFisica = null;
    if (!grafoLayout || estado.aba !== "grafo") return;
    passoFisicaGrafo(grafoLayout, grafoAlfa);
    posicionarGrafo();
    grafoAlfa *= 0.965;
    if (grafoAlfa > 0.004) {
      grafoQuadroFisica = requestAnimationFrame(quadro);
    } else {
      grafoAlfa = 0;
    }
  };
  grafoQuadroFisica = requestAnimationFrame(quadro);
}

function montarGrafo() {
  if (!grafoLayout) return;
  const repos = grafoLayout.raiz.filhos;
  /** @param {NoGrafo} no */
  const corDoNo = (no) => {
    if (no.profundidade === 0) return "#3399ff";
    const indice = Math.max(0, repos.indexOf(no.repo));
    return grafoCoresRepo[indice % grafoCoresRepo.length];
  };
  const arestas = grafoLayout.ligacoes
    .map(
      (ligacao, i) =>
        `<line data-aresta="${i}" class="${escGrafo(ligacao.tipo)}"></line>`,
    )
    .join("");
  const nos = grafoLayout.nos
    .map((no) => {
      const rotulo = no.nome.length > 24 ? `${no.nome.slice(0, 23)}…` : no.nome;
      return `
      <g class="no profundidade-${Math.min(no.profundidade, 5)}${no.tipo === "repo" ? " repo" : ""}${no.profundidade === 0 ? " centro" : ""}"
         data-no="${escGrafo(no.id)}" tabindex="-1" role="button"
         style="--cor-no:${corDoNo(no)}"
         aria-label="${escGrafo(no.nome)}">
        <title>${escGrafo(no.nome)}${no.caminho ? ` — ${escGrafo(no.caminho)}` : ""}</title>
        <circle r="${no.raio.toFixed(1)}"></circle>
        <text y="${(no.raio + 15).toFixed(1)}">${escGrafo(rotulo)}</text>
      </g>`;
    })
    .join("");
  grafoSvg.innerHTML = `<g id="grafo-mundo"><g id="grafo-arestas">${arestas}</g><g id="grafo-nos">${nos}</g></g>`;
  grafoElementosNo.clear();
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (
    grafoSvg.querySelectorAll("[data-no]")
  )) {
    if (el.dataset.no) grafoElementosNo.set(el.dataset.no, el);
  }
  const layoutMontado = grafoLayout;
  grafoElementosAresta = [
    .../** @type {NodeListOf<HTMLElement>} */ (
      grafoSvg.querySelectorAll("[data-aresta]")
    ),
  ].map((el) => ({
    ligacao: layoutMontado.ligacoes[Number(el.dataset.aresta)],
    el,
  }));
  // Busca nasce dos nós reais, não de lista estática no markup.
  exigirElemento(
    document.getElementById("grafo-busca-lista"),
    "#grafo-busca-lista",
  ).innerHTML = grafoLayout.nos
    .map(
      (no) =>
        `<option value="${escGrafo(`${no.nome} — ${no.id}`)}">${escGrafo(`${no.nome} — ${no.id}`)}</option>`,
    )
    .join("");
  posicionarGrafo();
  aplicarVistaGrafo();
  atualizarDestaqueGrafo();
  desenharTrilhaGrafo();
  detalheGrafo();
  textosGrafo();
}

// Sem grafo montado (carregando ou erro): texto neutro no centro
// do SVG e no painel. Nada de sistema solar de reserva.
function estadoVazioGrafo() {
  const vazio = document.getElementById("grafo-vazio");
  if (vazio) {
    vazio.textContent = grafoErro
      ? en()
        ? "grafo.json did not load — no graph to show."
        : "grafo.json não carregou — sem grafo pra mostrar."
      : en()
        ? "Loading graph…"
        : "Carregando grafo…";
  }
  exigirElemento(
    document.getElementById("grafo-detalhe"),
    "#grafo-detalhe",
  ).innerHTML = grafoErro
    ? `<h3>${en() ? "Graph unavailable" : "Grafo indisponível"}</h3>
       <p>${
         en()
           ? "grafo.json did not load (serve the folder over HTTP). Without it there is no graph to show — no fallback, no invented nodes."
           : "O grafo.json não carregou (sirva a pasta via HTTP). Sem ele não há grafo pra mostrar — sem reserva, sem nó inventado."
       }</p>`
    : `<h3>${en() ? "Loading graph…" : "Carregando grafo…"}</h3>
       <p>${
         en()
           ? "Fetching grafo.json with the real nodes from the local clones."
           : "Buscando o grafo.json com os nós reais dos clones locais."
       }</p>`;
}

// Nome que aplicarIdioma já chama: só retraduz trilha, painel e
// textos — o grafo montado e a física não nascem de novo.
function desenharDetalheGrafo() {
  if (!grafoLayout) {
    estadoVazioGrafo();
    return;
  }
  desenharTrilhaGrafo();
  detalheGrafo();
  textosGrafo();
}

function iniciarGrafo() {
  if (grafoIniciado || grafoCarregando) return;
  grafoCarregando = true;
  fetch("grafo.json")
    .then((resposta) => {
      if (!resposta.ok) throw new Error(String(resposta.status));
      return resposta.json();
    })
    .then((dados) => {
      if (!dados || !Array.isArray(dados.nos) || !dados.nos.length) {
        throw new Error("grafo vazio");
      }
      const dadosGrafo = /** @type {DadosGrafo} */ (dados);
      grafoDados = dadosGrafo;
      grafoPorId = Object.fromEntries(dadosGrafo.nos.map((no) => [no.id, no]));
      grafoLayout = criarLayoutGrafo(dadosGrafo);
      // Assenta a física antes da primeira pintura do grafo:
      // ele já nasce montadinho, e continua respirando um pouco
      // na tela até parar, como o Obsidian.
      for (let i = 0; i < 150; i++) {
        passoFisicaGrafo(grafoLayout, 0.55 * 0.002 ** (i / 150));
      }
      if (!grafoLayout.porId.has(noSelecionado ?? "")) {
        noSelecionado =
          grafoPendente && grafoLayout.porId.has(grafoPendente)
            ? grafoPendente
            : grafoLayout.raiz.id;
      }
      if (!grafoLayout.porId.has(grafoFocoId ?? ""))
        grafoFocoId = noSelecionado;
      grafoIniciado = true;
      montarGrafo();
      if (grafoPendente && grafoLayout.porId.has(grafoPendente)) {
        selecionarNoGrafo(grafoPendente, { historico: false });
      } else if (
        estado.grafoCameraVersao === 2 &&
        (estado.grafoVista.k !== 1 ||
          estado.grafoVista.x !== 0 ||
          estado.grafoVista.y !== 0)
      ) {
        // Vista salva da câmera nova: volta exatamente nela.
        grafoVista = { ...estado.grafoVista };
        aplicarVistaGrafo();
        salvarGrafo();
      } else {
        enquadrarNoGrafo(noSelecionado ?? "", false);
        salvarGrafo();
      }
      grafoPendente = null;
      aquecerFisicaGrafo(0.16);
    })
    .catch(() => {
      grafoErro = true;
      estadoVazioGrafo();
      exigirElemento(
        document.getElementById("grafo-status"),
        "#grafo-status",
      ).textContent = en()
        ? "grafo.json did not load (serve the folder over HTTP); without it there is no graph to show."
        : "grafo.json não carregou (sirva a pasta via HTTP); sem ele, não há grafo pra mostrar.";
    })
    .finally(() => {
      grafoCarregando = false;
    });
}

exigirElemento(
  document.getElementById("grafo-voltar"),
  "#grafo-voltar",
).addEventListener("click", voltarGrafo);
exigirElemento(
  document.getElementById("grafo-zoom-mais"),
  "#grafo-zoom-mais",
).addEventListener("click", () => zoomGrafo(1.3, 450, 280, true));
exigirElemento(
  document.getElementById("grafo-zoom-menos"),
  "#grafo-zoom-menos",
).addEventListener("click", () => zoomGrafo(1 / 1.3, 450, 280, true));
exigirElemento(
  document.getElementById("grafo-centralizar"),
  "#grafo-centralizar",
).addEventListener("click", () => {
  if (!grafoLayout) {
    iniciarGrafo();
    return;
  }
  grafoHistorico.push({
    no: noSelecionado,
    foco: grafoFocoId,
    vista: { ...grafoVista },
  });
  enquadrarNoGrafo(grafoLayout.raiz.id);
  desenharTrilhaGrafo();
  salvarGrafo();
});
const buscaGrafo = exigirElemento(
  /** @type {HTMLInputElement | null} */ (
    document.getElementById("grafo-busca")
  ),
  "#grafo-busca",
);
buscaGrafo.addEventListener("change", () => {
  const valor = buscaGrafo.value;
  if (!grafoLayout) {
    grafoPendente = valor.includes(" — ")
      ? (valor.split(" — ").pop() ?? null)
      : null;
    iniciarGrafo();
    buscaGrafo.value = "";
    return;
  }
  const id = valor.includes(" — ")
    ? (valor.split(" — ").pop() ?? valor)
    : valor;
  const no =
    grafoPorId[id] ??
    Object.values(grafoPorId).find(
      (n) => n.nome.toLowerCase() === valor.trim().toLowerCase(),
    );
  if (!no) return;
  buscaGrafo.value = "";
  selecionarNoGrafo(no.id);
});
grafoSvg.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    voltarGrafo();
    return;
  }
  const el = /** @type {HTMLElement | null} */ (
    e.target instanceof Element ? e.target.closest("[data-no]") : null
  );
  if (el && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    selecionarNoGrafo(/** @type {string} */ (el.dataset.no));
  }
});
grafoSvg.addEventListener("pointerover", (e) => {
  const el = /** @type {HTMLElement | null} */ (
    e.target instanceof Element ? e.target.closest("[data-no]") : null
  );
  const id = el?.dataset.no ?? null;
  if (id !== grafoHoverId) {
    grafoHoverId = id;
    atualizarDestaqueGrafo();
  }
});
grafoSvg.addEventListener("pointerleave", () => {
  grafoHoverId = null;
  atualizarDestaqueGrafo();
});
grafoSvg.addEventListener(
  "wheel",
  (e) => {
    if (!grafoLayout) return;
    e.preventDefault();
    const caixa = grafoSvg.getBoundingClientRect();
    const px = ((e.clientX - caixa.left) / caixa.width) * 900;
    const py = ((e.clientY - caixa.top) / caixa.height) * 560;
    zoomGrafo(Math.exp(-e.deltaY * 0.0015), px, py);
  },
  { passive: false },
);

// Arrastar: nó puxa o nó (e a física responde), fundo move a
// câmera, dois dedos dão pinch. Clique sem arrastar seleciona
// e a câmera voa até o nó e os vizinhos.
/** @type {Map<number, { x: number, y: number }>} */
const grafoPonteiros = new Map();
/** @type {ArrastoGrafo | null} */
let grafoArrasto = null;
/** @type {PinchGrafo | null} */
let grafoPinch = null;
grafoSvg.addEventListener("pointerdown", (e) => {
  grafoSvg.setPointerCapture?.(e.pointerId);
  grafoPonteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (grafoPonteiros.size === 2) {
    const [a, b] = [...grafoPonteiros.values()];
    grafoPinch = {
      distancia: Math.hypot(a.x - b.x, a.y - b.y),
      vista: { ...grafoVista },
      centro: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    };
    grafoArrasto = null;
    return;
  }
  const el = /** @type {HTMLElement | null} */ (
    e.target instanceof Element ? e.target.closest("[data-no]") : null
  );
  grafoArrasto = {
    x: e.clientX,
    y: e.clientY,
    vista: { ...grafoVista },
    moveu: false,
    noId: el?.dataset.no ?? null,
    noX: el
      ? grafoLayout?.porId.get(/** @type {string} */ (el.dataset.no))?.x
      : null,
    noY: el
      ? grafoLayout?.porId.get(/** @type {string} */ (el.dataset.no))?.y
      : null,
  };
});
grafoSvg.addEventListener("pointermove", (e) => {
  if (!grafoPonteiros.has(e.pointerId)) return;
  grafoPonteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const caixa = grafoSvg.getBoundingClientRect();
  if (grafoPinch && grafoPonteiros.size === 2) {
    const [a, b] = [...grafoPonteiros.values()];
    const distancia = Math.hypot(a.x - b.x, a.y - b.y);
    const centro = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const px = ((grafoPinch.centro.x - caixa.left) / caixa.width) * 900;
    const py = ((grafoPinch.centro.y - caixa.top) / caixa.height) * 560;
    const kNovo = Math.min(
      8,
      Math.max(
        0.16,
        grafoPinch.vista.k * (distancia / Math.max(1, grafoPinch.distancia)),
      ),
    );
    const razao = kNovo / grafoPinch.vista.k;
    cancelarCameraGrafo();
    grafoVista = {
      k: kNovo,
      x:
        px -
        (px - grafoPinch.vista.x) * razao +
        ((centro.x - grafoPinch.centro.x) / caixa.width) * 900,
      y:
        py -
        (py - grafoPinch.vista.y) * razao +
        ((centro.y - grafoPinch.centro.y) / caixa.height) * 560,
    };
    aplicarVistaGrafo();
    return;
  }
  if (!grafoArrasto) return;
  const dx = ((e.clientX - grafoArrasto.x) / caixa.width) * 900;
  const dy = ((e.clientY - grafoArrasto.y) / caixa.height) * 560;
  if (Math.abs(dx) + Math.abs(dy) > 4) grafoArrasto.moveu = true;
  if (!grafoArrasto.moveu) return;
  cancelarCameraGrafo();
  const no = grafoArrasto.noId
    ? grafoLayout?.porId.get(grafoArrasto.noId)
    : null;
  if (no && no.profundidade > 0) {
    no.fixoX = (grafoArrasto.noX ?? 0) + dx / grafoVista.k;
    no.fixoY = (grafoArrasto.noY ?? 0) + dy / grafoVista.k;
    posicionarGrafo();
    aquecerFisicaGrafo(0.3);
  } else {
    grafoVista = {
      ...grafoVista,
      x: grafoArrasto.vista.x + dx,
      y: grafoArrasto.vista.y + dy,
    };
    aplicarVistaGrafo();
  }
});
for (const evento of /** @type {("pointerup" | "pointercancel")[]} */ ([
  "pointerup",
  "pointercancel",
])) {
  grafoSvg.addEventListener(evento, (e) => {
    const eraPinch = Boolean(grafoPinch);
    grafoPonteiros.delete(e.pointerId);
    if (grafoPonteiros.size < 2) grafoPinch = null;
    if (eraPinch) {
      salvarGrafo();
      grafoArrasto = null;
      return;
    }
    if (!grafoArrasto) return;
    const arrasto = grafoArrasto;
    grafoArrasto = null;
    if (arrasto.moveu) {
      const no = arrasto.noId ? grafoLayout?.porId.get(arrasto.noId) : null;
      if (no && no.profundidade > 0) {
        no.fixoX = null;
        no.fixoY = null;
        aquecerFisicaGrafo(0.18);
      }
      salvarGrafo();
      return;
    }
    if (arrasto.noId && grafoLayout) selecionarNoGrafo(arrasto.noId);
  });
}

// ---------- playground: markdown simples ----------
// Parser por blocos (título, citação, lista, tabela, código, parágrafo)
// com inline seguro: tudo escapado antes de virar HTML.
/** @param {string} texto @returns {string} */
function renderMarkdown(texto) {
  /** @param {string} s */
  const escapar = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /** @param {string} url */
  const urlSegura = (url) =>
    /^(https?:\/\/|mailto:|#|\/|\.)/i.test(url)
      ? url.replace(/"/g, "%22")
      : "#";
  /** @param {string} s */
  const inline = (s) => {
    /** @type {string[]} */
    const codigos = [];
    const withMarkers = escapar(s)
      .replace(
        /`([^`]+)`/g,
        /** @param {string} _m @param {string} codigo */ (_m, codigo) => {
          codigos.push(codigo);
          return `\u0000${codigos.length - 1}\u0000`;
        },
      )
      .replace(
        /!\[([^\]]*)\]\(([^)\s]+)\)/g,
        /** @param {string} _m @param {string} alt @param {string} url */ (
          _m,
          alt,
          url,
        ) =>
          `<img src="${urlSegura(url)}" alt="${alt.replace(/"/g, "&quot;")}">`,
      )
      .replace(
        /\[([^\]]+)\]\(([^)\s]+)\)/g,
        /** @param {string} _m @param {string} rotulo @param {string} url */ (
          _m,
          rotulo,
          url,
        ) =>
          `<a href="${urlSegura(url)}" target="_blank" rel="noreferrer">${rotulo}</a>`,
      )
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/__([^_]+)__/g, "<strong>$1</strong>")
      .replace(/~~([^~]+)~~/g, "<del>$1</del>")
      .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
      .replace(/(^|\W)_([^_\n]+)_(?=\W|$)/g, "$1<em>$2</em>");
    // Restaura os marcadores \u0000indice\u0000 sem regex com
    // caractere de controle (noControlCharactersInRegex).
    let result = "";
    let rest = withMarkers;
    for (;;) {
      const start = rest.indexOf("\u0000");
      if (start < 0) {
        result += rest;
        break;
      }
      const end = rest.indexOf("\u0000", start + 1);
      if (end < 0) {
        result += rest;
        break;
      }
      const indexText = rest.slice(start + 1, end);
      if (!/^\d+$/.test(indexText)) {
        result += rest.slice(0, start + 1);
        rest = rest.slice(start + 1);
        continue;
      }
      result += `${rest.slice(0, start)}<code>${codigos[Number(indexText)]}</code>`;
      rest = rest.slice(end + 1);
    }
    return result;
  };
  /** @param {string} linha */
  const celulas = (linha) =>
    linha
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((celula) => celula.trim());
  /** @param {string} linha */
  const ehSeparadorTabela = (linha) =>
    linha.includes("-") && celulas(linha).every((c) => /^:?-{3,}:?$/.test(c));

  const linhas = String(texto).replace(/\r\n?/g, "\n").split("\n");
  const html = [];
  let i = 0;
  while (i < linhas.length) {
    const linha = linhas[i];
    if (!linha.trim()) {
      i += 1;
      continue;
    }
    const cerca = linha.match(/^```(\S*)\s*$/);
    if (cerca) {
      const codigo = [];
      i += 1;
      while (i < linhas.length && !/^```\s*$/.test(linhas[i])) {
        codigo.push(linhas[i]);
        i += 1;
      }
      i += 1; // cerca de fechamento (ou fim do texto)
      const classe = cerca[1] ? ` class="language-${escapar(cerca[1])}"` : "";
      html.push(
        `<pre><code${classe}>${escapar(codigo.join("\n"))}</code></pre>`,
      );
      continue;
    }
    const titulo = linha.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (titulo) {
      const nivel = titulo[1].length;
      html.push(`<h${nivel}>${inline(titulo[2])}</h${nivel}>`);
      i += 1;
      continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(linha)) {
      html.push("<hr>");
      i += 1;
      continue;
    }
    if (/^\s*>/.test(linha)) {
      const citacao = [];
      while (i < linhas.length && /^\s*>/.test(linhas[i])) {
        citacao.push(linhas[i].replace(/^\s*>\s?/, ""));
        i += 1;
      }
      html.push(
        `<blockquote>${renderMarkdown(citacao.join("\n"))}</blockquote>`,
      );
      continue;
    }
    if (
      linha.includes("|") &&
      i + 1 < linhas.length &&
      ehSeparadorTabela(linhas[i + 1])
    ) {
      const cabecalho = celulas(linha);
      const alinhamentos = celulas(linhas[i + 1]).map((c) =>
        c.startsWith(":") && c.endsWith(":")
          ? "center"
          : c.endsWith(":")
            ? "right"
            : "left",
      );
      i += 2;
      const corpo = [];
      while (i < linhas.length && linhas[i].trim() && linhas[i].includes("|")) {
        corpo.push(celulas(linhas[i]));
        i += 1;
      }
      /** @param {string} tag @param {string | undefined} valor @param {number} coluna */
      const celula = (tag, valor, coluna) =>
        `<${tag} style="text-align:${alinhamentos[coluna] ?? "left"}">${inline(valor ?? "")}</${tag}>`;
      html.push(
        `<table><thead><tr>${cabecalho.map((c, coluna) => celula("th", c, coluna)).join("")}</tr></thead>` +
          `<tbody>${corpo
            .map(
              (linhaCorpo) =>
                `<tr>${cabecalho.map((_c, coluna) => celula("td", linhaCorpo[coluna], coluna)).join("")}</tr>`,
            )
            .join("")}</tbody></table>`,
      );
      continue;
    }
    const itemUl = /^\s*[-*+]\s+(.+)$/;
    const itemOl = /^\s*\d+[.)]\s+(.+)$/;
    if (itemUl.test(linha) || itemOl.test(linha)) {
      const ordenada = itemOl.test(linha);
      const padrao = ordenada ? itemOl : itemUl;
      const itens = [];
      while (i < linhas.length && padrao.test(linhas[i])) {
        itens.push(`<li>${inline(linhas[i].match(padrao)?.[1] ?? "")}</li>`);
        i += 1;
      }
      html.push(
        ordenada ? `<ol>${itens.join("")}</ol>` : `<ul>${itens.join("")}</ul>`,
      );
      continue;
    }
    const paragrafo = [linha.trim()];
    i += 1;
    while (
      i < linhas.length &&
      linhas[i].trim() &&
      !/^(#{1,6}\s|```|\s*>|\s*[-*+]\s|\s*\d+[.)]\s)/.test(linhas[i]) &&
      !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(linhas[i]) &&
      !(
        linhas[i].includes("|") &&
        i + 1 < linhas.length &&
        ehSeparadorTabela(linhas[i + 1])
      )
    ) {
      paragrafo.push(linhas[i].trim());
      i += 1;
    }
    html.push(`<p>${inline(paragrafo.join(" "))}</p>`);
  }
  return html.join("");
}
const markdownPadrao = {
  pt: `# briefingjs

**Código ⇄ Figma**, sem redesenhar.

- Plugin pro Figma
- Builder que builda o app inteiro
- Extensão de navegador
- Extensão de VS Code

> Promessa não é entrega: a gente mede.`,
  en: `# briefingjs

**Code ⇄ Figma**, without redesigning.

- Figma plugin
- Builder that builds the whole app
- Browser extension
- VS Code extension

> A promise is not delivery: we measure.`,
};
const fonteMarkdown = exigirElemento(
  /** @type {HTMLTextAreaElement | null} */ (
    document.getElementById("markdown-fonte")
  ),
  "#markdown-fonte",
);
const saidaMarkdown = exigirElemento(
  document.getElementById("markdown-saida"),
  "#markdown-saida",
);
const atualizarMarkdown = () => {
  saidaMarkdown.innerHTML = renderMarkdown(fonteMarkdown.value);
};
fonteMarkdown.value = estado.markdown[idioma] ?? markdownPadrao[idioma];
fonteMarkdown.addEventListener("input", () => {
  estado.markdown[idioma] = fonteMarkdown.value;
  salvarEstadoAgendado();
  atualizarMarkdown();
});
exigirElemento(
  document.getElementById("resetar-markdown"),
  "#resetar-markdown",
).addEventListener("click", () => {
  delete estado.markdown[idioma];
  salvarEstado();
  fonteMarkdown.value = markdownPadrao[idioma];
  atualizarMarkdown();
});
atualizarMarkdown();

// ---------- playground: PDF via pdfjs ----------
// Relatório técnico do briefingjs gerado na hora, em várias páginas:
// títulos, parágrafos, listas, métricas, tabelas e rodapé com
// paginação — navegação anterior/próxima e zoom fazem sentido.
// Cada página nasce da altura do conteúdo, não de folha A4 fixa.
/** @type {{ pt: RelatorioPdf, en: RelatorioPdf }} */
const relatorioPdf = {
  pt: {
    rodape: "briefingjs — relatório técnico",
    paginas: [
      [
        [
          "capa",
          "RELATÓRIO TÉCNICO",
          "briefingjs: código ⇄ Figma, sem redesenhar",
          "Um motor de conversão, quatro peças e uma regra simples: o código continua sendo a fonte da verdade; o Figma vira um espelho fiel dele.",
        ],
        [
          "metricas",
          [
            ["4", "peças, um motor"],
            ["2", "sentidos de conversão"],
            ["4", "tamanhos de tela"],
            ["1", "prova em texto"],
          ],
        ],
        ["h2", "O problema"],
        [
          "p",
          "Prototipar na mão cria uma segunda fonte da verdade que apodrece: o botão desenhado na tela não é o botão do sistema, a cor copiada não é o token e o espaçamento no olho não é o gap do código.",
        ],
        [
          "lista",
          [
            "Componente criado uma vez e reusado como instância, igual no React.",
            "Theme claro e escuro como variáveis, não como cor solta em cada tela.",
            "Layout automático a partir do flex e do grid reais do app.",
            "Telas capturadas em mobile, tablet, laptop e widescreen.",
          ],
        ],
      ],
      [
        ["h2", "Arquitetura: quatro peças, um motor"],
        [
          "p",
          "Cada peça entra por uma porta diferente, mas todas chamam o mesmo motor de conversão. O servidor só entra quando alguma peça precisar de processamento que o cliente não aguenta — por hora, o foco é o builder rodando local.",
        ],
        [
          "tabela",
          ["Peça", "Papel", "Sentido"],
          [
            [
              "Plugin Figma",
              "Exporta design pra código, importa URL e o bundle do builder",
              "os dois",
            ],
            [
              "Builder",
              "Builda o app inteiro: todos os componentes e telas do projeto",
              "código → Figma",
            ],
            [
              "Extensão de navegador",
              "Captura a página aberta, inclusive atrás de login",
              "página → Figma",
            ],
            [
              "Extensão VS Code",
              "O mesmo builder pelo editor, sem decorar comando",
              "código → Figma",
            ],
            [
              "Server (futuro)",
              "Backend único no Cloudflare, quando for necessário",
              "—",
            ],
          ],
          [118, 252, 106],
        ],
        [
          "nota",
          "O builder é onde está o trabalho de verdade — e onde ninguém está olhando: os concorrentes capturam uma tela ou convertem um frame; ninguém analisa o projeto inteiro.",
        ],
      ],
      [
        ["h2", "Como o builder trabalha"],
        [
          "lista",
          [
            "1. Detecta o projeto (Vite, Next, Astro, HTML puro) e sobe o app do jeito que ele já sobe.",
            "2. Descobre as rotas e captura cada uma nos quatro tamanhos.",
            "3. Lê o theme claro e escuro e transforma em variáveis do Figma.",
            "4. Reconhece componentes pela repetição e pela biblioteca (shadcn/ui, Radix, Lucide).",
            "5. Monta as telas com instâncias e Layout automático de flex e grid.",
          ],
        ],
        ["h2", "O que sai do build"],
        [
          "tabela",
          ["Saída", "Pra quê"],
          [
            [
              "bundle .json",
              "Theme, componentes, instâncias e telas — o plugin importa direto",
            ],
            [
              "prova .txt",
              "A árvore inteira em texto, pra conferir sem abrir o Figma",
            ],
            [
              "arquivo .fig",
              "O design gerado direto, sem plugin e sem localhost manual",
            ],
          ],
          [118, 358],
        ],
        [
          "nota",
          "A prova em texto é o critério rápido: se ela sair vazia, bugada ou com menos seções e componentes do que deveria, o erro já está provado — nem precisa abrir o .fig.",
        ],
      ],
      [
        ["h2", "Validação: promessa não é entrega"],
        [
          "p",
          "Cada entrega é medida antes de ser anunciada. O lab HTML deste site é a régua: o builder roda nele, a prova é conferida seção por seção e o .fig gerado passa por round-trip.",
        ],
        [
          "tabela",
          ["Item", "Estado"],
          [
            [
              "Builder no lab HTML",
              "prova válida: seções, componentes, theme e .fig conferidos",
            ],
            [
              "Plugin importando o bundle",
              "provado em mock; Figma real ainda não exercitado",
            ],
            [
              "Captura via navegador (CDP)",
              "implementada; ainda não exercitada com navegador real",
            ],
            [
              ".fig aberto no Figma",
              "round-trip provado; abertura no Figma ainda pendente",
            ],
            [
              "Extensões de navegador e VS Code",
              "estrutura pronta; implementação é a próxima frente",
            ],
          ],
          [190, 286],
        ],
        ["h2", "Próximos passos"],
        [
          "lista",
          [
            "Abrir o .fig gerado no Figma desktop e importar o bundle no plugin real.",
            "Exercitar a captura com navegador de verdade, Monaco e xterm incluídos.",
            "Repetir a régua nas outras stacks do lab: mesmo site, mesmo bundle esperado.",
          ],
        ],
      ],
    ],
  },
  en: {
    rodape: "briefingjs — technical report",
    paginas: [
      [
        [
          "capa",
          "TECHNICAL REPORT",
          "briefingjs: code ⇄ Figma, without redrawing",
          "One conversion engine, four pieces and a simple rule: code stays the source of truth; Figma becomes a faithful mirror of it.",
        ],
        [
          "metricas",
          [
            ["4", "pieces, one engine"],
            ["2", "conversion directions"],
            ["4", "screen sizes"],
            ["1", "text proof"],
          ],
        ],
        ["h2", "The problem"],
        [
          "p",
          "Prototyping by hand creates a second source of truth that rots: the button drawn on screen is not the system button, the copied color is not the token, and eyeballed spacing is not the code's gap.",
        ],
        [
          "lista",
          [
            "Each component created once and reused as instances, just like in React.",
            "Light and dark themes as variables, not loose colors on every screen.",
            "Auto Layout from the app's real flex and grid.",
            "Screens captured on mobile, tablet, laptop and widescreen.",
          ],
        ],
      ],
      [
        ["h2", "Architecture: four pieces, one engine"],
        [
          "p",
          "Each piece enters through a different door, but they all call the same conversion engine. The server only comes in when a piece needs processing the client cannot handle — for now, the focus is the builder running locally.",
        ],
        [
          "tabela",
          ["Piece", "Role", "Direction"],
          [
            [
              "Figma plugin",
              "Exports design to code, imports URLs and the builder bundle",
              "both",
            ],
            [
              "Builder",
              "Builds the whole app: every component and screen in the project",
              "code → Figma",
            ],
            [
              "Browser extension",
              "Captures the open page, including behind a login",
              "page → Figma",
            ],
            [
              "VS Code extension",
              "The same builder from the editor, no commands to memorize",
              "code → Figma",
            ],
            [
              "Server (future)",
              "Single Cloudflare backend, when it becomes necessary",
              "—",
            ],
          ],
          [118, 252, 106],
        ],
        [
          "nota",
          "The builder is where the real work is — and where nobody is looking: competitors capture one screen or convert one frame; nobody analyzes the whole project.",
        ],
      ],
      [
        ["h2", "How the builder works"],
        [
          "lista",
          [
            "1. Detects the project (Vite, Next, Astro, plain HTML) and starts the app the way it already starts.",
            "2. Discovers the routes and captures each one at the four sizes.",
            "3. Reads the light and dark themes and turns them into Figma variables.",
            "4. Recognizes components by repetition and by library (shadcn/ui, Radix, Lucide).",
            "5. Builds the screens with instances and Auto Layout from flex and grid.",
          ],
        ],
        ["h2", "What the build produces"],
        [
          "tabela",
          ["Output", "What for"],
          [
            [
              ".json bundle",
              "Theme, components, instances and screens — the plugin imports it directly",
            ],
            [
              ".txt proof",
              "The whole tree as text, to check without opening Figma",
            ],
            [
              ".fig file",
              "The design generated directly, no plugin and no manual localhost",
            ],
          ],
          [118, 358],
        ],
        [
          "nota",
          "The text proof is the fast criterion: if it comes out empty, buggy, or with fewer sections and components than it should, the error is already proven — no need to open the .fig.",
        ],
      ],
      [
        ["h2", "Validation: a promise is not delivery"],
        [
          "p",
          "Every delivery is measured before it is announced. This site's HTML lab is the ruler: the builder runs on it, the proof is checked section by section, and the generated .fig goes through a round-trip.",
        ],
        [
          "tabela",
          ["Item", "State"],
          [
            [
              "Builder on the HTML lab",
              "valid proof: sections, components, theme and .fig checked",
            ],
            [
              "Plugin importing the bundle",
              "proven in a mock; real Figma not exercised yet",
            ],
            [
              "Browser capture (CDP)",
              "implemented; not exercised with a real browser yet",
            ],
            [
              ".fig opened in Figma",
              "round-trip proven; opening it in Figma still pending",
            ],
            [
              "Browser and VS Code extensions",
              "structure ready; implementation is the next front",
            ],
          ],
          [190, 286],
        ],
        ["h2", "Next steps"],
        [
          "lista",
          [
            "Open the generated .fig in Figma desktop and import the bundle in the real plugin.",
            "Exercise capture with a real browser, Monaco and xterm included.",
            "Repeat the ruler on the other lab stacks: same site, same expected bundle.",
          ],
        ],
      ],
    ],
  },
};

/** @param {string} texto */
function escaparTextoPdf(texto) {
  /** @type {{ [caractere: string]: string }} */
  const trocas = {
    "—": "\\227",
    "–": "\\226",
    "⇄": "<->",
    "→": "->",
    "•": "\\225",
    "“": "\\223",
    "”": "\\224",
    "‘": "\\221",
    "’": "\\222",
  };
  return [...texto]
    .map((caractere) => {
      if (trocas[caractere]) return trocas[caractere];
      if ("()\\".includes(caractere)) return `\\${caractere}`;
      const codigo = caractere.codePointAt(0) ?? 0;
      // WinAnsi: acentos do português entram como escape octal, e o
      // stream continua ASCII puro — Length e offsets não quebram.
      if (codigo >= 32 && codigo <= 126) return caractere;
      if (codigo <= 255) return `\\${codigo.toString(8).padStart(3, "0")}`;
      return "-";
    })
    .join("");
}

/**
 * @param {string} texto
 * @param {number} largura
 * @param {number} tamanho
 * @param {boolean} [negrito]
 * @returns {string[]}
 */
function quebrarLinhasPdf(texto, largura, tamanho, negrito = false) {
  const maximo = Math.max(
    8,
    Math.floor(largura / (tamanho * (negrito ? 0.54 : 0.5))),
  );
  /** @type {string[]} */
  const linhas = [];
  let atual = "";
  for (const palavra of texto.split(/\s+/)) {
    if (atual && atual.length + 1 + palavra.length > maximo) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = atual ? `${atual} ${palavra}` : palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas.length ? linhas : [""];
}

/** @param {RelatorioPdf} relatorio */
function gerarPdfRelatorio(relatorio) {
  const larguraPagina = 560;
  const margem = 42;
  const larguraUtil = larguraPagina - margem * 2;
  const tinta = "0.09 0.09 0.11";
  const suave = "0.38 0.38 0.42";
  const azul = "0 0.44 0.95";
  const fundoLeve = "0.96 0.96 0.97";
  const linhaGrade = "0.85 0.85 0.88";

  /** @param {BlocoRelatorioPdf} bloco */
  const alturaBloco = (bloco) => {
    const [tipo] = bloco;
    if (tipo === "capa") {
      return (
        16 +
        quebrarLinhasPdf(bloco[2], larguraUtil, 27, true).length * 32 +
        6 +
        quebrarLinhasPdf(bloco[3], larguraUtil, 12.5).length * 17 +
        22
      );
    }
    if (tipo === "metricas") return 66;
    if (tipo === "h2") return 30;
    if (tipo === "p")
      return quebrarLinhasPdf(bloco[1], larguraUtil, 10.5).length * 15 + 10;
    if (tipo === "lista") {
      return (
        bloco[1].reduce(
          (soma, item) =>
            soma +
            quebrarLinhasPdf(item, larguraUtil - 16, 10.5).length * 15 +
            4,
          0,
        ) + 8
      );
    }
    if (tipo === "nota")
      return quebrarLinhasPdf(bloco[1], larguraUtil - 24, 10).length * 14 + 26;
    if (tipo === "tabela") {
      const [, , linhas, larguras] = bloco;
      return (
        24 +
        linhas.reduce((soma, linha) => {
          const maior = Math.max(
            ...linha.map(
              (celula, indice) =>
                quebrarLinhasPdf(celula, larguras[indice] - 16, 9.5).length,
            ),
          );
          return soma + maior * 13 + 11;
        }, 0) +
        10
      );
    }
    return 0;
  };

  const conteudos = relatorio.paginas.map((blocos, indicePagina) => {
    const alturaPagina =
      40 + blocos.reduce((soma, bloco) => soma + alturaBloco(bloco), 0) + 36;
    /** @type {string[]} */
    const ops = [];
    /**
     * @param {number} x
     * @param {number} y
     * @param {string} fonte
     * @param {number} tamanho
     * @param {string} cor
     * @param {string} conteudo
     */
    const texto = (x, y, fonte, tamanho, cor, conteudo) =>
      ops.push(
        `BT /${fonte} ${tamanho} Tf ${cor} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${escaparTextoPdf(conteudo)}) Tj ET`,
      );
    /** @param {number} x @param {number} y @param {number} largura @param {number} altura @param {string} cor */
    const retangulo = (x, y, largura, altura, cor) =>
      ops.push(
        `${cor} rg ${x.toFixed(1)} ${y.toFixed(1)} ${largura.toFixed(1)} ${altura.toFixed(1)} re f`,
      );
    let y = alturaPagina - 40; // topo do conteúdo

    for (const bloco of blocos) {
      const [tipo] = bloco;
      if (tipo === "capa") {
        texto(margem, y - 10, "F2", 9, azul, bloco[1]);
        y -= 16;
        for (const linha of quebrarLinhasPdf(bloco[2], larguraUtil, 27, true)) {
          y -= 32;
          texto(margem, y + 5, "F2", 27, tinta, linha);
        }
        y -= 6;
        for (const linha of quebrarLinhasPdf(bloco[3], larguraUtil, 12.5)) {
          y -= 17;
          texto(margem, y + 4, "F1", 12.5, suave, linha);
        }
        y -= 14;
        retangulo(margem, y, 54, 3, azul);
        y -= 8;
      } else if (tipo === "metricas") {
        const itens = bloco[1];
        const larguraCaixa =
          (larguraUtil - (itens.length - 1) * 10) / itens.length;
        itens.forEach(([valor, rotulo], indice) => {
          const x = margem + indice * (larguraCaixa + 10);
          retangulo(x, y - 52, larguraCaixa, 52, fundoLeve);
          texto(x + 12, y - 27, "F2", 19, azul, valor);
          quebrarLinhasPdf(rotulo, larguraCaixa - 20, 8.5)
            .slice(0, 2)
            .forEach((linha, indiceLinha) => {
              texto(x + 12, y - 41 - indiceLinha * 10, "F1", 8.5, suave, linha);
            });
        });
        y -= 66;
      } else if (tipo === "h2") {
        retangulo(margem, y - 19, 4, 17, azul);
        texto(margem + 12, y - 16, "F2", 15.5, tinta, bloco[1]);
        y -= 30;
      } else if (tipo === "p") {
        for (const linha of quebrarLinhasPdf(bloco[1], larguraUtil, 10.5)) {
          y -= 15;
          texto(margem, y + 4, "F1", 10.5, tinta, linha);
        }
        y -= 10;
      } else if (tipo === "lista") {
        for (const item of bloco[1]) {
          const linhas = quebrarLinhasPdf(item, larguraUtil - 16, 10.5);
          linhas.forEach((linha, indiceLinha) => {
            y -= 15;
            if (indiceLinha === 0)
              texto(margem + 2, y + 4, "F2", 10.5, azul, "•");
            texto(margem + 16, y + 4, "F1", 10.5, tinta, linha);
          });
          y -= 4;
        }
        y -= 8;
      } else if (tipo === "nota") {
        const linhas = quebrarLinhasPdf(bloco[1], larguraUtil - 24, 10);
        const altura = linhas.length * 14 + 18;
        retangulo(margem, y - altura, larguraUtil, altura, "0.93 0.96 1");
        retangulo(margem, y - altura, 4, altura, azul);
        linhas.forEach((linha, indiceLinha) => {
          texto(margem + 14, y - 16 - indiceLinha * 14, "F3", 10, tinta, linha);
        });
        y -= altura + 8;
      } else if (tipo === "tabela") {
        const [, cabecalho, linhas, larguras] = bloco;
        retangulo(margem, y - 24, larguraUtil, 24, tinta);
        let x = margem;
        cabecalho.forEach((celula, indice) => {
          texto(x + 8, y - 16, "F2", 9, "1 1 1", celula);
          x += larguras[indice];
        });
        y -= 24;
        linhas.forEach((linha, indiceLinha) => {
          const celulas = linha.map((celula, indice) =>
            quebrarLinhasPdf(celula, larguras[indice] - 16, 9.5),
          );
          const alturaLinha =
            Math.max(...celulas.map((c) => c.length)) * 13 + 11;
          if (indiceLinha % 2 === 1)
            retangulo(
              margem,
              y - alturaLinha,
              larguraUtil,
              alturaLinha,
              fundoLeve,
            );
          let xCelula = margem;
          celulas.forEach((linhasCelula, indice) => {
            linhasCelula.forEach((linhaTexto, indiceTexto) => {
              texto(
                xCelula + 8,
                y - 16 - indiceTexto * 13,
                indice === 0 ? "F2" : "F1",
                9.5,
                tinta,
                linhaTexto,
              );
            });
            xCelula += larguras[indice];
          });
          y -= alturaLinha;
          retangulo(margem, y, larguraUtil, 0.7, linhaGrade);
        });
        y -= 10;
      }
    }

    // Rodapé com paginação.
    retangulo(margem, 30, larguraUtil, 0.7, linhaGrade);
    texto(margem, 18, "F1", 8.5, suave, relatorio.rodape);
    const paginacao = `${indicePagina + 1} / ${relatorio.paginas.length}`;
    texto(
      larguraPagina - margem - paginacao.length * 4.6,
      18,
      "F1",
      8.5,
      suave,
      paginacao,
    );
    return { altura: Math.ceil(alturaPagina), conteudo: ops.join("\n") };
  });

  const totalPaginas = conteudos.length;
  const fonteBase = 3 + totalPaginas * 2;
  const objetos = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${conteudos.map((_, indice) => `${3 + indice * 2} 0 R`).join(" ")}] /Count ${totalPaginas} >>`,
  ];
  conteudos.forEach(({ altura, conteudo }, indice) => {
    objetos.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${larguraPagina} ${altura}] /Contents ${4 + indice * 2} 0 R /Resources << /Font << /F1 ${fonteBase} 0 R /F2 ${fonteBase + 1} 0 R /F3 ${fonteBase + 2} 0 R >> >> >>`,
      `<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream`,
    );
  });
  objetos.push(
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>",
  );
  let pdf = "%PDF-1.4\n";
  /** @type {number[]} */
  const offsets = [];
  objetos.forEach((objeto, indice) => {
    offsets.push(pdf.length);
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets)
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

let pdfIniciado = false;
/** @type {ModuloPdfjs | null} */
let pdfjsModulo = null;
/** @type {DocumentoPdf | null} */
let pdfDocumento = null;
let pdfPagina = 1;
// Câmera do PDF, igual à do grafo: o viewport (.pdf-corpo) tem
// altura fixa e quem amplia é o conteúdo dentro dele. zoom 1 =
// página inteira cabendo no viewport; x/y = canto da página em
// px dentro do viewport (null = centrada/no topo). O canvas é
// posicionado por transform, então zoom/pan nunca mudam o
// tamanho do card — era esse o bug do zoom antigo, que
// redesenhava o canvas maior e o card crescia junto.
/** @type {VistaPdf} */
let pdfVista = { zoom: 1, x: null, y: null };
/** @type {TamanhoPaginaPdf | null} */
let pdfPaginaTamanho = null; // { largura, altura } em pt
let pdfGeracao = 0;
let pdfControlesProntos = false;
/** @type {number | null} */
let pdfControlesTimer = null;
let pdfRenderizando = false;
let pdfRenderPendente = false;
/** @type {number | null} */
let pdfRenderTimer = null;
/** @type {Map<number, { x: number, y: number }>} */
const pdfPonteiros = new Map();
/** @type {ArrastoPdf | null} */
let pdfArrasto = null;
/** @type {PinchPdf | null} */
let pdfPinch = null;

const PDF_ZOOM_MIN = 0.6;
const PDF_ZOOM_MAX = 4;
const PDF_MARGEM = 26; // respiro em volta da página no zoom 1

/** @returns {HTMLElement | null} */
function corpoPdf() {
  return /** @type {HTMLElement | null} */ (
    document.querySelector(".pdf-corpo")
  );
}

// Quanto a página precisa encolher pra caber inteira no viewport
// (com a margem dos dois lados). null = sem página ou aba
// escondida (viewport sem tamanho): não mexe na câmera.
function ajustePdf() {
  const corpo = corpoPdf();
  if (!corpo || !pdfPaginaTamanho) return null;
  const largura = corpo.clientWidth;
  const altura = corpo.clientHeight;
  if (!largura || !altura) return null;
  return {
    largura,
    altura,
    ajuste: Math.min(
      (largura - PDF_MARGEM * 2) / pdfPaginaTamanho.largura,
      (altura - PDF_MARGEM * 2) / pdfPaginaTamanho.altura,
    ),
  };
}

// Pan limitado: página menor que o viewport fica centrada;
// maior, o canto anda só até a margem oposta — dá pra alcançar
// tudo sem perder a página de vista.
function limitarVistaPdf() {
  const medida = ajustePdf();
  if (!medida || !pdfPaginaTamanho) return null;
  const exibidaLargura =
    pdfPaginaTamanho.largura * medida.ajuste * pdfVista.zoom;
  const exibidaAltura = pdfPaginaTamanho.altura * medida.ajuste * pdfVista.zoom;
  if (pdfVista.x === null) {
    pdfVista.x = (medida.largura - exibidaLargura) / 2;
  }
  if (pdfVista.y === null) {
    pdfVista.y =
      exibidaAltura + PDF_MARGEM * 2 <= medida.altura
        ? (medida.altura - exibidaAltura) / 2
        : PDF_MARGEM;
  }
  pdfVista.x =
    exibidaLargura + PDF_MARGEM * 2 <= medida.largura
      ? (medida.largura - exibidaLargura) / 2
      : Math.min(
          PDF_MARGEM,
          Math.max(
            medida.largura - exibidaLargura - PDF_MARGEM,
            pdfVista.x ?? 0,
          ),
        );
  pdfVista.y =
    exibidaAltura + PDF_MARGEM * 2 <= medida.altura
      ? (medida.altura - exibidaAltura) / 2
      : Math.min(
          PDF_MARGEM,
          Math.max(medida.altura - exibidaAltura - PDF_MARGEM, pdfVista.y ?? 0),
        );
  return medida;
}

function aplicarVistaPdf() {
  const medida = limitarVistaPdf();
  if (!medida || !pdfPaginaTamanho) return;
  const canvas = exigirElemento(
    document.getElementById("pdf-canvas"),
    "#pdf-canvas",
  );
  canvas.style.width = `${pdfPaginaTamanho.largura * medida.ajuste}px`;
  canvas.style.height = `${pdfPaginaTamanho.altura * medida.ajuste}px`;
  canvas.style.transform = `translate(${pdfVista.x}px, ${pdfVista.y}px) scale(${pdfVista.zoom})`;
  exigirElemento(
    /** @type {HTMLButtonElement | null} */ (
      document.getElementById("pdf-zoom-mais")
    ),
    "#pdf-zoom-mais",
  ).disabled = pdfVista.zoom >= PDF_ZOOM_MAX;
  exigirElemento(
    /** @type {HTMLButtonElement | null} */ (
      document.getElementById("pdf-zoom-menos")
    ),
    "#pdf-zoom-menos",
  ).disabled = pdfVista.zoom <= PDF_ZOOM_MIN;
}

function salvarVistaPdf() {
  estado.pdf = {
    pagina: pdfPagina,
    escala: pdfVista.zoom,
    x: pdfVista.x,
    y: pdfVista.y,
  };
  salvarEstado();
}

// Zoom ancorado num ponto do viewport (cursor, centro do pinch
// ou centro da tela nos botões): o ponto da página sob a âncora
// fica parado, igual ao zoom do grafo. O transform responde na
// hora; o redesenho em resolução maior vem depois, com debounce.
/**
 * @param {number} fator
 * @param {number} [px]
 * @param {number} [py]
 */
function zoomPdf(fator, px, py) {
  const medida = limitarVistaPdf();
  if (!medida) return;
  const ancoraX = px ?? medida.largura / 2;
  const ancoraY = py ?? medida.altura / 2;
  const novoZoom = Math.min(
    PDF_ZOOM_MAX,
    Math.max(PDF_ZOOM_MIN, pdfVista.zoom * fator),
  );
  if (novoZoom === pdfVista.zoom) return;
  const razao = novoZoom / pdfVista.zoom;
  pdfVista = {
    zoom: novoZoom,
    x: ancoraX - (ancoraX - (pdfVista.x ?? 0)) * razao,
    y: ancoraY - (ancoraY - (pdfVista.y ?? 0)) * razao,
  };
  aplicarVistaPdf();
  salvarVistaPdf();
  mostrarControlesPdf();
  agendarRenderPdf();
}

function agendarRenderPdf() {
  if (pdfRenderTimer !== null) clearTimeout(pdfRenderTimer);
  pdfRenderTimer = setTimeout(() => desenharPdf(pdfGeracao), 180);
}

// Controles flutuantes estilo player de vídeo: aparecem ao passar
// o mouse, tocar ou focar pelo teclado, e somem depois de um
// tempo parado. Enquanto o mouse está sobre os controles ou o
// foco está neles, eles não somem.
/** @param {{ agendar?: boolean }} [opcoes] */
function mostrarControlesPdf({ agendar = true } = {}) {
  const corpo = corpoPdf();
  if (!corpo) return;
  corpo.classList.add("controles-visiveis");
  if (pdfControlesTimer !== null) clearTimeout(pdfControlesTimer);
  if (!agendar) return;
  pdfControlesTimer = setTimeout(() => {
    const sobreControles = corpo.querySelector(".pdf-controles:hover");
    if (!sobreControles && !corpo.matches(":focus-within")) {
      corpo.classList.remove("controles-visiveis");
    }
  }, 2600);
}

function esconderControlesPdf() {
  if (pdfControlesTimer !== null) clearTimeout(pdfControlesTimer);
  document.querySelector(".pdf-corpo")?.classList.remove("controles-visiveis");
}

function prepararControlesPdf() {
  if (pdfControlesProntos) return;
  pdfControlesProntos = true;
  const corpo = corpoPdf();
  if (!corpo) return;
  corpo.addEventListener("pointermove", (evento) => {
    if (evento.pointerType !== "touch") mostrarControlesPdf();
    if (!pdfPonteiros.has(evento.pointerId)) return;
    pdfPonteiros.set(evento.pointerId, {
      x: evento.clientX,
      y: evento.clientY,
    });
    const caixa = corpo.getBoundingClientRect();
    if (pdfPinch && pdfPonteiros.size === 2) {
      const [a, b] = [...pdfPonteiros.values()];
      const distancia = Math.hypot(a.x - b.x, a.y - b.y);
      const centro = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const novoZoom = Math.min(
        PDF_ZOOM_MAX,
        Math.max(
          PDF_ZOOM_MIN,
          pdfPinch.vista.zoom * (distancia / Math.max(1, pdfPinch.distancia)),
        ),
      );
      const razao = novoZoom / pdfPinch.vista.zoom;
      const ancoraX = pdfPinch.centro.x - caixa.left;
      const ancoraY = pdfPinch.centro.y - caixa.top;
      pdfVista = {
        zoom: novoZoom,
        x:
          ancoraX -
          (ancoraX - (pdfPinch.vista.x ?? 0)) * razao +
          (centro.x - pdfPinch.centro.x),
        y:
          ancoraY -
          (ancoraY - (pdfPinch.vista.y ?? 0)) * razao +
          (centro.y - pdfPinch.centro.y),
      };
      aplicarVistaPdf();
      mostrarControlesPdf();
      agendarRenderPdf();
      return;
    }
    if (!pdfArrasto || pdfArrasto.id !== evento.pointerId) return;
    const dx = evento.clientX - pdfArrasto.x;
    const dy = evento.clientY - pdfArrasto.y;
    if (!pdfArrasto.moveu && Math.hypot(dx, dy) <= 4) return;
    pdfArrasto.moveu = true;
    corpo.classList.add("arrastando");
    pdfVista.x = (pdfArrasto.vistaX ?? 0) + dx;
    pdfVista.y = (pdfArrasto.vistaY ?? 0) + dy;
    aplicarVistaPdf();
  });
  corpo.addEventListener("pointerleave", (evento) => {
    if (evento.pointerType === "touch") return;
    if (!corpo.matches(":focus-within")) esconderControlesPdf();
  });
  corpo.addEventListener("pointerdown", (evento) => {
    if (
      evento.target instanceof Element &&
      evento.target.closest(".pdf-controles")
    ) {
      mostrarControlesPdf();
      return;
    }
    if (evento.pointerType !== "touch") mostrarControlesPdf();
    aplicarVistaPdf(); // garante x/y concretos antes de arrastar
    corpo.setPointerCapture?.(evento.pointerId);
    pdfPonteiros.set(evento.pointerId, {
      x: evento.clientX,
      y: evento.clientY,
    });
    if (pdfPonteiros.size === 2) {
      const [a, b] = [...pdfPonteiros.values()];
      pdfPinch = {
        distancia: Math.hypot(a.x - b.x, a.y - b.y),
        vista: { ...pdfVista },
        centro: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
      pdfArrasto = null;
      corpo.classList.remove("arrastando");
      return;
    }
    pdfArrasto = {
      id: evento.pointerId,
      x: evento.clientX,
      y: evento.clientY,
      vistaX: pdfVista.x,
      vistaY: pdfVista.y,
      tipo: evento.pointerType,
      moveu: false,
    };
  });
  for (const nomeEvento of /** @type {("pointerup" | "pointercancel")[]} */ ([
    "pointerup",
    "pointercancel",
  ])) {
    corpo.addEventListener(nomeEvento, (evento) => {
      const eraPinch = Boolean(pdfPinch);
      pdfPonteiros.delete(evento.pointerId);
      if (pdfPonteiros.size < 2) pdfPinch = null;
      corpo.classList.remove("arrastando");
      if (eraPinch) {
        salvarVistaPdf();
        pdfArrasto = null;
        return;
      }
      if (!pdfArrasto || pdfArrasto.id !== evento.pointerId) return;
      const arrasto = pdfArrasto;
      pdfArrasto = null;
      if (arrasto.moveu) {
        salvarVistaPdf();
      } else if (arrasto.tipo === "touch") {
        // Toque sem arrastar alterna os controles, como num
        // player: um toque mostra, outro esconde.
        if (corpo.classList.contains("controles-visiveis")) {
          esconderControlesPdf();
        } else {
          mostrarControlesPdf();
        }
      }
    });
  }
  // Roda do mouse dá zoom dentro do viewport, ancorado no
  // cursor — mesmo gesto (e mesma sensibilidade) do grafo.
  corpo.addEventListener(
    "wheel",
    (evento) => {
      if (!pdfDocumento) return;
      evento.preventDefault();
      const caixa = corpo.getBoundingClientRect();
      const delta = evento.deltaMode === 1 ? evento.deltaY * 16 : evento.deltaY;
      zoomPdf(
        Math.exp(-delta * 0.0015),
        evento.clientX - caixa.left,
        evento.clientY - caixa.top,
      );
    },
    { passive: false },
  );
  corpo.addEventListener("focusin", () =>
    mostrarControlesPdf({ agendar: false }),
  );
  corpo.addEventListener("focusout", (evento) => {
    if (
      !(evento.relatedTarget instanceof Node) ||
      !corpo.contains(evento.relatedTarget)
    ) {
      mostrarControlesPdf();
    }
  });
  // Viewport mudou de tamanho (janela, aba reaberta): a página
  // se reajusta ao novo encaixe e redesenha na resolução certa,
  // sem perder zoom/pan salvos.
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      if (!pdfDocumento) return;
      aplicarVistaPdf();
      agendarRenderPdf();
    }).observe(corpo);
  }
}

/** @param {number} geracao */
async function desenharPdf(geracao) {
  if (!pdfDocumento) return;
  // Um render por vez: zoom/pan durante o desenho só marca
  // pendente e o redesenho sai logo depois, na câmera atual.
  if (pdfRenderizando) {
    pdfRenderPendente = true;
    return;
  }
  pdfRenderizando = true;
  try {
    const pagina = await pdfDocumento.getPage(pdfPagina);
    if (geracao !== pdfGeracao) return;
    const base = pagina.getViewport({ scale: 1 });
    pdfPaginaTamanho = { largura: base.width, altura: base.height };
    aplicarVistaPdf();
    // Bitmap na resolução do que está na tela (encaixe × zoom ×
    // DPR): o transform amplia o CSS, o desenho acompanha pra
    // não borrar. Quem define o tamanho exibido é o transform,
    // nunca o canvas — o card não cresce com o zoom.
    const medida = ajustePdf();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const escalaRender = Math.min(
      6,
      (medida ? medida.ajuste : 1) * Math.max(1, pdfVista.zoom) * dpr,
    );
    const viewport = pagina.getViewport({ scale: escalaRender });
    const canvas = exigirElemento(
      /** @type {HTMLCanvasElement | null} */ (
        document.getElementById("pdf-canvas")
      ),
      "#pdf-canvas",
    );
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await pagina.render({ canvas, viewport }).promise;
    if (geracao !== pdfGeracao) return;
    exigirElemento(
      document.getElementById("pdf-pagina"),
      "#pdf-pagina",
    ).textContent = en()
      ? `Page ${pdfPagina} of ${pdfDocumento.numPages}`
      : `Página ${pdfPagina} de ${pdfDocumento.numPages}`;
    exigirElemento(
      /** @type {HTMLButtonElement | null} */ (
        document.getElementById("pdf-anterior")
      ),
      "#pdf-anterior",
    ).disabled = pdfPagina <= 1;
    exigirElemento(
      /** @type {HTMLButtonElement | null} */ (
        document.getElementById("pdf-proxima")
      ),
      "#pdf-proxima",
    ).disabled = pdfPagina >= pdfDocumento.numPages;
  } finally {
    pdfRenderizando = false;
    if (pdfRenderPendente) {
      pdfRenderPendente = false;
      desenharPdf(pdfGeracao);
    }
  }
}

async function carregarPdf() {
  if (!pdfjsModulo) return;
  const geracao = ++pdfGeracao;
  const aviso = exigirElemento(
    document.getElementById("pdf-aviso"),
    "#pdf-aviso",
  );
  try {
    const bytes = new TextEncoder().encode(
      gerarPdfRelatorio(relatorioPdf[en() ? "en" : "pt"]),
    );
    const documento = await pdfjsModulo.getDocument({ data: bytes }).promise;
    if (geracao !== pdfGeracao) return;
    pdfDocumento = documento;
    pdfPagina = Math.min(Math.max(1, estado.pdf.pagina), documento.numPages);
    pdfVista = {
      zoom: estado.pdf.escala,
      x: estado.pdf.x,
      y: estado.pdf.y,
    };
    await desenharPdf(geracao);
    if (geracao !== pdfGeracao) return;
    aviso.textContent = en()
      ? "briefingjs technical report rendered with pdfjs. Drag to pan; the mouse wheel zooms inside the page."
      : "Relatório técnico do briefingjs renderizado com pdfjs. Arraste pra navegar; a roda do mouse dá zoom dentro da página.";
    // Página na tela: controles aparecem uma vez pra serem
    // descobertos e somem sozinhos, como num player.
    mostrarControlesPdf();
  } catch (erro) {
    if (geracao !== pdfGeracao) return;
    aviso.textContent = en()
      ? `PDF failed to load (local package): ${mensagemDeErro(erro)}`
      : `PDF não carregou (pacote local): ${mensagemDeErro(erro)}`;
  }
}

// Trocar PT/EN regenera o relatório no idioma novo, mantendo
// página e zoom salvos.
function atualizarPdfIdioma() {
  if (pdfIniciado && pdfjsModulo) carregarPdf();
}

async function iniciarPdf() {
  prepararControlesPdf();
  mostrarControlesPdf();
  if (pdfIniciado) return;
  pdfIniciado = true;
  // Trocar de página mantém o zoom e volta o pan pro começo da
  // página (centrada/no topo); zoom dos botões ancora no centro
  // do viewport, como a roda ancora no cursor.
  /** @param {number} novaPagina */
  const trocarPaginaPdf = (novaPagina) => {
    if (!pdfDocumento || novaPagina === pdfPagina) return;
    pdfPagina = novaPagina;
    pdfVista.x = null;
    pdfVista.y = null;
    salvarVistaPdf();
    mostrarControlesPdf();
    desenharPdf(pdfGeracao);
  };
  exigirElemento(
    document.getElementById("pdf-anterior"),
    "#pdf-anterior",
  ).addEventListener("click", () => {
    trocarPaginaPdf(Math.max(1, pdfPagina - 1));
  });
  exigirElemento(
    document.getElementById("pdf-proxima"),
    "#pdf-proxima",
  ).addEventListener("click", () => {
    if (!pdfDocumento) return;
    trocarPaginaPdf(Math.min(pdfDocumento.numPages, pdfPagina + 1));
  });
  exigirElemento(
    document.getElementById("pdf-zoom-mais"),
    "#pdf-zoom-mais",
  ).addEventListener("click", () => {
    zoomPdf(1.25);
  });
  exigirElemento(
    document.getElementById("pdf-zoom-menos"),
    "#pdf-zoom-menos",
  ).addEventListener("click", () => {
    zoomPdf(1 / 1.25);
  });
  try {
    const caminhoPdfjs = "../node_modules/pdfjs-dist/build/pdf.min.mjs";
    pdfjsModulo = /** @type {ModuloPdfjs} */ (await import(caminhoPdfjs));
    pdfjsModulo.GlobalWorkerOptions.workerSrc = new URL(
      "../node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).href;
    await carregarPdf();
  } catch (erro) {
    pdfIniciado = false; // pacote local falhou: tentar de novo ao reabrir a aba
    exigirElemento(
      document.getElementById("pdf-aviso"),
      "#pdf-aviso",
    ).textContent = en()
      ? `PDF failed to load (local package): ${mensagemDeErro(erro)}`
      : `PDF não carregou (pacote local): ${mensagemDeErro(erro)}`;
  }
}

// ---------- playground: jogo (Cobrinha do Bruno, portada) ----------
// Refeita da Cobrinha em Godot dele (brunosrz/jogos-godot):
// tabuleiro quadriculado 18×18, começa com 3 células no centro
// subindo, pontos = tamanho da cobrinha, cronômetro com melhor
// tempo, espaço pausa (música junto) e as 3 músicas originais
// revezando a cada visita — convertidas pra Ogg leve e carregadas
// só ao jogar. A partida em andamento fica salva, como o
// save_player.cfg do original.
//
// Sistemas separados dentro do módulo: tabuleiro (geração de
// comidas/obstáculos nas quantidades configuradas), partida
// (passo, colisão, ritmo), recordes, áudio, render, HUD/opções
// e entrada (teclado/toque). Toda partida nasce pausada, com o
// tabuleiro já gerado: setas, WASD ou espaço continuam. Recorde
// e melhor tempo NÃO sobem durante a partida — consolidam só
// quando ela acaba (morte ou reiniciar), pra dar pra ver o
// recorde anterior e a evolução entre uma partida e outra.
const Cobrinha = (() => {
  const GRADE = 18;
  const LIMITES = {
    comidas: { min: 1, max: 8 },
    obstaculos: { min: 0, max: 12 },
  };
  const MUSICAS = [
    "audio/musica-01.ogg",
    "audio/musica-02.ogg",
    "audio/musica-03.ogg",
  ];
  const dom = {
    canvas: exigirElemento(
      /** @type {HTMLCanvasElement | null} */ (
        document.getElementById("jogo-canvas")
      ),
      "#jogo-canvas",
    ),
    pontos: exigirElemento(
      document.getElementById("jogo-pontos"),
      "#jogo-pontos",
    ),
    recorde: exigirElemento(
      document.getElementById("jogo-recorde"),
      "#jogo-recorde",
    ),
    tempo: exigirElemento(document.getElementById("jogo-tempo"), "#jogo-tempo"),
    melhorTempo: exigirElemento(
      document.getElementById("jogo-melhor-tempo"),
      "#jogo-melhor-tempo",
    ),
    alternar: exigirElemento(
      document.getElementById("jogo-alternar"),
      "#jogo-alternar",
    ),
    reiniciar: exigirElemento(
      document.getElementById("jogo-reiniciar"),
      "#jogo-reiniciar",
    ),
    mudo: exigirElemento(document.getElementById("jogo-mudo"), "#jogo-mudo"),
    status: exigirElemento(
      document.getElementById("jogo-status"),
      "#jogo-status",
    ),
    comidas: exigirElemento(
      /** @type {HTMLInputElement | null} */ (
        document.getElementById("jogo-comidas")
      ),
      "#jogo-comidas",
    ),
    comidasValor: exigirElemento(
      document.getElementById("jogo-comidas-valor"),
      "#jogo-comidas-valor",
    ),
    obstaculos: exigirElemento(
      /** @type {HTMLInputElement | null} */ (
        document.getElementById("jogo-obstaculos")
      ),
      "#jogo-obstaculos",
    ),
    obstaculosValor: exigirElemento(
      document.getElementById("jogo-obstaculos-valor"),
      "#jogo-obstaculos-valor",
    ),
    volume: exigirElemento(
      /** @type {HTMLInputElement | null} */ (
        document.getElementById("jogo-volume")
      ),
      "#jogo-volume",
    ),
    volumeValor: exigirElemento(
      document.getElementById("jogo-volume-valor"),
      "#jogo-volume-valor",
    ),
  };
  const ctx = /** @type {CanvasRenderingContext2D} */ (
    dom.canvas.getContext("2d")
  );
  /** @type {PartidaCobrinha | null} */
  let partida = null;
  let lado = 0;
  /** @type {HTMLAudioElement | null} */
  let musica = null;
  let segundoExibido = -1;

  /** @param {number} valor @param {number} min @param {number} max */
  const limitar = (valor, min, max) => Math.min(max, Math.max(min, valor));
  /** @param {number} segundos */
  const formatarTempo = (segundos) =>
    `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, "0")}`;

  function textos() {
    return en()
      ? {
          alternar: {
            pronto: "Resume",
            jogando: "Pause",
            pausado: "Resume",
            fim: "Play again",
          },
          status: {
            pronto:
              "Paused — press the arrow keys, WASD, or space to continue.",
            jogando: "Go! Mind the obstacles.",
            pausado:
              "Paused — press the arrow keys, WASD, or space to continue.",
            fim: "Game over. Play again to beat your best.",
            fimRecorde: "New best! Play again and beat that one too.",
          },
          overlay: {
            pausado: "paused",
            instrucao: "press the arrow keys, WASD, or space to continue",
            fim: "game over",
            fimInstrucao: "space or Play again for a new match",
            recorde: "new best!",
          },
          mudo: "Unmute",
          som: "Mute",
        }
      : {
          alternar: {
            pronto: "Continuar",
            jogando: "Pausar",
            pausado: "Continuar",
            fim: "Jogar de novo",
          },
          status: {
            pronto: "Pausado — aperte as setas, WASD ou espaço para continuar.",
            jogando: "Vai! Cuidado com os obstáculos.",
            pausado:
              "Pausado — aperte as setas, WASD ou espaço para continuar.",
            fim: "Fim de jogo. Jogue de novo pra bater o recorde.",
            fimRecorde: "Novo recorde! Jogue de novo pra bater esse também.",
          },
          overlay: {
            pausado: "pausado",
            instrucao: "aperte as setas, WASD ou espaço para continuar",
            fim: "fim de jogo",
            fimInstrucao: "espaço ou Jogar de novo pra outra partida",
            recorde: "novo recorde!",
          },
          mudo: "Desmutar",
          som: "Mutar",
        };
  }

  // ----- tabuleiro: geração nas quantidades configuradas -----
  /** @param {{ interior?: boolean, longeDaCabeca?: boolean }} [opcoes] @returns {CelulaJogo[]} */
  /** @param {{ interior?: boolean, longeDaCabeca?: boolean }} [opcoes] */
  function celulasLivres({ interior = false, longeDaCabeca = false } = {}) {
    if (!partida) return [];
    const ocupadas = new Set(
      [...partida.cobra, ...partida.comidas, ...partida.obstaculos].map(
        (p) => `${p.x},${p.y}`,
      ),
    );
    const cabeca = partida.cobra[0];
    const livres = [];
    for (let y = 0; y < GRADE; y++) {
      for (let x = 0; x < GRADE; x++) {
        if (
          interior &&
          (x === 0 || y === 0 || x === GRADE - 1 || y === GRADE - 1)
        ) {
          continue;
        }
        if (ocupadas.has(`${x},${y}`)) continue;
        // Obstáculo novo não nasce colado na cabeça: sem morte
        // instantânea ao continuar nem armadilha sem saída.
        if (
          longeDaCabeca &&
          Math.abs(x - cabeca.x) + Math.abs(y - cabeca.y) <= 2
        ) {
          continue;
        }
        livres.push({ x, y });
      }
    }
    return livres;
  }
  /** @param {{ interior?: boolean, longeDaCabeca?: boolean }} [opcoes] */
  function sortearCelula(opcoes) {
    const livres = celulasLivres(opcoes);
    if (!livres.length) return null;
    return livres[Math.floor(Math.random() * livres.length)];
  }
  // Ajusta comidas/obstáculos no tabuleiro pra quantidade das
  // opções — vale na geração, ao restaurar e ao mexer no controle.
  function sincronizarEntidades() {
    if (!partida) return;
    while (partida.comidas.length > estado.jogo.comidas) {
      partida.comidas.pop();
    }
    while (partida.comidas.length < estado.jogo.comidas) {
      const celula = sortearCelula();
      if (!celula) break;
      partida.comidas.push(celula);
    }
    while (partida.obstaculos.length > estado.jogo.obstaculos) {
      partida.obstaculos.pop();
    }
    while (partida.obstaculos.length < estado.jogo.obstaculos) {
      // Obstáculos fora das bordas, como no gerar_obstaculos() dele.
      const celula = sortearCelula({ interior: true, longeDaCabeca: true });
      if (!celula) break;
      partida.obstaculos.push(celula);
    }
  }

  // ----- partida: nascimento, restauração e permanência -----
  function novaPartida() {
    const meio = GRADE / 2;
    partida = {
      cobra: [0, 1, 2].map((i) => ({ x: meio, y: meio + i })),
      dir: { x: 0, y: -1 },
      fila: [],
      comidas: [],
      obstaculos: [],
      tempo: 0,
      fase: "pronto", // pronto | jogando | pausado | fim
      raf: 0,
      ultimoQuadro: 0,
      acumulador: 0,
      recordesConsolidados: false,
      novoRecorde: false,
      novoMelhorTempo: false,
    };
    // Tabuleiro gerado antes de andar: a tela de pausado já
    // mostra comidas e obstáculos da partida.
    sincronizarEntidades();
  }
  function restaurarPartida() {
    const salva = estado.jogo.partida;
    if (!salva) return false;
    novaPartida();
    if (!partida) return false;
    partida.cobra = salva.cobra.map((p) => ({ ...p }));
    partida.dir = { ...salva.dir };
    partida.comidas = salva.comidas.map((p) => ({ ...p }));
    partida.obstaculos = salva.obstaculos.map((p) => ({ ...p }));
    partida.tempo = salva.tempo;
    partida.fase = "pausado";
    sincronizarEntidades();
    return true;
  }
  /** @returns {PartidaCobrinha} */
  function garantirPartida() {
    if (!partida && !restaurarPartida()) novaPartida();
    return /** @type {PartidaCobrinha} */ (partida);
  }
  function salvarPartida() {
    if (!partida) return;
    estado.jogo.partida =
      partida.fase === "fim"
        ? null
        : {
            cobra: partida.cobra.map((p) => ({ ...p })),
            dir: { ...partida.dir },
            comidas: partida.comidas.map((p) => ({ ...p })),
            obstaculos: partida.obstaculos.map((p) => ({ ...p })),
            tempo: Math.round(partida.tempo * 10) / 10,
          };
    salvarEstadoAgendado();
  }

  // ----- recordes: só consolidam com a partida encerrada -----
  function consolidarRecordes() {
    if (!partida || partida.recordesConsolidados) return;
    partida.recordesConsolidados = true;
    partida.novoRecorde = partida.cobra.length > estado.jogo.recorde;
    if (partida.novoRecorde) estado.jogo.recorde = partida.cobra.length;
    const tempo = Math.round(partida.tempo * 10) / 10;
    partida.novoMelhorTempo = tempo > estado.jogo.melhorTempo;
    if (partida.novoMelhorTempo) estado.jogo.melhorTempo = tempo;
  }

  // ----- áudio: música da visita, volume e mudo persistentes -----
  function garantirMusica() {
    if (!musica) {
      musica = new Audio(MUSICAS[estado.jogo.musica]);
      musica.loop = true;
      musica.preload = "auto";
    }
    musica.volume = estado.jogo.volume;
    return musica;
  }
  function tocarMusica() {
    if (estado.jogo.mudo || estado.jogo.volume === 0) return;
    garantirMusica()
      .play()
      .catch(() => {
        // Autoplay barrado: a música entra no próximo gesto.
      });
  }
  function pausarMusica() {
    musica?.pause();
  }

  // ----- render -----
  function dimensionar() {
    const largura = dom.canvas.clientWidth;
    if (!largura) return;
    lado = largura;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    dom.canvas.width = Math.round(largura * dpr);
    dom.canvas.height = Math.round(largura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  /** @param {number} celula */
  function desenharFundo(celula) {
    // Quadriculado do original, escurecido pra paleta do site.
    for (let x = 0; x < GRADE; x++) {
      for (let y = 0; y < GRADE; y++) {
        ctx.fillStyle = (x + y) % 2 ? "#14171c" : "#191e26";
        ctx.fillRect(x * celula, y * celula, celula + 0.5, celula + 0.5);
      }
    }
  }
  /** @param {number} celula */
  function desenharEntidades(celula) {
    if (!partida) return;
    // Obstáculos cinza, como o Obstaculo.png dele.
    for (const obstaculo of partida.obstaculos) {
      ctx.fillStyle = "#808080";
      ctx.beginPath();
      ctx.roundRect(
        obstaculo.x * celula + 1,
        obstaculo.y * celula + 1,
        celula - 2,
        celula - 2,
        celula * 0.18,
      );
      ctx.fill();
    }
    // Comidas vermelhas com brilho contido.
    for (const comida of partida.comidas) {
      ctx.save();
      ctx.shadowColor = "rgba(239, 68, 68, 0.65)";
      ctx.shadowBlur = celula * 0.7;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(
        (comida.x + 0.5) * celula,
        (comida.y + 0.5) * celula,
        celula * 0.32,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.restore();
    }
  }
  /** @param {number} celula */
  function desenharCobra(celula) {
    if (!partida) return;
    const dir = partida.dir;
    // Cobrinha verde do sprite dele, cabeça com olhos.
    partida.cobra.forEach((parte, i) => {
      const margem = celula * 0.06;
      ctx.fillStyle =
        i === 0
          ? "#53ef87"
          : `rgba(83, 239, 135, ${Math.max(0.4, 0.92 - i * 0.03)})`;
      ctx.beginPath();
      ctx.roundRect(
        parte.x * celula + margem,
        parte.y * celula + margem,
        celula - margem * 2,
        celula - margem * 2,
        celula * 0.24,
      );
      ctx.fill();
      if (i === 0) {
        ctx.fillStyle = "#101013";
        for (const sinal of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(
            (parte.x + 0.5) * celula +
              dir.x * celula * 0.16 -
              dir.y * celula * 0.18 * sinal,
            (parte.y + 0.5) * celula +
              dir.y * celula * 0.16 +
              dir.x * celula * 0.18 * sinal,
            celula * 0.09,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
    });
  }
  /** @param {string} texto @param {number} larguraMaxima */
  function quebrarTexto(texto, larguraMaxima) {
    const linhas = [];
    let linha = "";
    for (const palavra of texto.split(" ")) {
      const candidata = linha ? `${linha} ${palavra}` : palavra;
      if (linha && ctx.measureText(candidata).width > larguraMaxima) {
        linhas.push(linha);
        linha = palavra;
      } else {
        linha = candidata;
      }
    }
    if (linha) linhas.push(linha);
    return linhas;
  }
  function desenharOverlay() {
    if (!partida || partida.fase === "jogando") return;
    const t = textos().overlay;
    const titulo = partida.fase === "fim" ? t.fim : t.pausado;
    const subtitulo =
      partida.fase === "fim"
        ? partida.novoRecorde
          ? t.recorde
          : t.fimInstrucao
        : t.instrucao;
    ctx.fillStyle =
      partida.fase === "fim"
        ? "rgba(16, 16, 19, 0.55)"
        : "rgba(16, 16, 19, 0.48)";
    ctx.fillRect(0, 0, lado, lado);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fonteTitulo = Math.max(18, lado * 0.055);
    const fonteSub = Math.max(12.5, lado * 0.034);
    ctx.font = `500 ${fonteSub}px "JetBrains Mono", monospace`;
    const linhas = quebrarTexto(subtitulo, lado * 0.86);
    const alturaSub = linhas.length * fonteSub * 1.45;
    const topo = lado / 2 - (fonteTitulo + 14 + alturaSub) / 2;
    ctx.fillStyle = "#fafafa";
    ctx.font = `600 ${fonteTitulo}px "JetBrains Mono", monospace`;
    ctx.fillText(titulo, lado / 2, topo + fonteTitulo / 2);
    ctx.fillStyle = "rgba(250, 250, 250, 0.82)";
    ctx.font = `500 ${fonteSub}px "JetBrains Mono", monospace`;
    linhas.forEach((linha, i) => {
      ctx.fillText(
        linha,
        lado / 2,
        topo + fonteTitulo + 14 + fonteSub * 0.725 + i * fonteSub * 1.45,
      );
    });
  }
  function desenhar() {
    if (!partida || !lado) return;
    const celula = lado / GRADE;
    desenharFundo(celula);
    desenharEntidades(celula);
    desenharCobra(celula);
    desenharOverlay();
  }

  // ----- HUD e opções -----
  function sincronizarOpcoes() {
    dom.comidas.value = String(estado.jogo.comidas);
    dom.comidasValor.textContent = String(estado.jogo.comidas);
    dom.obstaculos.value = String(estado.jogo.obstaculos);
    dom.obstaculosValor.textContent = String(estado.jogo.obstaculos);
    const volume = Math.round(estado.jogo.volume * 100);
    dom.volume.value = String(volume);
    dom.volumeValor.textContent = `${volume}%`;
  }
  function atualizarHud() {
    const t = textos();
    const fase = partida?.fase ?? "pronto";
    dom.pontos.textContent = String(partida?.cobra.length ?? 3);
    // Recorde/melhor tempo exibidos são os da partida anterior:
    // os desta só entram quando ela acaba (consolidarRecordes).
    dom.recorde.textContent = String(estado.jogo.recorde);
    dom.tempo.textContent = formatarTempo(partida?.tempo ?? 0);
    segundoExibido = Math.floor(partida?.tempo ?? 0);
    dom.melhorTempo.textContent = formatarTempo(estado.jogo.melhorTempo);
    dom.alternar.textContent = t.alternar[fase];
    dom.status.textContent =
      fase === "fim" && partida?.novoRecorde
        ? t.status.fimRecorde
        : t.status[fase];
    dom.mudo.textContent = estado.jogo.mudo ? t.mudo : t.som;
    sincronizarOpcoes();
    desenhar();
  }
  /**
   * @param {"comidas" | "obstaculos"} tipo
   * @param {string} valorBruto
   */
  function definirQuantidade(tipo, valorBruto) {
    const { min, max } = LIMITES[tipo];
    const valor = Math.trunc(Number(valorBruto));
    estado.jogo[tipo] = Number.isFinite(valor) ? limitar(valor, min, max) : min;
    garantirPartida();
    sincronizarEntidades();
    salvarPartida();
    atualizarHud();
  }
  /** @param {string} valorBruto */
  function definirVolume(valorBruto) {
    const valor = Number(valorBruto) / 100;
    estado.jogo.volume = Number.isFinite(valor) ? limitar(valor, 0, 1) : 0.5;
    estado.jogo.mudo = estado.jogo.volume === 0;
    if (musica) musica.volume = estado.jogo.volume;
    if (estado.jogo.mudo) pausarMusica();
    else if (partida?.fase === "jogando") tocarMusica();
    salvarEstadoAgendado();
    atualizarHud();
  }

  // ----- partida em movimento: passo, ritmo e fim -----
  function encerrarPartida() {
    if (!partida) return;
    partida.fase = "fim";
    cancelAnimationFrame(partida.raf);
    pausarMusica();
    consolidarRecordes();
    salvarPartida();
    atualizarHud();
  }
  function passo() {
    if (!partida) return;
    const proxima = partida.fila.shift();
    if (proxima) partida.dir = proxima;
    const cabeca = {
      x: partida.cobra[0].x + partida.dir.x,
      y: partida.cobra[0].y + partida.dir.y,
    };
    const comidaIndex = partida.comidas.findIndex(
      (c) => c.x === cabeca.x && c.y === cabeca.y,
    );
    const comeu = comidaIndex >= 0;
    const corpo = comeu ? partida.cobra : partida.cobra.slice(0, -1);
    if (
      cabeca.x < 0 ||
      cabeca.y < 0 ||
      cabeca.x >= GRADE ||
      cabeca.y >= GRADE ||
      corpo.some((p) => p.x === cabeca.x && p.y === cabeca.y) ||
      partida.obstaculos.some((p) => p.x === cabeca.x && p.y === cabeca.y)
    ) {
      encerrarPartida();
      return;
    }
    partida.cobra.unshift(cabeca);
    if (comeu) {
      partida.comidas.splice(comidaIndex, 1);
      sincronizarEntidades();
      if (!partida.comidas.length) {
        encerrarPartida(); // tabuleiro cheio: não há onde nascer comida
        return;
      }
    } else {
      partida.cobra.pop();
    }
    salvarPartida();
  }
  // Ritmo fixo do timer do original, acelerando de leve com o tamanho.
  const intervaloPasso = () =>
    Math.max(80, 160 - (partida?.cobra.length ?? 3) * 2);
  /** @param {number} agora */
  function laco(agora) {
    if (partida?.fase !== "jogando") return;
    const dt = Math.min(agora - partida.ultimoQuadro, 250);
    partida.ultimoQuadro = agora;
    partida.tempo += dt / 1000;
    partida.acumulador += dt;
    let passos = 0;
    while (
      partida.acumulador >= intervaloPasso() &&
      partida.fase === "jogando" &&
      passos < 5
    ) {
      partida.acumulador -= intervaloPasso();
      passo();
      passos++;
    }
    if (passos === 5) partida.acumulador = 0;
    if (partida.fase !== "jogando") return;
    // HUD só quando algo muda: passo novo ou segundo virado.
    if (passos || Math.floor(partida.tempo) !== segundoExibido) {
      atualizarHud();
    }
    partida.raf = requestAnimationFrame(laco);
  }

  // ----- fluxo: começar pausado, pausar, reiniciar -----
  function continuar() {
    garantirPartida();
    if (!partida || partida.fase === "jogando") return;
    if (partida.fase === "fim") {
      // Partida nova nasce pausada, tabuleiro já gerado.
      novaPartida();
      salvarPartida();
      atualizarHud();
      return;
    }
    partida.fase = "jogando";
    partida.ultimoQuadro = performance.now();
    partida.acumulador = 0;
    tocarMusica();
    atualizarHud();
    partida.raf = requestAnimationFrame(laco);
  }
  function pausar() {
    if (partida?.fase !== "jogando") return;
    partida.fase = "pausado";
    cancelAnimationFrame(partida.raf);
    pausarMusica();
    salvarPartida();
    atualizarHud();
  }
  function alternar() {
    garantirPartida();
    if (!partida) return;
    if (partida.fase === "jogando") pausar();
    else continuar();
  }
  function reiniciar() {
    garantirPartida();
    if (!partida) return;
    cancelAnimationFrame(partida.raf);
    pausarMusica();
    // Reiniciar encerra a partida atual: recordes dela consolidam
    // antes da nova nascer pausada.
    consolidarRecordes();
    novaPartida();
    salvarPartida();
    dimensionar();
    atualizarHud();
  }
  function iniciar() {
    garantirPartida();
    dimensionar();
    atualizarHud();
  }
  /** @param {CelulaJogo} dir */
  function virar(dir) {
    garantirPartida();
    if (!partida) return;
    if (partida.fase === "fim") {
      continuar();
      return;
    }
    const referencia = partida.fila.at(-1) ?? partida.dir;
    const reverso = dir.x === -referencia.x && dir.y === -referencia.y;
    const igual = dir.x === referencia.x && dir.y === referencia.y;
    if (!reverso && !igual && partida.fila.length < 3) {
      partida.fila.push(dir);
    }
    if (partida.fase === "pronto" || partida.fase === "pausado") continuar();
  }

  // ----- entrada: botões, opções, teclado e toque -----
  dom.alternar.addEventListener("click", alternar);
  dom.reiniciar.addEventListener("click", reiniciar);
  dom.mudo.addEventListener("click", () => {
    estado.jogo.mudo = !estado.jogo.mudo;
    if (!estado.jogo.mudo && estado.jogo.volume === 0) {
      estado.jogo.volume = 0.5;
    }
    salvarEstadoAgendado();
    if (estado.jogo.mudo) pausarMusica();
    else if (partida?.fase === "jogando") tocarMusica();
    atualizarHud();
  });
  dom.comidas.addEventListener("input", () =>
    definirQuantidade("comidas", dom.comidas.value),
  );
  dom.obstaculos.addEventListener("input", () =>
    definirQuantidade("obstaculos", dom.obstaculos.value),
  );
  dom.volume.addEventListener("input", () => definirVolume(dom.volume.value));

  /** @type {{ [tecla: string]: CelulaJogo }} */
  const DIRECOES = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
  };
  document.addEventListener("keydown", (e) => {
    if (estado.aba !== "jogo" || e.metaKey || e.ctrlKey || e.altKey) return;
    const alvo = e.target;
    if (
      alvo instanceof HTMLElement &&
      alvo.closest("input, textarea, select, [contenteditable]")
    ) {
      return;
    }
    const dir = DIRECOES[e.key] ?? DIRECOES[e.key.toLowerCase()];
    if (dir) {
      e.preventDefault();
      if (!e.repeat) virar(dir);
    } else if (e.key === " " || e.key === "Enter") {
      // Espaço/Enter num botão focado já clica nele; não alternar duas vezes.
      if (alvo instanceof HTMLButtonElement || e.repeat) return;
      e.preventDefault();
      alternar();
    }
  });
  /** @type {{ x: number, y: number } | null} */
  let toque = null;
  dom.canvas.addEventListener(
    "touchstart",
    (e) => {
      const t = e.changedTouches[0];
      toque = { x: t.clientX, y: t.clientY };
    },
    { passive: true },
  );
  dom.canvas.addEventListener("touchmove", (e) => e.preventDefault(), {
    passive: false,
  });
  dom.canvas.addEventListener("touchend", (e) => {
    if (!toque) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - toque.x;
    const dy = t.clientY - toque.y;
    toque = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) {
      alternar(); // toque curto: continuar/pausar
      return;
    }
    virar(
      Math.abs(dx) > Math.abs(dy)
        ? { x: Math.sign(dx), y: 0 }
        : { x: 0, y: Math.sign(dy) },
    );
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pausar();
  });
  window.addEventListener("resize", () => {
    if (estado.aba === "jogo" && partida) {
      dimensionar();
      desenhar();
    }
  });

  return { iniciar, pausar, atualizarHud };
})();

// ---------- status no rodapé (Lit, import dinâmico) ----------
// Componente web de verdade, sem card: disponibilidade + horário
// local ao vivo. Se o pacote local falhar ou demorar, o texto de reserva no
// HTML continua visível e o resto da página não fica refém dele.
async function iniciarLit() {
  try {
    const { LitElement, html, css } = await import("lit");
    class BrunoStatus extends LitElement {
      static properties = {
        hora: { state: true },
        emIngles: { state: true },
      };

      static styles = css`
        :host {
          display: block;
        }
        .status {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          white-space: nowrap;
        }
        .ponto {
          width: 7px;
          height: 7px;
          flex: none;
          border-radius: 50%;
          background: var(--green);
          box-shadow: 0 0 0 3px
            color-mix(in srgb, var(--green) 18%, transparent);
        }
        time {
          color: var(--muted);
          font-family: var(--font-mono);
        }
      `;

      constructor() {
        super();
        this.hora = "";
        this.emIngles = false;
        /** @type {number | null} */
        this.relogio = null;
        /** @type {MutationObserver | null} */
        this.observadorIdioma = null;
      }

      connectedCallback() {
        super.connectedCallback();
        this.atualizar();
        this.relogio = setInterval(() => this.atualizar(), 30_000);
        this.observadorIdioma = new MutationObserver(() => this.atualizar());
        this.observadorIdioma.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["lang"],
        });
      }

      disconnectedCallback() {
        if (this.relogio !== null) clearInterval(this.relogio);
        this.observadorIdioma?.disconnect();
        super.disconnectedCallback();
      }

      atualizar() {
        this.emIngles = document.documentElement.lang.startsWith("en");
        this.hora = new Intl.DateTimeFormat(this.emIngles ? "en-US" : "pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
          timeZone: "America/Sao_Paulo",
        }).format(new Date());
      }

      render() {
        return html`
          <span class="status">
            <span class="ponto" aria-hidden="true"></span>
            <span>
              ${
                this.emIngles
                  ? "Open to new challenges"
                  : "Aberto a novos desafios"
              }
            </span>
            <span aria-hidden="true">·</span>
            <time>${this.hora} (GMT-3)</time>
          </span>
        `;
      }
    }
    if (!customElements.get("bruno-status")) {
      customElements.define("bruno-status", BrunoStatus);
    }
  } catch {
    // Sem Lit, fica o texto de reserva do rodapé.
  }
}
iniciarLit();

// ---------- seletor PT/EN ----------
function aplicarIdioma() {
  raiz.lang = en() ? "en" : "pt-BR";
  // Texto fixo "PT / EN": o azul marca o idioma ativo.
  exigirElemento(
    document.getElementById("idioma-pt"),
    "#idioma-pt",
  ).classList.toggle("seletor-ativo", !en());
  exigirElemento(
    document.getElementById("idioma-en"),
    "#idioma-en",
  ).classList.toggle("seletor-ativo", en());
  exigirElemento(
    document.getElementById("seletor-idioma"),
    "#seletor-idioma",
  ).setAttribute(
    "aria-label",
    en() ? "Mudar idioma para português" : "Switch language to English",
  );
  traduzirEstaticos();
  desenharProjetos();
  desenharTrajetoria();
  desenharTabela();
  desenharDetalheGrafo();
  Cobrinha.atualizarHud();
  rotularMenu();
  fonteMarkdown.value = estado.markdown[idioma] ?? markdownPadrao[idioma];
  atualizarMarkdown();
  mostrarArquivo();
  atualizarPdfIdioma();
  if (saidaPlaceholder) mostrarPlaceholderSaida();
}
exigirElemento(
  document.getElementById("seletor-idioma"),
  "#seletor-idioma",
).addEventListener("click", () => {
  idioma = en() ? "pt" : "en";
  estado.idioma = idioma;
  salvarEstado();
  const url = new URL(location.href);
  if (en()) url.searchParams.set("lang", "en");
  else url.searchParams.delete("lang");
  history.replaceState(null, "", url);
  aplicarIdioma();
});
if (en()) aplicarIdioma();
// Restaura a aba salva por último, com tudo já definido: o painel
// certo abre de primeira (o script inline no <head> evita o flash)
// e Monaco/terminal/PDF nascem já com o estado restaurado.
ativarAba(estado.aba);
salvarEstado();
