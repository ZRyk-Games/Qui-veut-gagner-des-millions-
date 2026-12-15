class Tools {
  /**
   * Mélange un tableau
   * @param {Array} array
   */
  static shuffle(array) {
    let currentIndex = array.length;

    while (currentIndex != 0) {
      let randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;

      [array[currentIndex], array[randomIndex]] = [
        array[randomIndex],
        array[currentIndex],
      ];
    }
  }

  /**
   * Mélange n fois un tableau d'objets
   * @param {number} range
   * @param {Array} array
   */
  static multiShuffle(range, array) {
    for (let i = 0; i < range; i++) {
      Tools.shuffle(array);
    }
  }
}
