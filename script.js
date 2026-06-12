// Three.js Setup
const canvas = document.getElementById('canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowShadowMap;

camera.position.z = 3;

// Scene Background
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.Fog(0x000000, 10, 50);

let bottle = null;
let scrollProgress = 0;

// Create Coca-Cola Bottle
function createBottle() {
    const group = new THREE.Group();

    // Bottle body (cylinder)
    const bodyGeometry = new THREE.CylinderGeometry(0.4, 0.5, 2, 32);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0xDC1414,
        metalness: 0.3,
        roughness: 0.4,
        emissive: 0x660a0a,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    body.receiveShadow = true;
    body.position.y = 0;
    group.add(body);

    // Bottle neck
    const neckGeometry = new THREE.CylinderGeometry(0.15, 0.35, 0.6, 32);
    const neckMaterial = new THREE.MeshStandardMaterial({
        color: 0xDC1414,
        metalness: 0.3,
        roughness: 0.4,
        emissive: 0x660a0a,
    });
    const neck = new THREE.Mesh(neckGeometry, neckMaterial);
    neck.castShadow = true;
    neck.receiveShadow = true;
    neck.position.y = 1.3;
    group.add(neck);

    // Bottle cap
    const capGeometry = new THREE.CylinderGeometry(0.18, 0.2, 0.2, 32);
    const capMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFC400,
        metalness: 0.6,
        roughness: 0.2,
    });
    const cap = new THREE.Mesh(capGeometry, capMaterial);
    cap.castShadow = true;
    cap.receiveShadow = true;
    cap.position.y = 1.6;
    group.add(cap);

    // Bottle label
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 256;
    const ctx = labelCanvas.getContext('2d');
    
    ctx.fillStyle = '#FFF';
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Coca-Cola', 256, 120);
    ctx.font = '40px Arial';
    ctx.fillText('Taste the Moment', 256, 180);

    const labelTexture = new THREE.CanvasTexture(labelCanvas);
    const labelGeometry = new THREE.CylinderGeometry(0.4, 0.5, 1.5, 32);
    const labelMaterial = new THREE.MeshStandardMaterial({
        map: labelTexture,
        metalness: 0.1,
        roughness: 0.3,
    });
    const label = new THREE.Mesh(labelGeometry, labelMaterial);
    label.position.z = 0.01;
    label.receiveShadow = true;
    group.add(label);

    // Glass shine effect
    const shineGeometry = new THREE.CylinderGeometry(0.35, 0.45, 2, 8);
    const shineMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        metalness: 0.9,
        roughness: 0.1,
        transparent: true,
        opacity: 0.15,
        emissive: 0xFFFFFF,
        emissiveIntensity: 0.2,
    });
    const shine = new THREE.Mesh(shineGeometry, shineMaterial);
    shine.position.x = 0.3;
    shine.castShadow = true;
    shine.receiveShadow = true;
    group.add(shine);

    return group;
}

// Lighting Setup
function setupLighting() {
    // Main light
    const mainLight = new THREE.SpotLight(0xFFFFFF, 2, 20, Math.PI / 4, 0.5, 1);
    mainLight.position.set(5, 8, 5);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    scene.add(mainLight);

    // Red accent light
    const redLight = new THREE.PointLight(0xDC1414, 1.5, 15);
    redLight.position.set(-5, 3, 4);
    scene.add(redLight);

    // Blue accent light
    const blueLight = new THREE.PointLight(0x0066FF, 1, 12);
    blueLight.position.set(5, -3, -5);
    scene.add(blueLight);

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.5);
    scene.add(ambientLight);
}

// Create ground/platform
function createGround() {
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.5,
        roughness: 0.5,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3;
    ground.receiveShadow = true;
    scene.add(ground);
}

// Initialize scene
function init() {
    bottle = createBottle();
    scene.add(bottle);
    setupLighting();
    createGround();

    document.getElementById('loading').classList.remove('active');
}

// Handle scroll
let targetRotation = 0;
let targetDropVelocity = 0;
let dropY = 0;

window.addEventListener('scroll', () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = window.scrollY / scrollHeight;
    
    // Bottle rotation based on scroll (3+ full rotations)
    targetRotation = scrollProgress * Math.PI * 8;
    
    // Drop effect - bottle falls when scrolling past halfway
    if (scrollProgress > 0.3) {
        targetDropVelocity = (scrollProgress - 0.3) * 0.15;
    } else {
        targetDropVelocity = 0;
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Add particles effect
let particles = [];

function createParticles() {
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 20;
        positions[i + 1] = Math.random() * 15;
        positions[i + 2] = (Math.random() - 0.5) * 20;
    }
    
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
        color: 0xDC1414,
        size: 0.05,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particleSystem);
    return particleSystem;
}

const particleSystem = createParticles();

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    if (bottle) {
        // Smooth rotation
        bottle.rotation.y += (targetRotation - bottle.rotation.y) * 0.05;
        
        // Smooth drop with gravity
        dropY += (targetDropVelocity - dropY) * 0.08;
        bottle.position.y = -dropY;
        
        // Camera follows bottle with cinematic movement
        camera.position.x = Math.sin(scrollProgress * Math.PI) * 2;
        camera.position.y = 1 - dropY * 0.5;
        camera.position.z = 3 + scrollProgress * 2;
        
        // Look at bottle with smooth interpolation
        const targetLookX = bottle.position.x;
        const targetLookY = bottle.position.y + 0.5;
        const targetLookZ = bottle.position.z - 1;
        
        camera.lookAt(
            targetLookX,
            targetLookY,
            targetLookZ
        );

        // Add subtle tilt based on rotation
        bottle.rotation.z = Math.sin(bottle.rotation.y * 2) * 0.1;
        
        // Glow effect intensity based on scroll
        if (bottle.children[3]) {
            bottle.children[3].material.emissiveIntensity = 0.3 + scrollProgress * 0.5;
        }
    }

    // Animate particles
    if (particleSystem) {
        particleSystem.rotation.y += 0.0001;
        particleSystem.rotation.x += 0.00005;
        
        const positions = particleSystem.geometry.attributes.position.array;
        for (let i = 1; i < positions.length; i += 3) {
            positions[i] -= 0.01;
            if (positions[i] < -5) {
                positions[i] = 15;
            }
        }
        particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
}

// Start the experience
init();
animate();
