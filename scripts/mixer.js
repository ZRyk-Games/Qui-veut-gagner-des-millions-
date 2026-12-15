class Mixer {
  static hasSound = false;

  static sounds = {
    success: new Audio("./sounds/success.mp3"),
    error: new Audio("./sounds/failure.mp3"),
  };

  /**
   *
   * @param {HTMLAudioElement} sound
   */
  static __play__(sound) {
    if (this.hasSound) {
      return Promise.resolve();
    }
    this.hasSound = true;

    return new Promise((resolve) => {
      const soundToPlay = sound;
      const cleanUp = () => {
        this.hasSound = false;
        resolve();
      };
      soundToPlay.currentTime = 0;
      soundToPlay.addEventListener("ended", cleanUp, { once: true });
      soundToPlay.addEventListener("error", cleanUp, { once: true });
      soundToPlay.play().catch((err) => {
        console.error(err);
        cleanUp();
      });
    });
  }

  static playSuccess() {
    return this.__play__(this.sounds.success);
  }

  static playError() {
    return this.__play__(this.sounds.error);
  }
}
