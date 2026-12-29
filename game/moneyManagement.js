import { gameState } from "./gameState.js";

export function updateMoneyDisplay() {
    const moneyElement = document.getElementById("moneyAmount");

    if (!moneyElement) return;

    moneyElement.textContent =
        gameState.money.toLocaleString("pl-PL");
}

export function addMoney(amount) {
    gameState.money += amount;
    updateMoneyDisplay();
}

export function spendMoney(amount) {
    if (gameState.money < amount) {
        return false;
    }

    gameState.money -= amount;
    updateMoneyDisplay();

    return true;
}