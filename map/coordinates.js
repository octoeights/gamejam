import { TILE_SIZE, MIN_TILE_ZOOM } from "./mappingInfo.js";

export function geographicalCoordinatesToDigitalMap(lat, lon){
    const worldSize = TILE_SIZE * Math.pow(2, MIN_TILE_ZOOM);

    const x = (lon + 180) / 360 * worldSize;

    const latRad = lat * Math.PI / 180;

    const y = (1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2 * worldSize;

    return { x, y };
}