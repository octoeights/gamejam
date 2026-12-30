import { tileBounds, city, TILE_SIZE, MIN_TILE_ZOOM, MAX_TILE_ZOOM, MAX_TOTAL_SCALE, ZOOM_STEP, camera, tileCache, drag } from "./mappingInfo.js";
import { drawBusStops } from "./stopsLayer.js";
import { findClickedStop } from "./stopInteraction.js";
import { drawRouteJoints } from "./routesLayer.js";
import { canBuyStop, buyStop, getStopPrice } from "../game/stopPurchase.js";
import { gameState } from "../game/gameState.js";
import { drawBuses } from "../game/busSimulation.js";
import { geographicalCoordinatesToDigitalMap } from "./coordinates.js";

let selectedStop = null;
let pointerStart = null;
let purchaseButtonBounds = null;

let pointers = new Map();
let lastPinchDistance = null;
let lastPinchCenter = null;
let gesture = null;

const canvas = document.getElementById("canvasOverlay");
const ctx = canvas.getContext("2d");
let baseScale = 1;

function getScale() {
    return baseScale * camera.zoom;
}

function getPointerDistance(p1, p2) {
    return Math.hypot(
        p2.x - p1.x,
        p2.y - p1.y
    );
}

function getTile(z, x, y) {
    const key = `${z}/${x}/${y}`;

    if (!tileCache[key]) {
        const img = new Image();
        img.onload = drawMap;
        img.onerror = () => console.warn("Nie udało się wczytać:", key);
        img.src = `map/tiles/${z}/${x}/${y}.png`;
        tileCache[key] = img;
    }

    return tileCache[key];
}

function limitZoom() {
    const maxZoom = MAX_TOTAL_SCALE / baseScale;
    camera.zoom = Math.max(1, Math.min(camera.zoom, maxZoom));
}

function limitCamera() {
    const scale = getScale();
    const halfWidth  = window.innerWidth  / (2 * scale);
    const halfHeight = window.innerHeight / (2 * scale);

    if (halfWidth * 2 >= city.width) {
        camera.x = city.centerX;
    } else {
        camera.x = Math.max(city.left + halfWidth, Math.min(camera.x, city.right - halfWidth));
    }

    if (halfHeight * 2 >= city.height) {
        camera.y = city.centerY;
    } else {
        camera.y = Math.max(city.top + halfHeight, Math.min(camera.y, city.bottom - halfHeight));
    }
}

function getTileZoomLevel() {
    const dpr = window.devicePixelRatio || 1;
    const level = Math.floor(MIN_TILE_ZOOM + Math.log2(getScale() * dpr));
    return Math.max(MIN_TILE_ZOOM, Math.min(MAX_TILE_ZOOM, level));
}

function drawTile(img, x, y, tileSize, width, height) {
    const scale = getScale();
    const screenTileSize = tileSize * scale;

    const screenX = (x * tileSize - camera.x) * scale + width / 2;
    const screenY = (y * tileSize - camera.y) * scale + height / 2;

    const drawX = Math.floor(screenX);
    const drawY = Math.floor(screenY);
    const drawW = Math.ceil(screenX + screenTileSize) - drawX;
    const drawH = Math.ceil(screenY + screenTileSize) - drawY;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
}

export function drawMap() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = getScale();

    ctx.clearRect(0, 0, width, height);

    const zoomLevel = getTileZoomLevel();
    const tileSize = TILE_SIZE * Math.pow(2, MIN_TILE_ZOOM - zoomLevel);
    const bounds = tileBounds[zoomLevel];

    const viewLeft   = camera.x - width  / (2 * scale);
    const viewRight  = camera.x + width  / (2 * scale);
    const viewTop    = camera.y - height / (2 * scale);
    const viewBottom = camera.y + height / (2 * scale);

    const firstX = Math.max(Math.floor(viewLeft / tileSize),   bounds.minX);
    const lastX  = Math.min(Math.floor(viewRight / tileSize),  bounds.maxX);
    const firstY = Math.max(Math.floor(viewTop / tileSize),    bounds.minY);
    const lastY  = Math.min(Math.floor(viewBottom / tileSize), bounds.maxY);

    for (let x = firstX; x <= lastX; x++) {
        for (let y = firstY; y <= lastY; y++) {
            const img = getTile(zoomLevel, x, y);

            if (img.complete && img.naturalWidth) {
                drawTile(img, x, y, tileSize, width, height);
            }
        }
    }
    drawRouteJoints(ctx, camera, scale, width, height);
    drawBusStops(ctx, camera, scale, width, height);
    drawBuses(ctx, camera, scale, width, height);
    drawSelectedStop();
}

export function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    baseScale = Math.min(width / city.width, height / city.height);

    limitZoom();
    limitCamera();
    drawMap();
}

export function startDrag(e) {
    canvas.setPointerCapture(e.pointerId);

    pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
    });

    if (pointers.size === 1) {
        gesture = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            moved: false,
            multi: false
        };

        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        drag.active = true;
    }

    if (pointers.size === 2) {
        gesture.multi = true;
        lastPinchDistance = null;
    }
}

