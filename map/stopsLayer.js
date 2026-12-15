import { busStops } from "../data/busStops.js";
import { geographicalCoordinatesToDigitalMap } from "./coordinates.js"
import { gameState } from "../game/gameState.js";

export function drawBusStops(ctx, camera, scale, width, height){
    for (const [districtName, district] of Object.entries(busStops)){
        if(!gameState.unlockedDistricts.has(districtName)) continue;
        for(const [id, stop] of Object.entries(district)){
            if (id === "minimalCost") continue;

            const position = geographicalCoordinatesToDigitalMap(stop.lat, stop.lon);

            const screenX = (position.x - camera.x) * scale + width / 2;
            const screenY = (position.y - camera.y) * scale + height / 2;

            if(screenX < -20 || screenX > width + 20 || screenY < -20 || screenY > height + 20) continue;

            ctx.beginPath();
            ctx.arc(screenX, screenY, 5, 0, Math.PI * 2);

            const built = gameState.purchasedStops.has(id);
            
            ctx.fillStyle = "#e5383549";
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#ffffff49";
            ctx.stroke(); 

            if(built){
            ctx.fillStyle = "#e53935";
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#ffffff";
            ctx.stroke();    
            }
            
        }
    }
}