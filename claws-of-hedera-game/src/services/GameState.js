// Singleton game state — tracks progression through 5 houses
const gameState = {
  currentAct: 0,
  highestUnlocked: 1,
  housesCompleted: { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false },
  selectedBidder: null,
  playerName: 'Judge',

  completeHouse(id) {
    this.housesCompleted[id] = true;
    if (id < 6) {
      this.highestUnlocked = Math.max(this.highestUnlocked, id + 1);
    }
    this.currentAct = id;
  },

  isUnlocked(id) {
    return id <= this.highestUnlocked;
  },

  isCompleted(id) {
    return this.housesCompleted[id] === true;
  },

  reset() {
    this.currentAct = 0;
    this.highestUnlocked = 1;
    this.housesCompleted = { 1: false, 2: false, 3: false, 4: false, 5: false, 6: false };
    this.selectedBidder = null;
  }
};

export default gameState;
