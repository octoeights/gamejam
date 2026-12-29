import { Bus } from "../data/publicTransport.js";
import { busLines } from "../data/busLines.js";
import { gameState } from "./gameState.js";
import { getLineBusInfo } from "./busLineAvailability.js";
import { saveAllData } from "./localstorage.js";
import { updateMoneyDisplay } from "./moneyManagement.js";
import { economyConfig, getProgressMultiplier, roundPrice } from "./economyConfig.js";
import { checkGameCompletion } from "./gameCompletion.js";

export function getBusPrice(lineId) {
    const busCount =
        gameState.busesByLine[lineId]?.length ?? 0;

    const districtMultiplier =
        getProgressMultiplier(gameState.unlockedDistricts.size);

    const busMultiplier =
        1 + economyConfig.additionalBusMultiplier * busCount;

    return roundPrice(
        economyConfig.busBasePrice *
        districtMultiplier *
        busMultiplier
    );
}

export function buyBus(lineId) {
    const line = busLines[lineId];

    if (!line) return false;

    const info = getLineBusInfo(lineId);

    if (!info.canBuy) return false;

    const price = getBusPrice(lineId);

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

    updateMoneyDisplay();
    saveAllData(gameState);
    checkGameCompletion();

    return true;
}

export function getLinePrice(lineId) {
    const districtMultiplier =
        getProgressMultiplier(gameState.unlockedDistricts.size);

    return roundPrice(
        economyConfig.lineBasePrice * districtMultiplier
    );
}

export function buyLine(lineId) {
    const line = busLines[lineId];

    if (!line) return false;
    if (gameState.purchasedLines.has(lineId)) return false;

    const info = getLineBusInfo(lineId);

    if (info.purchasedStops === 0) return false;
    if (info.maxBuses < 1) return false;

    const price = getLinePrice(lineId);

    if (gameState.money < price) return false;

    const bus = new Bus(
        60,
        line.normalRoute.routeIdsOrder,
        2020
    );

    gameState.money -= price;
    gameState.purchasedLines.add(lineId);
    gameState.busesByLine[lineId] = [bus];

    updateMoneyDisplay();
    saveAllData();
    checkGameCompletion();

    return true;
}

