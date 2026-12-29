import { gameState } from "./gameState.js";
import { createRoute } from "./createRoute.js";
import { geographicalCoordinatesToDigitalMap } from "../map/coordinates.js";

const busImage = new Image();
busImage.src = "./game/assets/autobus.png"

const GAME_SPEED = 8;

const busMovement = new Map();

function getPurchasedStopsKey() {
    return [...gameState.purchasedStops].sort().join(",");
}

function getDistance(a, b) {
    const R = 6371000;
    const rad = Math.PI / 180;

    const lat1 = a[0] * rad;
    const lat2 = b[0] * rad;
    const dLat = (b[0] - a[0]) * rad;
    const dLon = (b[1] - a[1]) * rad;

    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) *
        Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(h));
}

function isValidPath(path) {
    if (path.length < 2) return false;

    for (let i = 0; i < path.length - 1; i++) {
        const distance = getDistance(path[i], path[i + 1]);

        if (!Number.isFinite(distance) || distance > 10000) {
            return false;
        }
    }

    return true;
}

function prepareBus(bus, lineId) {
    const purchasedStopsKey = getPurchasedStopsKey();
    const existingMovement = busMovement.get(bus);

    if (
        existingMovement &&
        (
            existingMovement.purchasedStopsKey === purchasedStopsKey ||
            existingMovement.pendingRoute?.purchasedStopsKey === purchasedStopsKey
        )
    ) {
        return;
    }

    const routes = createRoute(lineId);
    if (!routes) return;

    const normalRoute = routes[0].filter(segment =>
        gameState.purchasedStops.has(segment.from) &&
        gameState.purchasedStops.has(segment.to)
    );

    const reversedRoute = routes[1].filter(segment =>
        gameState.purchasedStops.has(segment.from) &&
        gameState.purchasedStops.has(segment.to)
    );

    const buildPath = segments => {
        const path = [];

        for (const segment of segments) {
            if (path.length === 0) {
                path.push(...segment.points);
            } else if (
                path[path.length - 1][0] === segment.points[0][0] &&
                path[path.length - 1][1] === segment.points[0][1]
            ) {
                path.push(...segment.points.slice(1));
            } else {
                break;
            }
        }

        return path;
    };

    const forward = buildPath(normalRoute);
    const backward = buildPath(reversedRoute);

    if (!isValidPath(forward) || !isValidPath(backward)) {
        busMovement.delete(bus);
        return;
    }

    const newRoute = [...forward, ...backward.slice(1)];

    if (!isValidPath(newRoute)) {
        busMovement.delete(bus);
        return;
    }

    if (existingMovement) {
        existingMovement.pendingRoute = {
            route: newRoute,
            purchasedStopsKey
        };

        return;
    }

    busMovement.set(bus, {
        route: newRoute,
        segment: 0,
        progress: 0,
        position: newRoute[0],
        purchasedStopsKey,
        pendingRoute: null
    });
}

export function updateBuses(deltaTime) {
    for (const [lineId, buses] of Object.entries(gameState.busesByLine)) {
        for (const bus of buses) {
            prepareBus(bus, lineId);

            const movement = busMovement.get(bus);
            if (!movement) continue;

            if (!isValidPath(movement.route)) {
                busMovement.delete(bus);
                continue;
            }

            let remaining =
                (bus.velocity / 3.6) *
                GAME_SPEED *
                deltaTime;

            while (remaining > 0) {
                const current = movement.route[movement.segment];
                const next = movement.route[movement.segment + 1];

                if (!next) {
                    movement.segment = 0;
                    movement.progress = 0;
                    movement.position = movement.route[0];
                    continue;
                }

                const distance = getDistance(current, next);
                const left = distance - movement.progress;

                if (remaining >= left) {
                    remaining -= left;
                    movement.segment++;
                    movement.progress = 0;
                    movement.position = next;

                    if (movement.segment >= movement.route.length - 1) {

                        if (movement.pendingRoute) {
                            movement.route = movement.pendingRoute.route;
                            movement.purchasedStopsKey =
                                movement.pendingRoute.purchasedStopsKey;

                            movement.pendingRoute = null;
                        }

                        movement.segment = 0;
                        movement.progress = 0;
                        movement.position = movement.route[0];
                    }
                } else {
                    movement.progress += remaining;
                    remaining = 0;

                    const t = movement.progress / distance;

                    movement.position = [
                        current[0] + (next[0] - current[0]) * t,
                        current[1] + (next[1] - current[1]) * t
                    ];
                }
            }
        }
    }
}

export function drawBuses(ctx, camera, scale, width, height) {
    for (const buses of Object.values(gameState.busesByLine)) {
        for (const bus of buses) {
            const movement = busMovement.get(bus);
            if (!movement) continue;

            const position = geographicalCoordinatesToDigitalMap(
                movement.position[0],
                movement.position[1]
            );

            const x = (position.x - camera.x) * scale + width / 2;
            const y = (position.y - camera.y) * scale + height / 2;

            if (
                x < -15 || x > width + 15 ||
                y < -15 || y > height + 15
            ) continue;

            if (!busImage.complete || !busImage.naturalWidth) continue;

            const current = movement.route[movement.segment];
            const next = movement.route[movement.segment + 1];

            const nextPosition = geographicalCoordinatesToDigitalMap(
                next[0],
                next[1]
            );

            const currentPosition = geographicalCoordinatesToDigitalMap(
                current[0],
                current[1]
            );

            const angle = Math.atan2(
                nextPosition.y - currentPosition.y,
                nextPosition.x - currentPosition.x
            );

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle + Math.PI / 2);

            ctx.drawImage(
                busImage,
                -6,
                -15,
                12,
                30
            );

            ctx.restore();
        }
    }
}