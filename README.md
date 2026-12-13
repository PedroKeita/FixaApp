# FixaApp

Aplicativo local de estudo por questões para estudantes de medicina. A pessoa
filtra questões, responde uma de cada vez, confere o comentário e a referência,
e revisa erros e questões salvas.

O projeto está em desenvolvimento. Este README descreve o estado atual do
código; recursos marcados como planejados ainda não devem ser considerados
disponíveis.

Para contexto completo de produto, arquitetura, formatos, limitações e plano
de continuidade, consulte [CONTEXTO_DO_PROJETO.md](./CONTEXTO_DO_PROJETO.md).

## Situação atual

| Área                          | Estado                                           |
| ----------------------------- | ------------------------------------------------ |
| Interface web React           | Implementada como protótipo navegável            |
| Primeira abertura e navegação | Implementadas                                    |
| Filtros e resolução           | Implementados com questões de exemplo            |
| Cadastro pessoal              | Implementado; novas questões ficam como rascunho |
| Importação                    | JSON de pacote e CSV                             |
| Backup e restauração          | JSON com questões, tentativas e questões salvas  |
| Revisão e desempenho          | Caderno de erros, salvos e estatísticas básicas  |
| Persistência web              | `localStorage` do navegador                      |
| Tauri e instaladores Windows  | Configurados, ainda sem build local validado     |
| PWA, IndexedDB e publicação   | Planejados                                       |
| macOS                         | Planejado                                        |

O conteúdo em `src/app/sampleQuestions.ts` é fictício e serve somente para
desenvolvimento e demonstração.

## Requisitos

- Node.js 24 ou compatível com a versão definida no CI.
- Corepack e pnpm.
- Git para trabalhar com o repositório.

Para buildar a versão desktop Tauri no Windows também são necessários Rust,
MSVC/C++ Build Tools, Windows SDK e WebView2. O workflow de CI executa as
verificações Rust no Ubuntu. A configuração desktop está em evolução e ainda
não substitui a persistência web atual.

## Instalação e execução

Na raiz do repositório:

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Abra `http://127.0.0.1:5174`. O servidor usa endereço IPv4 e porta fixa; não
inicie uma segunda instância do Vite para o mesmo projeto. Se o processo já
estiver em execução, use essa URL ou encerre o processo anterior antes de
iniciar outro.

Com npm, o formato do comando é `npm run dev`, mas pnpm é o gerenciador
esperado e o lockfile oficial é `pnpm-lock.yaml`.

## Comandos

| Comando                             | Descrição                                               |
| ----------------------------------- | ------------------------------------------------------- |
| `corepack pnpm dev`                 | Inicia o servidor de desenvolvimento                    |
| `corepack pnpm build`               | Verifica TypeScript e cria o build web                  |
| `corepack pnpm test`                | Executa os testes                                       |
| `corepack pnpm test:watch`          | Executa testes em modo de observação                    |
| `corepack pnpm test:coverage`       | Executa testes com cobertura                            |
| `corepack pnpm lint`                | Executa ESLint sem aceitar avisos                       |
| `corepack pnpm format`              | Formata os arquivos com Prettier                        |
| `corepack pnpm format:check`        | Verifica formatação sem alterar arquivos                |
| `corepack pnpm tauri:dev`           | Inicia o aplicativo desktop em desenvolvimento          |
| `corepack pnpm tauri:build:windows` | Gera bundles NSIS e MSI no ambiente Windows configurado |

## Recursos disponíveis

### Primeira abertura e navegação

- Solicita um nome e o guarda no navegador.
- Apresenta instruções básicas para instalação no iPhone.
- Navegação entre início, banca, revisão e cadastro.

### Banca e resolução

- Filtros combináveis por ciclo, disciplina, assunto, fonte, dificuldade e
  status.
- Total de resultados atualizado a partir das questões carregadas.
- Resolução sequencial, barra de progresso, seleção e risco de alternativas.
- Correção imediata, explicação e referência cadastrada na questão.

### Cadastro e dados

