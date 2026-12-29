import { busLines } from "../data/busLines.js";
import { busStops } from "../data/busStops.js";

const shownWarnings = new Set();

function getStopById(stopId) {
    for (const district of Object.values(busStops)) {
        if (district[stopId]) return district[stopId];
    }

    return null;
}

function createSingleRoute(routeIds) {
    const segments = [];

    for (let i = 0; i < routeIds.length - 1; i++) {
        const currentStopId = routeIds[i];
        const nextStopId = routeIds[i + 1];

        const currentStop = getStopById(currentStopId);
        const nextStop = getStopById(nextStopId);

        if (!currentStop || !nextStop) continue;

        const hasConnection = Object.hasOwn(
            currentStop.routeJoints ?? {},
            nextStopId
        );

        if (!hasConnection) {
            const warningKey = `${currentStopId}->${nextStopId}`;

            if (!shownWarnings.has(warningKey)) {
                console.warn(
                    `Brak routeJoint: ${currentStopId} -> ${nextStopId}`
                );

                shownWarnings.add(warningKey);
            }

            continue;
        }

        const intermediatePoints = currentStop.routeJoints[nextStopId];

        segments.push({
            from: currentStopId,
            to: nextStopId,
            points: [
                [currentStop.lat, currentStop.lon],
                ...intermediatePoints,
                [nextStop.lat, nextStop.lon]
            ]
        });
    }

    return segments;
}

export function createRoute(busLine) {
    const line = busLines[busLine];

    if (!line) return null;

    return [
        createSingleRoute(line.normalRoute.routeIdsOrder),
        createSingleRoute(line.reversedRoute.routeIdsOrder)
    ];
}