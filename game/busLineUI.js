
import { getAvailableBusLines } from "./busLineAvailability.js";
import { buyBus, buyLine, getBusPrice, getLinePrice } from "./busPurchase.js";
import { gameState } from "./gameState.js";

const modal = document.getElementById("busLinesModal");
const container = document.getElementById("busLinesList");

export function renderBusLines() {
    container.innerHTML = "";

    const lines = getAvailableBusLines();

    if (!lines.length) {
        container.textContent = "Nie masz jeszcze dostępnych linii autobusowych.";
        return;
    }

    for (const line of lines) {
        const purchased = gameState.purchasedLines.has(line.id);
        const price = purchased
            ? getBusPrice(line.id)
            : getLinePrice(line.id);

        const element = document.createElement("div");
        element.className = "bus-line";

        element.innerHTML = `
            <h3>Linia ${line.id}</h3>
            <p>${line.normalName}</p>
            <p>${line.reversedName}</p>
            <p>Kupione przystanki: ${line.purchasedStops}</p>
            <p>Autobusy: ${line.ownedBuses}/${line.maxBuses}</p>
            <button ${purchased && !line.canBuy ? "disabled" : ""}>
                ${purchased && !line.canBuy ? "maksymalna ilość autobusów" : `${purchased ? "Kup autobus" : "Kup linię"} (${price} zł)`}
            </button>
        `;

        element.querySelector("button").addEventListener("click", () => {
            const success = purchased
                ? buyBus(line.id)
                : buyLine(line.id);

            if (success) renderBusLines();
        });

        container.appendChild(element);
    }
}

export function openBusLines() {
    renderBusLines();
    modal.hidden = false;
}

export function closeBusLines() {
    modal.hidden = true;
}

export function initBusLinesUI() {
    document.getElementById("busLinesToggle")
        .addEventListener("click", openBusLines);

    document.getElementById("busLinesClose")
        .addEventListener("click", closeBusLines);

    modal.querySelector(".bus-lines-backdrop")
        .addEventListener("click", closeBusLines);
}
