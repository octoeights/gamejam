import { gameState } from "./gameState.js";
import { showNotification } from "./notification.js";

let completionShown = false;

export function checkGameCompletion() {
    const allDistrictsUnlocked =
        gameState.districtsToUnlock.length === 0;

    const totalBuses = Object.values(gameState.busesByLine)
        .reduce((total, buses) => total + buses.length, 0);

    if (allDistrictsUnlocked && totalBuses >= 102 && !completionShown) {
        completionShown = true;

        showNotification(
            "Gratulacje! Ukończyłeś grę! Dziękujemy za grę!"
        );
    }
}