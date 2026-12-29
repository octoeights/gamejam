import { startDrag, moveDrag, stopDrag, handleWheel, resizeCanvas } from "./map/mappingLogic.js";
import { loadAllData } from "./game/localstorage.js";
import { initBusLinesUI } from "./game/busLineUI.js";
import { updateBuses } from "./game/busSimulation.js";
import { drawMap } from "./map/mappingLogic.js";
import { updateMoneyDisplay } from "./game/moneyManagement.js";
import { startPassiveIncome } from "./game/passiveIncome.js";
import { initNotification } from "./game/notification.js";
import { initGameReset } from "./game/gameReset.js";
import "./game/tutorial.js";
import { gameState } from "./game/gameState.js";

window.gameState = gameState;


let lastFrame = performance.now();

const canvas = document.getElementById("canvasOverlay");
canvas.style.touchAction = "none";

function animate(now) {
    const deltaTime = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;

    updateBuses(deltaTime);
    drawMap();

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

canvas.addEventListener("pointerdown", startDrag);
canvas.addEventListener("pointermove", moveDrag);
canvas.addEventListener("pointerup", stopDrag);
canvas.addEventListener("pointercancel", stopDrag);
canvas.addEventListener("wheel", handleWheel, { passive: false });
window.addEventListener("resize", resizeCanvas);



initNotification();
initGameReset();

loadAllData();

updateMoneyDisplay();

startPassiveIncome();

initBusLinesUI();

resizeCanvas();
