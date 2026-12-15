export const tileBounds = {
    12: { minX: 2261,  maxX: 2265,  minY: 1381,  maxY: 1386  },
    13: { minX: 4523,  maxX: 4531,  minY: 2763,  maxY: 2772  },
    14: { minX: 9046,  maxX: 9063,  minY: 5526,  maxY: 5545  },
    15: { minX: 18093, maxX: 18127, minY: 11053, maxY: 11091 },
    16: { minX: 36186, maxX: 36254, minY: 22106, maxY: 22183 },
    17: { minX: 72373, maxX: 72508, minY: 44213, maxY: 44367 }
};

const PADDING = 12;

export const city = {
    left:   579379 - PADDING,
    right:  579649 + PADDING,
    top:    354051 - PADDING,
    bottom: 354533 + PADDING
};

city.width   = city.right - city.left;
city.height  = city.bottom - city.top;
city.centerX = (city.left + city.right) / 2;
city.centerY = (city.top + city.bottom) / 2;

export const TILE_SIZE = 256;
export const MIN_TILE_ZOOM = 12;
export const MAX_TILE_ZOOM = 17;

export const INITIAL_ZOOM = 2.5;
export const MAX_TOTAL_SCALE = 32;
export const ZOOM_STEP = 1.15;

export const camera = {
    x: city.centerX,
    y: city.centerY,
    zoom: INITIAL_ZOOM
};

export const tileCache = {};

export const drag = {
    active: false,
    lastX: 0,
    lastY: 0
};
