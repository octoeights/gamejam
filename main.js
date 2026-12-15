import { busStops } from "./data/busStops.js";
import { busLines, tramLines } from "./data/busLines.js";
import { Bus, Tram } from "./data/publicTransport.js";
import { startDrag, moveDrag, stopDrag, handleWheel, resizeCanvas } from "./map/mappingLogic.js";
import { loadAllData } from "./game/localstorage.js";
import { initBusLinesUI } from "./game/busLineUI.js";

const canvas = document.getElementById("canvasOverlay");
canvas.style.touchAction = "none";

canvas.addEventListener("pointerdown", startDrag);
canvas.addEventListener("pointermove", moveDrag);
canvas.addEventListener("pointerup", stopDrag);
canvas.addEventListener("pointercancel", stopDrag);
canvas.addEventListener("wheel", handleWheel, { passive: false });
window.addEventListener("resize", resizeCanvas);

console.log("dobranocpapa ~ 06.12.2026")
console.log("")


loadAllData();
initBusLinesUI();

resizeCanvas();
