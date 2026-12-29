export const gameState = {
    money: 20000,

    purchasedStops: new Set(["13"]),
    purchasedLines: new Set(),

    unlockedDistricts: new Set(["Chorzów Batory"]),

    districtsToUnlock: [ "Centrum", "Chorzów II", "Chorzów Stary", "Park Śląski (WPKiW)" ],

    busesByLine: {}
};