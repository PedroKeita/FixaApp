import type { Confidence, ErrorReason } from '../../domain/attempt/Attempt';

export const messages = {
  navigation: {
    label: 'Navegação principal',
    home: 'Início',
    bank: 'Banca',
    notebook: 'Caderno',
    performance: 'Desempenho',
    authoring: 'Cadastro',
  },
  opening: {
    title: 'Bem-vindo ao FixaApp',
    subtitle:
      'Seu lugar para organizar, resolver e revisar as próprias questões. Sem conta: tudo fica neste aparelho.',
    nameLabel: 'Como você quer ser chamado?',
    namePlaceholder: 'Seu nome',
    tryNow: 'Resolver 3 questões de exemplo',
    skip: 'Ir direto para o início',
    iphoneTitle: 'No iPhone',
    iphoneText:
      'No Safari, abra Compartilhar e escolha Adicionar à Tela de Início.',
  },
  home: {
    greeting: (name: string) => `Olá, ${name}`,
    goalTitle: 'Meta de hoje',
    goalProgress: (done: number, goal: number) => `${done} de ${goal} questões`,
    goalDone: 'Meta cumprida. Excelente!',
    goalLabel: 'Meta diária',
    streak: (days: number) =>
      days === 1 ? '1 dia seguido' : `${days} dias seguidos`,
    streakHint: 'Conta cada dia em que você cumpre a meta.',
    reviewTitle: 'Revisão de hoje',
    reviewDue: (count: number) =>
      count === 1 ? '1 questão para revisar' : `${count} questões para revisar`,
    reviewEmpty: 'Nada vencido. Os erros voltam no dia certo.',
    reviewNow: 'Revisar agora',
    quickTitle: 'Estudo rápido',
    quickText: '10 questões que você ainda não resolveu, em ordem aleatória.',
    quickStart: 'Começar 10 novas',
    accuracy: 'Acerto geral',
    answered: 'Respondidas',
    openBank: 'Montar sessão na banca',
  },
  bank: {
    title: 'Banca de questões',
    filters: 'Filtros',
    cycle: 'Ciclo / semestre',
    subject: 'Disciplina',
    topic: 'Assunto',
    source: 'Fonte',
    difficulty: 'Dificuldade',
    status: 'Status',
    all: 'Todos',
    session: 'Sessão',
    mode: 'Modo',
    modeStudy: 'Estudo',
    modeStudyHint: 'Correção e explicação a cada questão.',
    modeExam: 'Prova',
    modeExamHint: 'Sem correção até o final, como no dia da prova.',
    progress: 'Situação',
    progressAll: 'Todas',
    progressUnanswered: 'Não resolvidas',
    progressWrong: 'Erradas',
    progressCorrect: 'Acertadas',
    order: 'Ordem',
    orderOriginal: 'Original',
    orderRandom: 'Aleatória',
    limit: 'Quantidade',
    limitAll: 'Todas',
    found: (count: number) =>
      count === 1 ? '1 questão na sessão' : `${count} questões na sessão`,
    drafts: (count: number) =>
      `${count} sem gabarito ficam de fora até serem completadas.`,
    start: 'Resolver questões',
    clear: 'Limpar filtros',
  },
  solve: {
    title: 'Resolução',
    position: (index: number, total: number) => `Questão ${index} de ${total}`,
    empty: 'Não há questões nesta sessão.',
    back: 'Voltar',
    save: 'Salvar',
    saved: 'Salva',
    strike: (text: string) => `Riscar ${text}`,
    unstrike: (text: string) => `Desfazer risco de ${text}`,
    confidenceTitle: 'Responder com',
    correct: 'Correto',
    incorrect: 'Incorreto',
    correctAnswer: (letter: string) => `Gabarito: ${letter}`,
    confidentError:
      'Você tinha certeza e errou. Esse é o erro que mais ensina: leia a explicação com calma.',
    luckyGuess: 'Acertou, mas sem segurança. Ela volta para revisão.',
    reasonTitle: 'Por que você errou?',
    noteLabel: 'Minha anotação',
    notePlaceholder: 'Algo para lembrar desta questão…',
    reference: (text: string) => `Referência: ${text}`,
    next: 'Próxima',
    finish: 'Ver resultado',
    shortcuts:
      'Atalhos: A–E escolhe · 1 certeza · 2 dúvida · 3 chute · Enter avança · S salva',
    exit: 'Encerrar sessão',
  },
  summary: {
    title: 'Resultado da sessão',
    score: (correct: number, total: number) =>
      `${correct} de ${total} corretas`,
    yourAnswer: (letter: string) => `Sua resposta: ${letter}`,
    redoErrors: 'Refazer erros',
    done: 'Concluir',
  },
  notebook: {
    title: 'Caderno',
    errorsTab: 'Erros',
    savedTab: 'Salvas',
    errorsEmpty: 'Nenhum erro ainda. Quando errar, a questão aparece aqui.',
    savedEmpty: 'Nenhuma questão salva. Use "Salvar" durante a resolução.',
    wrongTimes: (count: number) =>
      count === 1 ? 'errou 1 vez' : `errou ${count} vezes`,
    noReason: 'Motivo não informado',
    solveAll: 'Resolver todas',
    print: 'Exportar PDF',
    remove: 'Remover',
  },
  performance: {
    title: 'Desempenho',
    accuracy: 'Acerto geral',
    answered: 'Respondidas',
    due: 'Para revisar',
    bySubject: 'Acerto por disciplina',
    empty: 'Responda questões para ver seu desempenho.',
    attempts: (count: number) =>
      count === 1 ? '1 resposta' : `${count} respostas`,
    reasons: 'Por que você erra',
    reasonsEmpty: 'Informe o motivo dos erros para ver o padrão.',
    calibration: 'Confiança × acerto',
    calibrationHint:
      'Se o acerto com "certeza" for baixo, você está confiante demais em algum tema.',
  },
  authoring: {
    formTitle: 'Nova questão',
    statement: 'Enunciado',
    subject: 'Disciplina',
    topic: 'Assunto',
    cycle: 'Ciclo / semestre',
    source: 'Fonte',
    choice: (letter: string) => `Alternativa ${letter}`,
    correctLabel: (letter: string) => `Marcar ${letter} como correta`,
    addChoice: 'Adicionar alternativa',
    removeChoice: (letter: string) => `Remover alternativa ${letter}`,
    explanation: 'Explicação',
    reference: 'Referência',
    save: 'Salvar questão',
    required: 'Preencha enunciado, disciplina e pelo menos duas alternativas.',
    savedPublished: 'Questão salva e pronta para resolver.',
    savedDraft:
      'Questão salva como rascunho: marque o gabarito para resolvê-la.',
    importTitle: 'Importar planilha ou pacote',
    importText: 'Arquivos CSV ou JSON de pacote.',
    imported: (count: number) => `${count} questões importadas.`,
    duplicates: (ids: string) =>
      `Importação cancelada: IDs já existentes ou repetidos (${ids}).`,
    backupTitle: 'Backup',
    backupText:
      'Seus dados ficam só neste aparelho. Faça backup com frequência e use-o para levar o estudo a outro aparelho.',
    createBackup: 'Baixar backup',
    mergeBackup: 'Juntar backup',
    replaceBackup: 'Substituir por backup',
    confirmReplace: (questions: number, attempts: number) =>
      `Isso substitui todos os dados deste aparelho por ${questions} questões e ${attempts} respostas. Continuar?`,
    restored: 'Backup restaurado.',
    merged: (questions: number, attempts: number, conflicts: number) =>
      `Backup juntado: ${questions} questões e ${attempts} respostas novas.` +
      (conflicts
        ? ` ${conflicts} questões com mesmo ID mantiveram a versão deste aparelho.`
        : ''),
  },
  confidence: {
    sure: 'Certeza',
    unsure: 'Dúvida',
    guess: 'Chute',
  } satisfies Record<Confidence, string>,
  errorReason: {
    knowledge: 'Não sabia',
    confusion: 'Confundi conceitos',
    misread: 'Li errado / desatenção',
    guess: 'Chutei',
  } satisfies Record<ErrorReason, string>,
  dataProblems: 'Alguns dados salvos estavam corrompidos e foram ignorados:',
  dismiss: 'Entendi',
} as const;

export function choiceLetter(index: number): string {
  return String.fromCharCode(65 + index);
}
