/** Textos do cadastro, importação e backup. */
export const authoringMessages = {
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
  savedDraft: 'Questão salva como rascunho: marque o gabarito para resolvê-la.',
  importTitle: 'Importar planilha ou pacote',
  importText:
    'Arquivos CSV ou JSON de pacote. Pode escolher vários de uma vez.',
  imported: (count: number, files = 1) =>
    files > 1
      ? `${count} questões importadas de ${files} arquivos.`
      : `${count} questões importadas.`,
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
  listTitle: 'Questões cadastradas',
  search: 'Buscar por enunciado ou disciplina',
  onlyDrafts: 'Só rascunhos',
  draftBadge: 'Rascunho',
  official: 'Oficial',
  edit: 'Editar',
  remove: 'Excluir',
  confirmRemove: (statement: string) =>
    `Excluir a questão "${statement.slice(0, 60)}"? Suas respostas a ela continuam no histórico.`,
  removed: 'Questão excluída.',
  editTitle: 'Editar questão',
  cancel: 'Cancelar',
  updated: 'Questão atualizada.',
  listEmpty: 'Nenhuma questão encontrada.',
  showing: (shown: number, total: number) => `${shown} de ${total}`,
} as const;

export const backupReminderMessages = {
  never: 'Você ainda não fez nenhum backup.',
  daysAgo: (days: number) =>
    days === 1 ? 'Último backup há 1 dia.' : `Último backup há ${days} dias.`,
  text: 'Seus dados ficam só neste aparelho. Um arquivo de backup protege seu progresso.',
  textAtRisk:
    'Seus dados ficam só neste aparelho, e o navegador pode apagá-los se o app ficar sem uso. Faça um backup.',
  action: 'Fazer backup agora',
} as const;
