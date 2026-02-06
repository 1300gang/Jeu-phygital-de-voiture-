const socket = io();
const joinBtn = document.getElementById('join-btn');
const nicknameInput = document.getElementById('nickname');

let scene, camera, renderer, myCar;
let otherCars = {};
let keys = { w: false, s: false, a: false, d: false };
let trackCtx; // For physics

joinBtn.addEventListener('click', () => {
    const nickname = nicknameInput.value || 'Anonyme';
    document.getElementById('lobby-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';

    initGame(nickname);
});

function initGame(nickname) {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x333333);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 20, 10);
    camera.lookAt(0, 0, 0);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('game-container').appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(10, 20, 10);
    scene.add(sunLight);

    // Ground / Track
    createTrack();

    // Create my car
    myCar = createCarMesh(scannedTexture, nickname);
    scene.add(myCar);

    socket.emit('join', {
        nickname: nickname,
        carType: carType,
        texture: scannedTexture,
        stats: carStats
    });

    window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
    window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

    animate();
}

function createTrack() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#1a5e1a';
    ctx.fillRect(0, 0, 1024, 1024);

    // Track
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 150;
    ctx.beginPath();
    ctx.ellipse(512, 512, 400, 300, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Line
    ctx.strokeStyle = '#fff';
    ctx.setLineDash([20, 20]);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(512, 512, 400, 300, 0, 0, Math.PI * 2);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    trackCtx = ctx; // Store for physics
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({ map: texture });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
}

function createTextSprite(text) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, 256, 64);
    ctx.font = '40px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 45);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(4, 1, 1); // Scaled up
    sprite.position.y = 1.8;
    return sprite;
}

function createCarMesh(textureData, nickname) {
    const group = new THREE.Group();

    if (nickname) {
        group.add(createTextSprite(nickname));
    }

    const loader = new THREE.TextureLoader();
    const texture = textureData ? loader.load(textureData) : null;
    const material = new THREE.MeshStandardMaterial({ map: texture, color: texture ? 0xffffff : 0xcccccc });

    // Chassis
    const bodyGeo = new THREE.BoxGeometry(1.2, 0.4, 2.2);
    const body = new THREE.Mesh(bodyGeo, material);
    body.position.y = 0.3;
    group.add(body);

    // Cabin
    const cabinGeo = new THREE.BoxGeometry(0.8, 0.4, 1);
    const cabin = new THREE.Mesh(cabinGeo, material);
    cabin.position.y = 0.7;
    cabin.position.z = -0.2;
    group.add(cabin);

    // Wheels (simple cylinders)
    const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const wheelsPos = [
        { x: -0.6, z: 0.7 }, { x: 0.6, z: 0.7 },
        { x: -0.6, z: -0.7 }, { x: 0.6, z: -0.7 }
    ];
    wheelsPos.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(pos.x, 0.3, pos.z);
        group.add(wheel);
    });

    return group;
}

function animate() {
    requestAnimationFrame(animate);

    if (myCar) {
        handleMovement();
        camera.position.x = myCar.position.x;
        camera.position.z = myCar.position.z + 10;
        camera.lookAt(myCar.position);

        socket.emit('updatePosition', {
            x: myCar.position.x,
            y: myCar.position.z, // Mapping Three.js Z to 2D Y
            rotation: myCar.rotation.y
        });

        document.getElementById('speedometer').innerText = `Vitesse: ${(velocity * 100).toFixed(0)} km/h`;
    }

    renderer.render(scene, camera);
}

let velocity = 0;
function handleMovement() {
    let speedMax = carStats.speed / 20 || 0.5;
    const handlingBase = carStats.handling / 200 || 0.05;
    const accel = carStats.acceleration / 1000 || 0.01;

    // Off-road check
    if (trackCtx) {
        const tx = (myCar.position.x + 100) / 200 * 1024;
        const ty = (myCar.position.z + 100) / 200 * 1024;
        const pixel = trackCtx.getImageData(tx, ty, 1, 1).data;
        if (pixel[1] > 50 && pixel[0] < 50) { // Green-ish background
            speedMax *= 0.4;
            velocity *= 0.9;
        }
    }

    if (keys['w'] || keys['z']) {
        velocity += accel;
    } else if (keys['s']) {
        velocity -= accel;
    } else {
        velocity *= 0.95;
    }

    velocity = Math.max(-0.2, Math.min(speedMax, velocity));

    myCar.translateZ(velocity);

    if (Math.abs(velocity) > 0.01) {
        if (keys['a'] || keys['q']) {
            myCar.rotation.y += handlingBase;
        }
        if (keys['d']) {
            myCar.rotation.y -= handlingBase;
        }
    }
}

socket.on('updatePlayers', (players) => {
    const leaderboard = document.getElementById('leaderboard');
    leaderboard.innerHTML = '<h3>Joueurs</h3>';

    // Add/remove other cars
    for (let id in players) {
        const p = players[id];
        leaderboard.innerHTML += `<div>${p.nickname}</div>`;

        if (id !== socket.id && !otherCars[id]) {
            otherCars[id] = createCarMesh(p.texture, p.nickname);
            scene.add(otherCars[id]);
        }
    }
    for (let id in otherCars) {
        if (!players[id]) {
            scene.remove(otherCars[id]);
            delete otherCars[id];
        }
    }
});

socket.on('playerMoved', (data) => {
    if (otherCars[data.id]) {
        otherCars[data.id].position.x = data.x;
        otherCars[data.id].position.z = data.y;
        otherCars[data.id].rotation.y = data.rotation;
    }
});