export function moveDrag(e) {
    if (!pointers.has(e.pointerId)) return;

    const previous = pointers.get(e.pointerId);

    pointers.set(e.pointerId, {
        x: e.clientX,
        y: e.clientY
    });

    const activePointers = [...pointers.values()];

    if (activePointers.length === 1) {
        const scale = getScale();

        const dx = e.clientX - previous.x;
        const dy = e.clientY - previous.y;

        if (Math.hypot(
            e.clientX - gesture.startX,
            e.clientY - gesture.startY
        ) > 5) {
            gesture.moved = true;
        }

        camera.x -= dx / scale;
        camera.y -= dy / scale;

        limitCamera();
        drawMap();
    }

    if (activePointers.length === 2) {
        const p1 = activePointers[0];
        const p2 = activePointers[1];

        const distance = getPointerDistance(p1, p2);

        if (lastPinchDistance !== null) {
            const rect = canvas.getBoundingClientRect();

            const centerX =
                (p1.x + p2.x) / 2 - rect.left;

            const centerY =
                (p1.y + p2.y) / 2 - rect.top;

            const zoomFactor = Math.pow(
                distance / lastPinchDistance,
                0.9
            );

            zoomAt(centerX, centerY, zoomFactor);
        }

        lastPinchDistance = distance;
    }
}

function handleMapClick(e) {
    const rect = canvas.getBoundingClientRect();

    const mouseX = (e.clientX - rect.left) * (window.innerWidth / rect.width);
    const mouseY = (e.clientY - rect.top) * (window.innerHeight / rect.height);

    if (selectedStop && purchaseButtonBounds) {
        const b = purchaseButtonBounds;

        if (
            mouseX >= b.x &&
            mouseX <= b.x + b.width &&
            mouseY >= b.y &&
            mouseY <= b.y + b.height
        ) {
            if (buyStop(selectedStop.id)) {
                drawMap();
            }

            return;
        }
    }

    selectedStop = findClickedStop(
        mouseX,
        mouseY,
        camera,
        getScale(),
        rect.width,
        rect.height
    );

    drawMap();
}

export function stopDrag(e) {
    if (!pointers.has(e.pointerId)) return;

    let shouldClick = false;

    if (
        e.type === "pointerup" &&
        gesture &&
        !gesture.multi &&
        gesture.pointerId === e.pointerId
    ) {
        const distance = Math.hypot(
            e.clientX - gesture.startX,
            e.clientY - gesture.startY
        );

        shouldClick = distance < 20;
    }

    pointers.delete(e.pointerId);

    if (pointers.size === 0) {
        drag.active = false;
        lastPinchDistance = null;

        if (shouldClick) {
            handleMapClick(e);
        }

        gesture = null;
    }
}

function zoomAt(mouseX, mouseY, zoomFactor) {
    const halfWidth = window.innerWidth / 2;
    const halfHeight = window.innerHeight / 2;

    const oldScale = getScale();

    const mapX = camera.x + (mouseX - halfWidth) / oldScale;
    const mapY = camera.y + (mouseY - halfHeight) / oldScale;

    camera.zoom *= zoomFactor;
    limitZoom();

    const newScale = getScale();

    camera.x = mapX - (mouseX - halfWidth) / newScale;
    camera.y = mapY - (mouseY - halfHeight) / newScale;

    limitCamera();
    drawMap();
}

export function handleWheel(e) {
    e.preventDefault();

    const rect = canvas.getBoundingClientRect();

    zoomAt(
        e.clientX - rect.left,
        e.clientY - rect.top,
        e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP
    );
}

function drawWrappedText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";

    for (const word of words) {
        const testLine = line ? `${line} ${word}` : word;

        if (ctx.measureText(testLine).width > maxWidth && line) {
            ctx.fillText(line, x, y);
            line = word;
            y += lineHeight;
        } else {
            line = testLine;
        }
    }

    if (line) {
        ctx.fillText(line, x, y);
    }
}

function drawSelectedStop() {
    if (!selectedStop) return;

    const padding = 16;
    const boxWidth = 380;
    const boxHeight = 180;

    const scale = getScale();

    
    const position = geographicalCoordinatesToDigitalMap(
        selectedStop.lat,
        selectedStop.lon
    );

    const stopX = (position.x - camera.x) * scale + window.innerWidth / 2;
    const stopY = (position.y - camera.y) * scale + window.innerHeight / 2;

    
    const x = stopX - boxWidth / 2;
    const y = stopY - boxHeight - 20;

    ctx.fillStyle = "#ffffffc5";
    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.roundRect(x, y, boxWidth, boxHeight, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#000000";
    ctx.font = "bold 17px Arial";

    ctx.fillText(selectedStop.name, x + padding, y + 28);

    ctx.font = "13px Arial";
    ctx.fillStyle = "#272727";
    ctx.fillText(
        `Dzielnica: ${selectedStop.district}`,
        x + padding,
        y + 55
    );

    ctx.fillStyle = "#888888";
    ctx.fillText(
        `${selectedStop.lat}, ${selectedStop.lon}`,
        x + padding,
        y + 80
    );

    ctx.fillStyle = "#272727";
    drawWrappedText(
        `Linie: ${selectedStop.lines.join(", ")}`,
        x + padding,
        y + 105,
        boxWidth - padding * 2,
        17
    );

    drawPurchaseButton(x, y + 135);
}

function drawPurchaseButton(x, y) {
    purchaseButtonBounds = {
        x: x + 16,
        y: y,
        width: 180,
        height: 35
    };

    const width = 180;
    const height = 35;

    const stopId = selectedStop.id;
    const purchased = gameState.purchasedStops.has(stopId);
    const available = canBuyStop(stopId);
    const price = getStopPrice(stopId);

    ctx.fillStyle = purchased
        ? "#16a34a"
        : available && gameState.money >= price
            ? "#2563eb"
            : "#888888";

    ctx.beginPath();
    ctx.roundRect(x + 16, y, width, height, 7);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";

    let text;

    if (purchased) {
        text = "Zakupiono";
    } else if (!available) {
        text = "Brak połączenia";
    } else if (gameState.money < price) {
        text = `Za mało pieniędzy (${price} zł)`;
    } else {
        text = `Kup za ${price} zł`;
    }

    ctx.fillText(text, x + 16 + width / 2, y + 22);

    ctx.textAlign = "left";
}