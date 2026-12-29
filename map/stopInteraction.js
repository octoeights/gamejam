import { busStops } from "../data/busStops.js";
import { geographicalCoordinatesToDigitalMap } from "./coordinates.js";
import { gameState } from "../game/gameState.js";

export function findClickedStop(mouseX, mouseY, camera, scale, width, height) {
    for (const [districtName, district] of Object.entries(busStops)) {
        if (!gameState.unlockedDistricts.has(districtName)) continue;
        for (const [id, stop] of Object.entries(district)) {
            if (id === "minimalCost") continue;

            const position = geographicalCoordinatesToDigitalMap(
                stop.lat,
                stop.lon
            );

            const screenX =
                (position.x - camera.x) * scale + width / 2;

            const screenY =
                (position.y - camera.y) * scale + height / 2;

            const distance = Math.hypot(
                mouseX - screenX,
                mouseY - screenY
            );

            if (distance <= 12) {
                return {
                    id,
                    ...stop,
                    district: districtName
                };
            }
        }
    }

    return null;
}
