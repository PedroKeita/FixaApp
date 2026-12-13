# Prompt: converter questões de um livro para o FixaApp

Como usar:

1. Copie o prompt abaixo para a IA (Claude, ChatGPT etc.).
2. Preencha os campos entre `<< >>`.
3. Cole o texto das questões. Se forem muitas, mande de 10 a 20 por vez.
4. Salve a resposta como `livro-capitulo-X.json`.
5. No app, vá em **Cadastro** e importe o arquivo.

O formato segue `src/domain/package/validateQuestion.ts`. Se o validador mudar, atualize este arquivo.

---

````text
Você vai converter questões de múltipla escolha de um livro para um pacote JSON do app FixaApp.

DADOS DO LIVRO
- source (nome do livro/autor/edição): <<ex.: Fundamentos de Enfermagem – Potter, 9ª ed.>>
- cycle (ciclo/módulo de estudo): <<ex.: Ciclo 1>>
- subject (matéria): <<ex.: Enfermagem>>
- prefixo de id: <<ex.: potter-cap3>>

REGRAS DE SAÍDA
1. Responda SOMENTE com um array JSON válido. Nada de texto antes ou depois, e nada de ```.
2. Cada questão segue exatamente este formato:
{
  "id": "<prefixo>-001",
  "statement": "Enunciado completo, fiel ao livro",
  "image": null,
  "choices": [
    { "id": "a", "text": "..." },
    { "id": "b", "text": "..." },
    { "id": "c", "text": "..." },
    { "id": "d", "text": "..." }
  ],
  "correctChoiceId": "b",
  "explanation": "Por que a correta está certa e as outras erradas (curto)",
  "reference": "Capítulo X, página Y",
  "cycle": "<cycle>",
  "subject": "<subject>",
  "topic": "Assunto específico da questão",
  "source": "<source>",
  "year": null,
  "difficulty": "medium",
  "status": "published",
  "origin": "personal"
}
3. Os ids devem ser únicos e sequenciais: <prefixo>-001, <prefixo>-002...
4. Os ids das alternativas são letras minúsculas: "a", "b", "c", "d", "e". Mínimo de 2 alternativas.
5. "correctChoiceId" é a letra do gabarito do livro. Se o livro não trouxer o gabarito, use null e "status": "draft".
   NUNCA invente o gabarito.
6. "difficulty" deve ser "easy", "medium" ou "hard".
7. "year" é um número inteiro (ex.: 2023) ou null. Nunca use texto.
8. "explanation", "reference" e "topic" são obrigatórios como texto. Se não souber, use "".
9. Copie enunciados e alternativas fielmente. Corrija só erros óbvios de digitação/OCR.
10. Para questões com figura, use "image": null e acrescente ao enunciado: "[Figura no livro, p. Y]".
11. Não use aspas duplas sem escape dentro dos textos. Use \" ou aspas simples.

QUESTÕES:
<<cole aqui o texto/foto das questões>>
````

---

## Dicas

- **Fotos do livro:** mande a foto da página junto com o prompt; a IA lê o texto da imagem.
- **Gabarito no fim do livro:** cole a página de respostas junto com as questões.
- **Erro na importação:** o app diz qual campo está inválido. Cole a mensagem de erro para a IA e peça para corrigir o JSON.
- **Vários lotes:** mude o prefixo de id a cada lote (`potter-cap3`, `potter-cap4`) para não sobrescrever questões já importadas.
