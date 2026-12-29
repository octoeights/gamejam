import { busStops } from "../data/busStops.js";
import { gameState } from "./gameState.js";
import { saveAllData } from "./localstorage.js";
import { renderBusLines } from "./busLineUI.js";
import { updateMoneyDisplay } from "./moneyManagement.js";
import { economyConfig, roundPrice } from "./economyConfig.js";
import { showNotification } from "./notification.js";
import { checkGameCompletion } from "./gameCompletion.js";

export function getStopById(id) {
    for (const district of Object.values(busStops)) {
        if (district[id]) {
            return district[id];
        }
    }

    return null;
}

function getStopName(stopID){
    for (const district of Object.values(busStops)){
        for(const [id, stop] of Object.entries(district)){
            if(id === stopID) return stop.name;
        }
    }

    return null;
}

function getDistrictName(stopID){
    for (const [districtName, district] of Object.entries(busStops)){
        if(district[stopID]) return districtName;
    }
    return null;
}

export function checkDistrictUnlock(districtName){
    const district = busStops[districtName];
    if(!district) return;

    const stopIds = Object.keys(district).filter(id => id !== "minimalCost");
    const allPurchased = stopIds.every(id => gameState.purchasedStops.has(id));

    if(!allPurchased) return;

    const nextDistrict = gameState.districtsToUnlock.shift();

    if (nextDistrict) {
        gameState.unlockedDistricts.add(nextDistrict);
        saveAllData();

        checkGameCompletion();

        showNotification(`Odblokowano nową dzielnicę: ${nextDistrict}!`);
    }
}

export function canBuyStop(stopId) {
    if (gameState.purchasedStops.has(stopId)) {
        return false;
    }

    for (const district of Object.values(busStops)) {
        for (const [sourceId, stop] of Object.entries(district)) {
            if (sourceId === "minimalCost") continue;

            if (!gameState.purchasedStops.has(sourceId)) {
                continue;
            }

            if (stop.routeJoints?.[stopId]) {
                return true;
            }
        }
    }

    return false;
}

export function buyStop(stopId) {
    if (!canBuyStop(stopId)) {
        return false;
    }

    const stop = getStopById(stopId);

    if (!stop) return false;

    const price = getStopPrice(stopId);

    if (gameState.money < price) {
        return false;
    }

    gameState.money -= price;
    updateMoneyDisplay();
    gameState.purchasedStops.add(stopId);
    checkGameCompletion();
    console.log(`zakupiono przystanek: "${getStopName(stopId)}"`)
    saveAllData(gameState);
    renderBusLines();

    const districtName = getDistrictName(stopId);
    checkDistrictUnlock(districtName);

    return true;
}

export function getStopPrice(stopId) {
    const stop = getStopById(stopId);

    if (!stop) return 0;

    const districtName = getDistrictName(stopId);

    const basePrice =
        stop.price ?? economyConfig.stopBasePrice;

    const multiplier =
        economyConfig.districtStopMultipliers[districtName] ?? 1;

    return roundPrice(basePrice * multiplier);
}