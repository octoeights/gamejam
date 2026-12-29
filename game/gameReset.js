import { stopPassiveIncome } from "./passiveIncome.js";

export function initGameReset() {
    const resetButton = document.getElementById("resetGame");

    resetButton.addEventListener("click", () => {
        const confirmed = confirm(
            "Czy na pewno chcesz usunąć dotychczasowy postęp?"
        );

        if (!confirmed) return;

        stopPassiveIncome();
        localStorage.removeItem("gameSave");

        location.reload();
    });
}