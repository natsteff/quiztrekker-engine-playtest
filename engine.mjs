export const themes = ["light", "dark"];

export function validatePack(pack) {
  const filled = value => typeof value === "string" && value.trim().length > 0;
  if (pack?.version !== 1 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pack.id ?? "") ||
      !filled(pack.name) || !Array.isArray(pack.questions) || !pack.questions.length ||
      (pack.defaultTheme !== undefined && !themes.includes(pack.defaultTheme))) {
    throw new Error("Invalid quiz pack metadata");
  }
  for (const question of pack.questions) {
    if (!filled(question?.prompt) || !Array.isArray(question.choices) ||
        question.choices.length < 2 || !Array.from(question.choices).every(filled) ||
        new Set(question.choices).size !== question.choices.length ||
        !Number.isInteger(question.correct) || question.correct < 0 ||
        question.correct >= question.choices.length ||
        (question.notes !== undefined && !filled(question.notes)) ||
        (question.reference !== undefined &&
          (!filled(question.reference?.src) || !filled(question.reference?.alt)))) {
      throw new Error(`Invalid question in ${pack.id}`);
    }
  }
  return pack;
}

export function createQuiz(pack) {
  validatePack(pack);
  let index = 0;
  let score = 0;
  let result;
  return {
    get index() { return index; },
    get score() { return score; },
    get question() { return pack.questions[index]; },
    get result() { return result; },
    submit(choice) {
      const question = this.question;
      if (!question || result || !Number.isInteger(choice) ||
          choice < 0 || choice >= question.choices.length) return;
      const correct = choice === question.correct;
      result = Object.freeze({
        correct,
        selected: question.choices[choice],
        expected: question.choices[question.correct],
      });
      score += Number(correct);
      return result;
    },
    next() {
      if (!result) return;
      index += 1;
      result = undefined;
    },
  };
}

export function resolveTheme(pack, preference) {
  return themes.includes(preference) ? preference : pack.defaultTheme ?? "light";
}
