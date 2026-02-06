const carModels = {
    'sport': {
        name: 'Sportive',
        baseSpeed: 10,
        baseHandling: 5,
        baseAcceleration: 8
    },
    'truck': {
        name: 'Camion',
        baseSpeed: 6,
        baseHandling: 3,
        baseAcceleration: 4
    },
    '4x4': {
        name: '4x4',
        baseSpeed: 7,
        baseHandling: 7,
        baseAcceleration: 6
    }
};

if (typeof module !== 'undefined') {
    module.exports = carModels;
}
