export const economyConfig = {
    stopBasePrice: 5000,

    districtStopMultipliers: {
        "Chorzów Batory": 1,
        "Centrum": 4,
        "Chorzów II": 10,
        "Chorzów Stary": 23,
        "Park Śląski (WPKiW)": 177.5
    },

    lineBasePrice: 15000,
    busBasePrice: 8000,

    districtProgressMultiplier: 0.2,
    additionalBusMultiplier: 0.375,

    stopIncome: 20,
    busIncome: 50,
    lineIncome: 80
};

export function getProgressMultiplier(unlockedDistrictCount) {
    return 1 + economyConfig.districtProgressMultiplier *
        Math.max(0, unlockedDistrictCount - 1);
}

export function roundPrice(price) {
    return Math.ceil(price / 1000) * 1000;
}