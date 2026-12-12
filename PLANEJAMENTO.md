# Planejamento do projeto

## Objetivo

Criar uma banca de questões para estudantes de medicina com filtros, resolução,
comentários, revisão de erros e acompanhamento de desempenho. O produto terá
interface React compartilhada entre PWA e Tauri, armazenamento local e
importação/exportação por arquivos.

## Entregáveis da primeira versão

- Primeira abertura com nome do usuário e importação de pacote.
- Início com continuação do estudo, acerto geral e atalho para erros.
- Banca com filtros por ciclo, disciplina, assunto, fonte, dificuldade e status.
- Resolução com uma questão por vez, correção imediata e referência.
- Marcação de alternativas, caderno de erros e itens salvos.
- Desempenho geral e por disciplina.
- Cadastro de questões pelo formulário.
- Importação por planilha e pacote.
- Backup e restauração.
- Instalador para Windows e PWA instalável no iPhone.

## Ordem de implementação

### 1. Base técnica

- Definir workspace do monorepo e ferramentas de versão.
- Configurar React, TypeScript, Vite, Vitest e Testing Library.
- Configurar ESLint, Prettier, Lefthook e as regras de limites.
- Configurar GitHub Actions para pull requests.
- Configurar Tauri e o armazenamento SQLite.
- Configurar IndexedDB para a PWA.
- Criar uma porta de armazenamento e implementações em memória, IndexedDB e SQLite.
- Criar exemplos fictícios de questões.

**Pronto quando:**

- a aplicação inicia em modo web;
- os comandos de lint, tipo, teste e build passam;
- a suíte de contrato cobre as três implementações de armazenamento;
- o CI executa os controles definidos no projeto.

### 2. Protótipo navegável

- Criar o tema claro, o tema escuro e os componentes compartilhados.
- Criar as rotas das cinco telas principais.
- Criar estados de navegação com dados fictícios.
- Implementar a primeira abertura e os textos de instalação no iPhone.
- Validar layout, contraste, foco do teclado e fluxo principal.

**Pronto quando:**

- todas as telas principais são navegáveis;
- os componentes seguem o visual definido;
- os testes de componente cobrem os principais cliques;
- não há erros de acessibilidade ou layout crítico.

### 3. Banca e resolução

- Modelar questão, alternativa, tentativa e filtros puros no domínio.
- Implementar filtros combináveis e contagem dos resultados.
- Implementar progresso e navegação entre questões.
- Implementar correção imediata com ícone e texto.
- Exibir explicação, referência e ano quando disponíveis.
- Permitir riscar alternativas.
- Salvar o progresso da resolução.

**Pronto quando:**

- todas as regras de filtro são testadas com dados puros;
- uma questão pode ser respondida e corrigida;
- o progresso é preservado;
- o fluxo principal passa no Playwright.

### 4. Cadastro, importação e backup

- Criar o formulário de cadastro de questão pessoal.
- Validar planilhas e pacotes por esquema antes de gravar.
- Confirmar gabarito ausente como rascunho.
- Gerar pacotes oficiais sem permitir alterações nas questões externas.
- Implementar exportação e restauração de backup.
- Informar erros de entrada com identificação da questão.

**Pronto quando:**

- entradas inválidas não alteram o banco;
- planilha, pacote e backup passam pelos mesmos limites de validação;
- uma pessoa consegue criar, exportar e restaurar dados;
- o fluxo crítico funciona sem internet.

### 5. Revisão e desempenho

- Criar o caderno automático de erros.
- Permitir revisar itens salvos.
- Calcular acerto geral e por disciplina.
- Persistir e reconstruir o resumo de desempenho.

**Pronto quando:**

- respostas incorretas entram no caderno automaticamente;
- erros e itens salvos podem ser revisados;
- os cálculos usam funções puras e têm testes;
- disciplina com dados insuficientes recebe um estado explícito.

### 6. Windows e piloto

- Gerar o instalador assinado ou preparado para distribuição piloto.
- Validar atualização e funcionamento offline.
- Conduzir teste manual da versão do computador.
- Importar 100 a 200 questões autorizadas em duas ou três disciplinas.
- Coletar falhas de fluxo e confirmar perda mínima de dados.

**Pronto quando:**

- o instalador inicia em Windows;
- o teste manual é registrado;
- importar, responder, revisar e restaurar funcionam no piloto;
- os principais erros encontrados ganham testes de regressão.

### 7. PWA para iPhone

- Hospedar a PWA em serviço estático gratuito.
- Configurar manifesto, ícones e modo offline.
- Validar instalação pelo Safari.
- Validar backup e restauração no iPhone.

