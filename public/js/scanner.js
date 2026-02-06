const video = document.getElementById('video');
const canvas = document.getElementById('scanner-canvas');
const ctx = canvas.getContext('2d');
const captureBtn = document.getElementById('capture-btn');
const statusDiv = document.getElementById('status');

var scannedTexture = null;
var carType = 'sport';
var carStats = { speed: 10, handling: 10, acceleration: 10 };

async function startCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = stream;
        video.setAttribute('playsinline', true);
        video.play();
        requestAnimationFrame(tick);
    } catch (err) {
        console.error('Erreur caméra:', err);
        statusDiv.innerText = "Erreur d'accès à la caméra";
    }
}

function tick() {
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
        });

        // Simplified: we'll look for multiple codes in one frame
        // But jsQR only finds one at a time. We'd need to mask and repeat or use a better lib.
        // For this MVP, let's assume if we find ONE code, we know the car type.
        // And we'll use a fixed frame for the texture if 4 codes aren't easily found.

        // Actually, let's try to find all QR codes by multiple passes or similar.
        // Actually, jsQR doesn't support multiple.
        // Let's just simulate the 4-corner detection for now or focus on the most important parts.

        if (code) {
            drawRect(code.location);
            statusDiv.innerText = "QR Code détecté: " + code.data;
            carType = code.data; // e.g. "sport", "truck", "4x4"
            captureBtn.disabled = false;
        }
    }
    requestAnimationFrame(tick);
}

function drawRect(location) {
    ctx.beginPath();
    ctx.moveTo(location.topLeftCorner.x, location.topLeftCorner.y);
    ctx.lineTo(location.topRightCorner.x, location.topRightCorner.y);
    ctx.lineTo(location.bottomRightCorner.x, location.bottomRightCorner.y);
    ctx.lineTo(location.bottomLeftCorner.x, location.bottomLeftCorner.y);
    ctx.closePath();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#FF3B58";
    ctx.stroke();
}

captureBtn.addEventListener('click', () => {
    // Capture the current frame as texture
    // IMPROVEMENT NOTE: For production, use a homography transform (e.g. OpenCV.js)
    // using the 4 corner points of detected QR codes to correct perspective.
    // For this prototype, we use a center-crop aligned with the UI overlay.
    const size = Math.min(canvas.width, canvas.height) * 0.8;
    const x = (canvas.width - size) / 2;
    const y = (canvas.height - size) / 2;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 512;
    tempCanvas.height = 512;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(canvas, x, y, size, size, 0, 0, 512, 512);

    scannedTexture = tempCanvas.toDataURL('image/jpeg');

    analyzeStats(tempCtx);

    showLobby();
});

function analyzeStats(ctx) {
    const modelData = carModels[carType] || carModels['sport'];
    const data = ctx.getImageData(0, 0, 512, 512).data;
    let r = 0, g = 0, b = 0;

    // Sample more efficiently and add blue for acceleration
    for (let i = 0; i < data.length; i += 16) { // Sample every 4th pixel
        r += data[i];
        g += data[i+1];
        b += data[i+2];
    }

    const total = r + g + b || 1;
    // Combine base stats with color analysis
    carStats.speed = modelData.baseSpeed + (r / total) * 10;
    carStats.handling = modelData.baseHandling + (g / total) * 10;
    carStats.acceleration = modelData.baseAcceleration + (b / total) * 10;

    document.getElementById('stats-info').innerHTML = `
        <p>Vitesse: ${carStats.speed.toFixed(1)}</p>
        <p>Maniabilité: ${carStats.handling.toFixed(1)}</p>
        <p>Accélération: ${carStats.acceleration.toFixed(1)}</p>
    `;
}

function showLobby() {
    document.getElementById('scanner-screen').style.display = 'none';
    document.getElementById('lobby-screen').style.display = 'flex';
    // Preview car with texture
    initPreview();
}

function initPreview() {
    // Basic Three.js preview
    const canvas = document.getElementById('car-preview-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(300, 300);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 3;

    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(1, 1, 2);
    scene.add(light);
    scene.add(new THREE.AmbientLight(0x404040));

    const geometry = new THREE.BoxGeometry(2, 1, 1); // Placeholder for car
    const loader = new THREE.TextureLoader();
    const texture = loader.load(scannedTexture);
    const material = new THREE.MeshStandardMaterial({ map: texture });
    const car = new THREE.Mesh(geometry, material);
    scene.add(car);

    function animate() {
        if (document.getElementById('lobby-screen').style.display !== 'none') {
            requestAnimationFrame(animate);
            car.rotation.y += 0.01;
            renderer.render(scene, camera);
        }
    }
    animate();
}

startCamera();
