import { getAvailableBusLines } from "./busLineAvailability.js";
import { buyBus } from "./busPurchase.js";
import { saveAllData } from "./localstorage.js";

const modal = document.getElementById("busLinesModal");
const container = document.getElementById("busLinesList");

export function renderBusLines() {
    container.innerHTML = "";

    const lines = getAvailableBusLines();

    if (lines.length === 0) {
        container.textContent =
            "Nie masz jeszcze dostępnych linii autobusowych.";
        return;
    }

    for (const line of lines) {
        const element = document.createElement("div");

        element.className = "bus-line";

        element.innerHTML = `
            <h3>Linia ${line.id}</h3>

            <p>${line.normalName}</p>
            <p>${line.reversedName}</p>

            <p>
                Autobusy: ${line.ownedBuses}/${line.maxBuses}
            </p>

            <p>
                Kupione przystanki: ${line.purchasedStops}
            </p>

            <button ${line.canBuy ? "" : "disabled"}>
                Kup autobus (500)
            </button>
        `;

        const button = element.querySelector("button");

        button.addEventListener("click", () => {
            if (buyBus(line.id)) {
                saveAllData();
                renderBusLines();
            }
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
    document
        .getElementById("busLinesToggle")
        .addEventListener("click", openBusLines);

    document
        .getElementById("busLinesClose")
        .addEventListener("click", closeBusLines);

    modal
        .querySelector(".bus-lines-backdrop")
        .addEventListener("click", closeBusLines);
}