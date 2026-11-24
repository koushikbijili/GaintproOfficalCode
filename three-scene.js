/**
 * GAINT PRO Software Technologies - Active Theory 3D WebGL Engine
 * Features:
 * 1. Full-screen liquid ripple wave simulation that tracks mouse velocity
 * 2. 3D Morphing wireframe sculpture with physical reflections & orbital rings
 * 3. Spatial floating particle constellation
 */

class ActiveTheory3DEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    // 3D Objects
    this.heroGroup = null;
    this.sculptureCore = null;
    this.sculptureWire = null;
    this.sculptureRings = [];
    this.particleConstellation = null;
    this.liquidPlane = null;
    this.liquidMaterial = null;

    // Mouse Tracking
    this.mouse = new THREE.Vector2(0, 0);
    this.targetMouse = new THREE.Vector2(0, 0);
    this.prevMouse = new THREE.Vector2(0, 0);
    this.mouseVelocity = 0;
    this.isMobile = window.innerWidth < 768;

    this.init();
  }

  init() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 7.5);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile ? 1.5 : 2));

    // Lights
    const ambient = new THREE.AmbientLight(0x0a1128, 2.2);
    this.scene.add(ambient);

    const blueLight = new THREE.DirectionalLight(0x1B3BB6, 4.0);
    blueLight.position.set(5, 5, 4);
    this.scene.add(blueLight);

    const cyanLight = new THREE.PointLight(0x00d2ff, 4.5, 25);
    cyanLight.position.set(-4, -4, 4);
    this.scene.add(cyanLight);

    // Build WebGL Layers
    this.createLiquidBackgroundPlane();
    this.createHeroSculpture();
    this.createSpatialParticles();

    // Listeners
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('mousemove', this.onMouseMove.bind(this));
    window.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: true });

    this.animate();
  }

  createLiquidBackgroundPlane() {
    // Background liquid ripple distortion mesh (Active Theory signature)
    const geometry = new THREE.PlaneGeometry(18, 12, this.isMobile ? 32 : 64, this.isMobile ? 24 : 48);

    const vertexShader = `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uVelocity;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Wave propagation from cursor
        float dist = distance(uv, uMouse * 0.5 + 0.5);
        float ripple = sin(dist * 20.0 - uTime * 3.0) * exp(-dist * 2.5) * (0.15 + uVelocity * 0.4);
        
        // Ambient ocean fluid swells
        float swell = sin(pos.x * 0.8 + uTime * 0.8) * cos(pos.y * 0.8 + uTime * 0.6) * 0.12;

        pos.z += ripple + swell;
        vWave = ripple + swell;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        // Technical grid lines
        vec2 grid = abs(fract(vUv * 20.0 - 0.5) - 0.5) / fwidth(vUv * 20.0);
        float line = min(grid.x, grid.y);
        float gridAlpha = 1.0 - min(line, 1.0);

        // Mix deep void navy with cyan fluid wave highlights
        vec3 color = mix(uColorA, uColorB, vWave * 2.5 + 0.1);
        float alpha = 0.45 + (gridAlpha * 0.08) + abs(vWave) * 1.5;

        gl_FragColor = vec4(color, alpha * 0.28);
      }
    `;

    this.liquidMaterial = new THREE.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uVelocity: { value: 0 },
        uColorA: { value: new THREE.Color(0x050811) },
        uColorB: { value: new THREE.Color(0x00d2ff) }
      },
      transparent: true,
      wireframe: true,
      depthWrite: false
    });

    this.liquidPlane = new THREE.Mesh(geometry, this.liquidMaterial);
    this.liquidPlane.position.z = -2.5;
    this.scene.add(this.liquidPlane);
  }

  createHeroSculpture() {
    this.heroGroup = new THREE.Group();

    // 1. Core Polyhedron Mesh (Icosahedron) with physical sheen
    const coreGeo = new THREE.IcosahedronGeometry(1.65, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x1B3BB6,
      emissive: 0x070d1e,
      roughness: 0.12,
      metalness: 0.88,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.92
    });
    this.sculptureCore = new THREE.Mesh(coreGeo, coreMat);
    this.heroGroup.add(this.sculptureCore);

    // 2. Outer Active-Theory Wireframe Cage
    const wireGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00D2FF,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });
    this.sculptureWire = new THREE.Mesh(wireGeo, wireMat);
    this.heroGroup.add(this.sculptureWire);

    // 3. Orbital Data Rings
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00d2ff, wireframe: true, transparent: true, opacity: 0.5 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.02, 8, 80), ringMat1);
    ring1.rotation.x = Math.PI / 3;
    this.heroGroup.add(ring1);
    this.sculptureRings.push(ring1);

    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.35 });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.015, 8, 80), ringMat2);
    ring2.rotation.y = Math.PI / 4;
    ring2.rotation.x = -Math.PI / 5;
    this.heroGroup.add(ring2);
    this.sculptureRings.push(ring2);

    if (!this.isMobile) {
      this.heroGroup.position.set(1.9, 0, 0);
    } else {
      this.heroGroup.position.set(0, 0, 0);
    }

    this.scene.add(this.heroGroup);
  }

  createSpatialParticles() {
    const count = this.isMobile ? 300 : 700;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const c1 = new THREE.Color(0x00D2FF);
    const c2 = new THREE.Color(0x1B3BB6);
    const c3 = new THREE.Color(0xFFFFFF);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 2.5 + Math.random() * 4.5;
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = Math.random() * Math.PI * 2;

      positions[i3] = radius * Math.sin(theta) * Math.cos(phi);
      positions[i3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
      positions[i3 + 2] = radius * Math.cos(theta);

      const r = Math.random();
      const col = r < 0.5 ? c1 : (r < 0.85 ? c2 : c3);
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });

    this.particleConstellation = new THREE.Points(geometry, material);
    this.scene.add(this.particleConstellation);
  }

  // Active Theory Service Morph Interaction
  setServiceMorph(index) {
    if (!this.sculptureCore || !this.sculptureWire) return;

    if (window.gsap) {
      if (index === 0) {
        // Specialized Software (Cobalt & Cyan Crystalline)
        gsap.to(this.sculptureCore.material.color, { r: 0.11, g: 0.23, b: 0.71, duration: 0.8 });
        gsap.to(this.sculptureWire.material.color, { r: 0.0, g: 0.82, b: 1.0, duration: 0.8 });
        gsap.to(this.heroGroup.rotation, { x: 0, y: Math.PI * 0.5, duration: 1.2 });
      } else if (index === 1) {
        // CyberSecurity (Emerald Defense Shield)
        gsap.to(this.sculptureCore.material.color, { r: 0.02, g: 0.59, b: 0.41, duration: 0.8 });
        gsap.to(this.sculptureWire.material.color, { r: 0.2, g: 1.0, b: 0.6, duration: 0.8 });
        gsap.to(this.heroGroup.rotation, { x: Math.PI * 0.4, y: Math.PI, duration: 1.2 });
      } else if (index === 2) {
        // AI & LLM Development (Violet & Cyan Synapse)
        gsap.to(this.sculptureCore.material.color, { r: 0.54, g: 0.36, b: 0.96, duration: 0.8 });
        gsap.to(this.sculptureWire.material.color, { r: 0.9, g: 0.2, b: 0.9, duration: 0.8 });
        gsap.to(this.heroGroup.rotation, { x: -Math.PI * 0.3, y: Math.PI * 1.5, duration: 1.2 });
      } else if (index === 3) {
        // Enterprise Applications (Amber & High-Impact Gold)
        gsap.to(this.sculptureCore.material.color, { r: 0.85, g: 0.47, b: 0.02, duration: 0.8 });
        gsap.to(this.sculptureWire.material.color, { r: 1.0, g: 0.75, b: 0.2, duration: 0.8 });
        gsap.to(this.heroGroup.rotation, { x: Math.PI * 0.2, y: Math.PI * 2.0, duration: 1.2 });
      }
    }
  }

  onMouseMove(e) {
    this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    const dx = this.targetMouse.x - this.prevMouse.x;
    const dy = this.targetMouse.y - this.prevMouse.y;
    this.mouseVelocity = Math.min(Math.sqrt(dx * dx + dy * dy) * 1.8, 1.5);
    this.prevMouse.copy(this.targetMouse);
  }

  onTouchMove(e) {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      this.targetMouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
      this.targetMouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
    }
  }

  onResize() {
    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.isMobile = width < 768;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);

    if (this.heroGroup) {
      this.heroGroup.position.x = this.isMobile ? 0 : 1.9;
    }
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.06;
    this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.06;
    this.mouseVelocity *= 0.94;

    if (this.liquidMaterial) {
      this.liquidMaterial.uniforms.uTime.value = elapsedTime;
      this.liquidMaterial.uniforms.uMouse.value.set(this.mouse.x, this.mouse.y);
      this.liquidMaterial.uniforms.uVelocity.value = this.mouseVelocity;
    }

    if (this.heroGroup) {
      this.heroGroup.rotation.y += delta * 0.25 + this.mouse.x * 0.02;
      this.heroGroup.rotation.x = Math.sin(elapsedTime * 0.6) * 0.15 + this.mouse.y * 0.25;
      this.heroGroup.position.y = Math.sin(elapsedTime * 1.1) * 0.12;
    }

    if (this.sculptureWire) {
      this.sculptureWire.rotation.y -= delta * 0.15;
      this.sculptureWire.rotation.z += delta * 0.1;
    }

    this.sculptureRings.forEach((ring, i) => {
      ring.rotation.z += delta * (0.35 + i * 0.2);
    });

    if (this.particleConstellation) {
      this.particleConstellation.rotation.y += delta * 0.08 + this.mouse.x * 0.03;
      this.particleConstellation.rotation.x = this.mouse.y * 0.05;
    }

    this.camera.position.x = this.mouse.x * 0.4;
    this.camera.position.y = this.mouse.y * 0.25;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }
}

window.ActiveTheory3DEngine = ActiveTheory3DEngine;
