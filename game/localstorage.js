
import { gameState } from "./gameState.js";
import { Bus } from "../data/publicTransport.js";

export function saveAllData() {
    const data = {
        money: gameState.money,
        purchasedStops: [...gameState.purchasedStops],
        purchasedLines: [...gameState.purchasedLines],
        unlockedDistricts: [...gameState.unlockedDistricts],
        districtsToUnlock: gameState.districtsToUnlock,

        busesByLine: Object.fromEntries(
            Object.entries(gameState.busesByLine).map(([lineId, buses]) => [
                lineId,
                buses.map(bus => ({
                    velocity: bus.velocity,
                    line: bus.line,
                    yearOfProduction: bus.yearOfProduction
                }))
            ])
        )
    };

    localStorage.setItem("gameSave", JSON.stringify(data));
}

export function loadAllData() {
    const savedData = localStorage.getItem("gameSave");

    if (!savedData) return false;

    const data = JSON.parse(savedData);

    gameState.money = data.money;
    gameState.purchasedStops = new Set(data.purchasedStops ?? []);
    gameState.purchasedLines = new Set(data.purchasedLines ?? []);
    gameState.unlockedDistricts = new Set(data.unlockedDistricts ?? []);
    gameState.districtsToUnlock = data.districtsToUnlock ?? [];

    gameState.busesByLine = Object.fromEntries(
        Object.entries(data.busesByLine ?? {}).map(([lineId, buses]) => [
            lineId,
            buses.map(bus => new Bus(
                bus.velocity,
                bus.line,
                bus.yearOfProduction
            ))
        ])
    );

    return true;
}

