class QuestionJson {
  /**
   *
   * @param {string} question
   * @param {number} level
   * @param {string} p1
   * @param {string} p2
   * @param {string} p3
   * @param {string} p4
   * @param {'A' | 'B' | 'C' | 'D'} value
   * @param {string} explain
   */
  constructor(question, level, p1, p2, p3, p4, value, explain) {
    this.question = question;
    this.level = level;
    this.p1 = p1;
    this.p2 = p2;
    this.p3 = p3;
    this.p4 = p4;
    this.value = value;
    this.explain = explain;
  }

  /**
   * @returns {Question}
   */
  mapToQuestion() {
    return new Question(
      this.question,
      this.level,
      this.p1,
      this.p2,
      this.p3,
      this.p4,
      this.value,
      this.explain,
    );
  }

  /**
   *
   * @param {QuestionJson} q
   */
  static from(q) {
    return new QuestionJson(
      q.question,
      q.level,
      q.p1,
      q.p2,
      q.p3,
      q.p4,
      q.value,
      q.explain,
    );
  }
}
