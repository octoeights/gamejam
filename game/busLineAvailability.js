import { busLines } from "../data/busLines.js";
import { gameState } from "./gameState.js";

export function getLineStopCount(lineId) {
    const line = busLines[lineId];

    if (!line) return 0;

    const allStopIds = new Set([
        ...line.normalRoute.routeIdsOrder,
        ...line.reversedRoute.routeIdsOrder
    ].filter(id => id !== ""));

    return [...allStopIds].filter(id =>
        gameState.purchasedStops.has(id)
    ).length;
}

export function getMaxBuses(purchasedStopsCount) {
    return Math.max(1, Math.floor(purchasedStopsCount / 3));
}

export function getLineBusInfo(lineId) {
    const purchasedStops = getLineStopCount(lineId);
    const maxBuses = getMaxBuses(purchasedStops);
    const ownedBuses = gameState.busesByLine[lineId]?.length ?? 0;
    const purchased = gameState.purchasedLines.has(lineId);

    return {
        purchasedStops,
        maxBuses,
        ownedBuses,
        purchased,
        canBuy: ownedBuses < maxBuses
    };
}

export function getAvailableBusLines() {
    const availableLines = [];

    for (const [lineId, line] of Object.entries(busLines)) {
        const purchasedStops = getLineStopCount(lineId);

        if (purchasedStops === 0) continue;

        const busInfo = getLineBusInfo(lineId);

        availableLines.push({
            id: lineId,
            normalName: line.normalRoute.routeName,
            reversedName: line.reversedRoute.routeName,
            ...busInfo
        });
    }

    availableLines.sort(
        (a, b) => b.purchasedStops - a.purchasedStops
    );

    return availableLines;
}