import { busStops } from "../data/busStops.js";
import { geographicalCoordinatesToDigitalMap } from "./coordinates.js";
import { gameState } from "../game/gameState.js";

function getStopById(id){
    for(const district of Object.values(busStops)){
        if(district[id]) return district[id];
    }
    return null;
}

export function drawRouteJoints(ctx, camera, scale, width, height){
    ctx.save();

    ctx.strokeStyle = "red"
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const district of Object.values(busStops)){
        for (const [id, stop] of Object.entries(district)){
            if (id === "minimalCost" || !stop.routeJoints) continue;  

            for (const [targetId, points] of Object.entries(stop.routeJoints)){
                if (
                    !gameState.purchasedStops.has(id) ||
                    !gameState.purchasedStops.has(targetId)
                ) {
                    continue;
                }
                const target = getStopById(targetId);

                if (!target) continue;

                const route = [[stop.lat, stop.lon], ...points, [target.lat, target.lon]];

                ctx.beginPath();

                route.forEach(([lat, lon], index) => {
                    const position = geographicalCoordinatesToDigitalMap(lat, lon);
                    const x = (position.x - camera.x) * scale + width / 2;
                    const y = (position.y - camera.y) * scale + height / 2;

                    if(index === 0){
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                });

                ctx.stroke();
            }
        }
    }
    ctx.restore();
}