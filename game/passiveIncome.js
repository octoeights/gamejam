import { gameState } from "./gameState.js";
import { economyConfig } from "./economyConfig.js";
import { addMoney } from "./moneyManagement.js";
import { saveAllData } from "./localstorage.js";

let incomeInterval = null;

export function calculatePassiveIncome() {
    const stopCount = gameState.purchasedStops.size;

    const busCount = Object.values(gameState.busesByLine)
        .reduce((total, buses) => total + buses.length, 0);

    const lineCount = gameState.purchasedLines.size;

    return (
        stopCount * economyConfig.stopIncome +
        busCount * economyConfig.busIncome +
        lineCount * economyConfig.lineIncome
    );
}

export function startPassiveIncome() {
    if (incomeInterval !== null) return;

    incomeInterval = setInterval(() => {
        const income = calculatePassiveIncome();

        if (income <= 0) return;

        addMoney(income);
        saveAllData();
    }, 1000);
}

export function stopPassiveIncome() {
    if (incomeInterval !== null) {
        clearInterval(incomeInterval);
        incomeInterval = null;
    }
}