import { Bus } from "../data/publicTransport.js";
import { busLines } from "../data/busLines.js";
import { gameState } from "./gameState.js";
import { getLineBusInfo } from "./busLineAvailability.js";

export function buyBus(lineId) {
    const line = busLines[lineId];

    if (!line) return false;

    const info = getLineBusInfo(lineId);

    if (!info.canBuy) return false;

    const price = 500;

    if (gameState.money < price) return false;

    if (!gameState.busesByLine[lineId]) {
        gameState.busesByLine[lineId] = [];
    }

    const bus = new Bus(
        60,
        line.normalRoute.routeIdsOrder,
        2020
    );

    gameState.money -= price;
    gameState.busesByLine[lineId].push(bus);

    return true;
}