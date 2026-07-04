// Rotating 3D wireframe earth using Three.js — pure procedural, no external textures needed
(function () {
  const canvas = document.getElementById('earth-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Group holding the whole earth system so it can be positioned to the right, like the reference design
  const group = new THREE.Group();
  scene.add(group);

  // Solid inner sphere (dark) to give depth
  const coreGeo = new THREE.SphereGeometry(2, 48, 48);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x060814, transparent: true, opacity: 0.6 });
  const core = new THREE.Mesh(coreGeo, coreMat);
  group.add(core);

  // Wireframe globe
  const wireGeo = new THREE.SphereGeometry(2.02, 28, 20);
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.35 });
  const wire = new THREE.Mesh(wireGeo, wireMat);
  group.add(wire);

  // Outer glow shell
  const glowGeo = new THREE.SphereGeometry(2.2, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.06 });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  group.add(glow);

  // Scattered "city light" points on the sphere surface
  const dotCount = 260;
  const dotGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(dotCount * 3);
  for (let i = 0; i < dotCount; i++) {
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;
    const r = 2.03;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  dotGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dotMat = new THREE.PointsMaterial({ color: 0x34d399, size: 0.035, transparent: true, opacity: 0.9 });
  const dots = new THREE.Points(dotGeo, dotMat);
  group.add(dots);

  // Orbiting ring
  const ringGeo = new THREE.TorusGeometry(2.7, 0.006, 8, 100);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.x = Math.PI / 2.3;
  group.add(ring1);
  const ring2 = new THREE.Mesh(ringGeo, ringMat.clone());
  ring2.rotation.x = Math.PI / 1.6;
  ring2.rotation.y = Math.PI / 4;
  group.add(ring2);

  // Starfield background
  const starGeo = new THREE.BufferGeometry();
  const starCount = 700;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) starPos[i] = (Math.random() - 0.5) * 60;
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02, transparent: true, opacity: 0.6 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  function positionGroup() {
    // Place the earth toward the right side on wide screens, centered on narrow screens
    if (window.innerWidth > 980) {
      group.position.set(3.2, 0.2, -2);
    } else {
      group.position.set(0, -1, -3);
    }
  }
  positionGroup();

  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5);
    mouseY = (e.clientY / window.innerHeight - 0.5);
  });

  function animate() {
    requestAnimationFrame(animate);
    group.rotation.y += 0.0022;
    wire.rotation.y -= 0.0009;
    dots.rotation.y += 0.0022;
    ring1.rotation.z += 0.0015;
    ring2.rotation.z -= 0.001;
    stars.rotation.y += 0.0001;

    camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.02;
    camera.position.y += (-mouseY * 0.6 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    positionGroup();
  });
})();