- Cadastro de questão pessoal como rascunho, sem gabarito confirmado.
- Importação de pacote JSON e planilha CSV.
- Validação de questões e gabaritos antes de aceitar os dados.
- Exportação de backup JSON e restauração validada.
- Questões, tentativas e itens salvos persistidos no `localStorage`.

### Revisão

- Caderno com identificadores únicos das questões erradas.
- Itens salvos durante a resolução.
- Cálculo de acerto geral e por disciplina com base nas tentativas.

## Importação

Pacotes JSON são listas de questões. Cada questão precisa conter identificador,
enunciado, alternativas, explicação, referência, ciclo, disciplina, assunto,
fonte, dificuldade, status e origem. O gabarito pode ser `null`, caso em que a
questão não será corrigida como certa. As alternativas precisam ter IDs e
textos; uma questão precisa ter pelo menos duas.

A planilha suportada atualmente é CSV, com cabeçalho na primeira linha. Os
cabeçalhos usados pelo conversor são:

```text
id,statement,image,choice_a,choice_b,choice_c,choice_d,correctChoiceId,explanation,reference,cycle,subject,topic,source,year,difficulty,status,origin
```

Use vírgula como separador e aspas duplas para campos que contenham vírgulas.
Alternativas C e D podem ficar vazias. Arquivos Excel (`.xlsx`) não são
suportados nesta etapa.

## Dados e privacidade

- Não há login, servidor de conta ou sincronização entre dispositivos.
- Os dados da versão web ficam no armazenamento local do navegador.
- Limpar os dados do site pode apagar questões, tentativas e itens salvos; faça
  backups regulares.
- A restauração substitui os dados conforme o conteúdo do backup.
- O suporte a SQLite no desktop está configurado, mas ainda não está integrado
  ao fluxo da interface.
- Use apenas questões próprias, licenciadas ou cujo uso seja permitido. Não
  publique dados identificáveis de pacientes.

## Estrutura do repositório

```text
.github/workflows/  CI e build Windows por tag
src/
  app/              inicialização, estado da aplicação e questões de exemplo
  domain/           modelos e regras puras de questões, tentativas, pacotes e estatísticas
  features/         telas de banca, resolução, revisão e cadastro
  shared/           textos em português e componentes reutilizáveis
  storage/          portas e implementação em memória
src-tauri/          ponto de entrada Tauri, configuração e bundle desktop
PLANEJAMENTO.md     plano de produto e padrões de engenharia
PILOTO_WINDOWS.md   checklist para validação manual do piloto Windows
```

As dependências devem respeitar `app -> features -> domain`. Regras de negócio
ficam em funções puras no domínio; React e interfaces externas permanecem fora
dele.

## Qualidade e CI

Antes de enviar alterações, execute:

```powershell
corepack pnpm format:check
corepack pnpm lint
corepack pnpm exec tsc -b
corepack pnpm test:coverage
corepack pnpm build
```

O workflow de pull request executa formato, lint, tipos, testes com cobertura e
build web, além de `cargo fmt`, Clippy e `cargo test`. As metas de cobertura do
projeto estão descritas em [PLANEJAMENTO.md](./PLANEJAMENTO.md); a cobertura
atual ainda não atinge as metas definidas.

## Build e distribuição

O workflow `Release` é acionado por tags `v*` e prepara os bundles NSIS e MSI
no Windows do GitHub Actions. Os instaladores são publicados como artifacts do
workflow. Ainda não há publicação automatizada em uma GitHub Release nem
assinatura de código configurada.

O build desktop local depende do MSVC/C++ Build Tools e do Windows SDK. Se o
Tauri não detectar essas ferramentas, execute o app web com `pnpm dev` e use o
workflow Windows para validar o bundle quando as ferramentas locais estiverem
indisponíveis.

## Próximas etapas

1. Validar o instalador Windows e executar o checklist do
   [piloto](./PILOTO_WINDOWS.md).
2. Implementar a PWA, manifesto, cache offline e armazenamento IndexedDB.
3. Validar instalação e backup no iPhone pelo Safari.
4. Preparar e validar o bundle macOS em ambiente macOS.

Para o escopo detalhado, decisões de arquitetura e critérios de pronto, consulte
[PLANEJAMENTO.md](./PLANEJAMENTO.md).