**Pronto quando:**

- a PWA pode ser adicionada à tela inicial;
- o estudo e a sincronização local continuam offline;
- os dados podem ser exportados e restaurados por arquivo;
- os fluxos críticos passam no Playwright.

### 8. Mac

- Preparar build do Tauri no macOS ou em serviço de build.
- Validar assinatura e abertura do aplicativo.
- Repetir os fluxos críticos da versão web e do instalador.

**Pronto quando:**

- o instalador abre no Mac;
- dados locais podem ser criados e restaurados;
- o resultado da verificação manual é registrado.

## Organização de código

```text
src/
  app/
  domain/
    question/
    attempt/
    stats/
    package/
  features/
    bank/
    solve/
    review/
    performance/
    authoring/
  storage/
    ports/
    indexeddb/
    sqlite/
    memory/
  shared/
    ui/
    lib/
    i18n/
```

As dependências devem seguir `app -> features -> domain`. O domínio não depende
de React, armazenamento ou fontes externas. Interfaces externas entram por
injeção no aplicativo.

## Sequência de tarefas técnicas

1. Criar o repositório e o workspace.
2. Configurar ferramentas, lint, testes e CI.
3. Criar os modelos e as regras puras do domínio.
4. Criar as portas de armazenamento e os contratos em memória.
5. Implementar IndexedDB.
6. Implementar SQLite no Tauri.
7. Criar componentes compartilhados e i18n.
8. Implementar as rotas e o protótipo.
9. Conectar banco, resolução e revisão.
10. Implementar formulário, planilha, pacote e backup.
11. Criar testes ponta a ponta.
12. Preparar PWA e instaladores.

## Contratos iniciais

### Question

- `id`
- `statement`
- `image`
- `choices`
- `correctChoiceId`
- `explanation`
- `reference`
- `cycle`
- `subject`
- `topic`
- `source`
- `year`
- `difficulty`
- `status`
- `origin`

### Storage

- listar questões;
- obter uma questão por identificador;
- salvar uma questão;
- salvar uma tentativa;
- listar tentativas;
- listar erros;
- listar itens salvos;
- criar ou restaurar um backup.

As interfaces devem aceitar dependências necessárias por parâmetro e não devem
usar relógio, aleatoriedade ou banco diretamente em funções de domínio.

## Qualidade obrigatória

- Código em inglês e textos da interface centralizados em i18n.
- Comentários e documentação em português.
- Strict mode, `noUncheckedIndexedAccess` e ausência de `any`.
- Arquivos de código com até 200 linhas e funções com até 40 linhas.
- No máximo sete arquivos de código por pasta.
- Teste ao lado da implementação.
- Cobertura mínima geral de 80%.
- Cobertura do domínio em TypeScript de 95%.
- Cobertura de unidade e integração em Rust de 90%.
- Nenhum erro de lint, formato ou tipagem no merge.
- Todo bug corrigido recebe teste de regressão.

## Fluxos ponta a ponta

1. Importar um pacote fictício.
2. Filtrar questões por disciplina e assunto.
3. Responder uma questão correta e outra incorreta.
4. Ler comentário e referência.
5. Confirmar que o erro aparece no caderno.
6. Riscar uma alternativa e prosseguir.
7. Abrir desempenho geral e por disciplina.
8. Criar backup.
9. Remover dados locais.
10. Restaurar backup e confirmar a recuperação.

## Riscos e respostas

| Risco                                               | Resposta                                               |
| --------------------------------------------------- | ------------------------------------------------------ |
| Dados locais podem ser perdidos                     | Backups explícitos e restauração verificada            |
| Conteúdo protegido pode ser publicado indevidamente | Publicação apenas por conteúdo próprio ou licenciado   |
| A PWA não abre no iPhone                            | Validar manifesto e instruções de instalação no Safari |
| O Windows bloqueia aplicativo sem assinatura        | Informar no piloto e avaliar assinatura comercial      |
| A assinatura da Apple encarece a distribuição       | Manter PWA como primeira versão no iPhone              |
| A versão do Mac precisa de macOS                    | Usar Mac ou serviço de build de macOS                  |
| Dados históricos podem existir no Git               | Não incluir PDFs, livros ou pacotes protegidos         |

## Critérios de pronto

- Estrutura e ferramentas configuradas.
- Testes escritos e passando.
- Formato, lint e tipagem sem avisos.
- Limites de arquivos e funções respeitados.
- Fluxos críticos validados em PWA e desktop.
- Conteúdo de piloto autorizado.
- CI verde em pull request.
