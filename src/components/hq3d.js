(function () {
  'use strict';

  var HQ = window.HQ = window.HQ || {};
  var THREE = window.THREE;

  var S = {
    container: null, renderer: null, scene: null, camera: null,
    frame: null, mounted: false, pickables: [], workers: [],
    tooltip: null, drag: null, reduced: false, webgl: true,
    orbit: { theta: -0.42, phi: 0.86, radius: 36, target: null },
    observer: null, clockStart: 0
  };

  var COLORS = {
    blue: 0x3b82f6, violet: 0x8b5cf6, teal: 0x14b8a6,
    success: 0x22c55e, info: 0x38bdf8, warning: 0xf59e0b,
    danger: 0xef4444, neutral: 0x94a3b8
  };
  var HEAD_COLORS = {
    blue: 0x93c5fd, violet: 0xc4b5fd, teal: 0x5eead4
  };
  var TONE_HEX = {
    success: 0x22c55e, info: 0x38bdf8, warning: 0xf59e0b,
    danger: 0xef4444, neutral: 0x94a3b8, blue: 0x3b82f6, violet: 0x8b5cf6, teal: 0x14b8a6
  };

  function toneOf(status) {
    var s = HQ.config.statusMap[status] || {};
    return s.tone || 'neutral';
  }

  function makeTextSprite(text, opts) {
    opts = opts || {};
    var canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 128);
    var bg = opts.bg || 'rgba(12, 20, 38, 0.88)';
    var border = opts.border || 'rgba(148, 163, 184, 0.35)';
    var radius = 24;
    ctx.beginPath();
    ctx.moveTo(radius, 6);
    ctx.arcTo(506, 6, 506, 122, radius);
    ctx.arcTo(506, 122, 6, 122, radius);
    ctx.arcTo(6, 122, 6, 6, radius);
    ctx.arcTo(6, 6, 506, 6, radius);
    ctx.closePath();
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = border; ctx.lineWidth = 3; ctx.stroke();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.color || '#e8eef9';
    ctx.font = (opts.weight || 800) + ' ' + (opts.size || 46) + 'px Cairo, Tahoma, sans-serif';
    ctx.fillText(text, 256, 66, 460);

    var tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
    var sprite = new THREE.Sprite(mat);
    sprite.scale.set(opts.width || 2.6, (opts.width || 2.6) / 4, 1);
    sprite.userData.canvas = canvas;
    sprite.userData.ctx = ctx;
    sprite.userData.opts = opts;
    sprite.userData.text = text;
    return sprite;
  }

  function refreshLabels() {
    if (!S.scene) return;
    S.scene.traverse(function (o) {
      if (o.isSprite && o.userData.canvas) {
        var ctx = o.userData.ctx, opts = o.userData.opts;
        ctx.clearRect(0, 0, 512, 128);
        ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = opts.color || '#e8eef9';
        ctx.font = (opts.weight || 800) + ' ' + (opts.size || 46) + 'px Cairo, Tahoma, sans-serif';
        ctx.fillText(o.userData.text, 256, 66, 460);
        if (o.material.map) o.material.map.needsUpdate = true;
      }
    });
  }

  function mat(color, roughness, metalness) {
    return new THREE.MeshStandardMaterial({
      color: color, roughness: roughness === undefined ? 0.75 : roughness,
      metalness: metalness || 0
    });
  }

  function box(w, h, d, material, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function makeDesk() {
    var g = new THREE.Group();
    var wood = mat(0x355078, 0.65);
    var metal = mat(0x1a2a44, 0.5, 0.25);
    var screen = mat(0x0b1220, 0.35, 0.15);

    g.add(box(2.5, 0.12, 1.25, wood, 0, 0.76, 0.35));
    [[-1.1, -0.22], [1.1, -0.22], [-1.1, 0.92], [1.1, 0.92]].forEach(function (p) {
      g.add(box(0.09, 0.72, 0.09, metal, p[0], 0.36, p[1]));
    });

    var stand = box(0.12, 0.3, 0.12, metal, 0, 0.97, -0.02);
    g.add(stand);
    var screenMat = screen.clone();
    screenMat.emissive = new THREE.Color(0x38bdf8);
    screenMat.emissiveIntensity = 0.12;
    var monitor = box(1.05, 0.66, 0.07, screenMat, 0, 1.4, -0.02);
    monitor.rotation.x = -0.12;
    monitor.userData.isMonitor = true;
    g.add(monitor);
    var bezel = box(1.16, 0.76, 0.04, mat(0x45608a, 0.5, 0.3), 0, 1.4, -0.08);
    bezel.rotation.x = -0.12;
    g.add(bezel);

    g.add(box(0.95, 0.035, 0.32, mat(0x223454, 0.8), 0, 0.85, 0.62));
    var mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 12), mat(0xcbd5e1, 0.5));
    mug.position.set(0.88, 0.91, 0.6); mug.castShadow = true;
    g.add(mug);

    g.userData.monitor = monitor;
    return g;
  }

  function makeWorker(employee) {
    var g = new THREE.Group();
    var tone = toneOf(employee.status);
    var base = COLORS[employee.color] || COLORS.blue;
    var headColor = HEAD_COLORS[employee.color] || 0xbfdbfe;
    var bodyMat = mat(base, 0.7);
    var headMat = mat(headColor, 0.72);
    var chairMat = mat(0x223454, 0.85);
    var darkMat = mat(0x0f172a, 0.6);

    var seat = box(1.05, 0.14, 0.95, chairMat, 0, 0.5, -0.78);
    var back = box(1.05, 1.0, 0.14, chairMat, 0, 1.05, -1.22);
    g.add(seat, back);

    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.78, 16), bodyMat);
    torso.position.set(0, 1.0, -0.66);
    torso.castShadow = true;
    g.add(torso);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18), headMat);
    head.position.set(0, 1.68, -0.62);
    head.castShadow = true;
    head.userData.employeeId = employee.id;
    g.add(head);
    S.pickables.push(head);

    [-0.1, 0.1].forEach(function (dx) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), darkMat);
      eye.position.set(dx, 1.7, -0.31);
      g.add(eye);
    });

    [-1, 1].forEach(function (side) {
      var arm = box(0.16, 0.16, 0.82, bodyMat, side * 0.44, 1.08, -0.22);
      arm.rotation.x = -0.32;
      g.add(arm);
      var hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), headMat);
      hand.position.set(side * 0.44, 0.98, 0.16);
      g.add(hand);
    });

    var badgeMat = new THREE.MeshStandardMaterial({
      color: TONE_HEX[tone] || COLORS.neutral,
      emissive: TONE_HEX[tone] || COLORS.neutral,
      emissiveIntensity: 0.55, roughness: 0.3
    });
    var desk = makeDesk();
    g.add(desk);

    var badge = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), badgeMat);
    badge.position.set(0, 2.12, -0.62);
    badge.userData.employeeId = employee.id;
    g.add(badge);
    S.pickables.push(badge);

    torso.userData.employeeId = employee.id;
    S.pickables.push(torso);
    seat.userData.employeeId = employee.id;
    S.pickables.push(seat);

    var label = makeTextSprite(employee.name, {
      width: 1.95, size: 44, color: '#e8eef9',
      border: 'rgba(148, 163, 184, 0.28)'
    });
    label.position.set(0, 2.55, -0.62);
    g.add(label);

    g.userData = {
      employeeId: employee.id, status: employee.status, tone: tone,
      badge: badge, label: label, monitorMesh: desk.userData.monitor, groupType: 'worker'
    };
    S.workers.push(g);
    return g;
  }

  function makeOwnerDesk() {
    var g = new THREE.Group();
    var gold = mat(0xa78bfa, 0.6);
    var seat = box(1.15, 0.16, 1.0, mat(0x2c2450, 0.85), 0, 0.52, -0.85);
    var back = box(1.15, 1.1, 0.16, mat(0x2c2450, 0.85), 0, 1.12, -1.32);
    g.add(seat, back);
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.48, 0.82, 16), gold);
    torso.position.set(0, 1.04, -0.72); torso.castShadow = true; g.add(torso);
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), mat(0xc4b5fd, 0.7));
    head.position.set(0, 1.76, -0.68); head.castShadow = true; g.add(head);
    var desk = makeDesk();
    desk.scale.set(1.15, 1.15, 1.15);
    g.add(desk);
    var label = makeTextSprite('أحمد خالد الفقي — المالك', { width: 2.7, size: 34, color: '#ddd6fe', border: 'rgba(167,139,250,.5)' });
    label.position.set(0, 2.6, -0.68);
    g.add(label);
    g.userData = { groupType: 'owner', label: label };
    return g;
  }

  function makeRoom(area, index) {
    var g = new THREE.Group();
    var cols = 3, gap = 6.6;
    var col = index % cols, row = Math.floor(index / cols);
    g.position.set((col - 1) * gap, 0, (row - 1.5) * gap);

    var patch = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 6.2),
      mat(0x14213a, 1)
    );
    patch.rotation.x = -Math.PI / 2;
    patch.position.y = 0.02;
    patch.receiveShadow = true;
    g.add(patch);

    var pts = [
      new THREE.Vector3(-3.1, 0.045, -3.1), new THREE.Vector3(3.1, 0.045, -3.1),
      new THREE.Vector3(3.1, 0.045, 3.1), new THREE.Vector3(-3.1, 0.045, 3.1),
      new THREE.Vector3(-3.1, 0.045, -3.1)
    ];
    var border = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.22 })
    );
    g.add(border);

    var dep = area.departmentId ? HQ.selectors.departmentById(area.departmentId) : null;
    var labelColor = dep ? '#dbeafe' : '#ddd6fe';
    var roomLabel = makeTextSprite(area.name, { width: 3.1, size: 40, color: labelColor });
    roomLabel.position.set(0, 3.1, -2.55);
    g.add(roomLabel);

    var people = HQ.data.employees.filter(function (e) { return HQ.views.hq.seats[e.id] === area.id; });
    var seats = area.id === 'area-2' ? [null] : people;
    seats.forEach(function (e, i) {
      var offset = seats.length === 1 ? 0 : (i === 0 ? -1.45 : 1.45);
      var station = new THREE.Group();
      station.position.set(offset, 0, 0.15);
      if (e) station.add(makeWorker(e));
      else station.add(makeOwnerDesk());
      g.add(station);
    });

    g.userData = { groupType: 'room', areaId: area.id, label: roomLabel };
    return g;
  }

  function buildScene() {
    S.scene = new THREE.Scene();
    S.scene.background = new THREE.Color(0x070b16);
    S.scene.fog = new THREE.Fog(0x070b16, 42, 78);

    var floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), mat(0x0a1120, 1));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    S.scene.add(floor);

    var grid = new THREE.GridHelper(70, 70, 0x1e3a5f, 0x14243d);
    grid.position.y = 0.01;
    S.scene.add(grid);

    S.orbit.target = new THREE.Vector3(0, 0.8, 0);

    HQ.data.hqAreas.forEach(function (area, i) { S.scene.add(makeRoom(area, i)); });

    S.scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    var key = new THREE.DirectionalLight(0xdbeafe, 1.45);
    key.position.set(12, 22, 16);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -28; key.shadow.camera.right = 28;
    key.shadow.camera.top = 28; key.shadow.camera.bottom = -28;
    key.shadow.camera.near = 1; key.shadow.camera.far = 70;
    key.shadow.bias = -0.0006;
    S.scene.add(key);
    var fill = new THREE.PointLight(0x8b5cf6, 90, 60);
    fill.position.set(-14, 12, -12);
    S.scene.add(fill);
    var warm = new THREE.PointLight(0x14b8a6, 55, 50);
    warm.position.set(14, 9, 12);
    S.scene.add(warm);

    updateCamera();
    applyFilter(HQ.store.state.hqFilter || 'all');
  }

  function updateCamera() {
    if (!S.camera) return;
    var o = S.orbit;
    S.camera.position.set(
      o.target.x + o.radius * Math.sin(o.phi) * Math.sin(o.theta),
      o.target.y + o.radius * Math.cos(o.phi),
      o.target.z + o.radius * Math.sin(o.phi) * Math.cos(o.theta)
    );
    S.camera.lookAt(o.target);
  }

  function resetCamera() {
    S.orbit.theta = -0.42; S.orbit.phi = 0.86; S.orbit.radius = 36;
    updateCamera();
    renderOnce();
  }

  function zoomBy(delta) {
    S.orbit.radius = Math.max(12, Math.min(52, S.orbit.radius + delta));
    updateCamera(); renderOnce();
  }

  function renderOnce() {
    if (S.renderer && S.scene && S.camera) S.renderer.render(S.scene, S.camera);
  }

  function animate(now) {
    if (!S.mounted) return;
    S.frame = requestAnimationFrame(animate);
    if (!S.reduced) {
      var t = (now - S.clockStart) / 1000;
      S.workers.forEach(function (w) {
        if (w.userData.status !== 'working') return;
        var pulse = 0.5 + 0.5 * Math.sin(t * 2.3);
        w.userData.badge.scale.setScalar(1 + pulse * 0.28);
        if (w.userData.monitorMesh) w.userData.monitorMesh.material.emissiveIntensity = 0.15 + pulse * 0.45;
      });
    }
    S.renderer.render(S.scene, S.camera);
  }

  function pointerToNDC(event) {
    var r = S.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(
      ((event.clientX - r.left) / r.width) * 2 - 1,
      -((event.clientY - r.top) / r.height) * 2 + 1
    );
  }

  function pick(event) {
    var ray = new THREE.Raycaster();
    ray.setFromCamera(pointerToNDC(event), S.camera);
    var hits = ray.intersectObjects(S.pickables, false);
    if (!hits.length) return null;
    var id = hits[0].object.userData.employeeId;
    return id ? HQ.selectors.employeeById(id) : null;
  }

  function showTooltip(event, employee) {
    if (!S.tooltip) return;
    if (!employee) { S.tooltip.style.display = 'none'; return; }
    var s = HQ.config.statusMap[employee.status] || { label: employee.status };
    S.tooltip.innerHTML = '<strong>' + HQ.ui.escapeHtml(employee.name) + '</strong>' +
      '<span>' + HQ.ui.escapeHtml(s.label) + '</span>' +
      '<small>' + HQ.ui.escapeHtml(employee.task) + '</small>';
    S.tooltip.style.display = 'block';
    var r = S.container.getBoundingClientRect();
    var x = event.clientX - r.left + 14, y = event.clientY - r.top + 14;
    S.tooltip.style.right = 'auto';
    S.tooltip.style.left = Math.min(x, r.width - 230) + 'px';
    S.tooltip.style.top = Math.min(y, r.height - 80) + 'px';
  }

  function bindControls() {
    var el = S.renderer.domElement;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) {
      S.drag = { x: e.clientX, y: e.clientY, theta: S.orbit.theta, phi: S.orbit.phi, moved: 0 };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', function (e) {
      if (S.drag) {
        var dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y;
        S.drag.moved = Math.max(S.drag.moved, Math.abs(dx) + Math.abs(dy));
        S.orbit.theta = S.drag.theta - dx * 0.006;
        S.orbit.phi = Math.max(0.32, Math.min(1.38, S.drag.phi - dy * 0.005));
        updateCamera();
        if (S.reduced) renderOnce();
      } else {
        showTooltip(e, pick(e));
        el.style.cursor = S.tooltip && S.tooltip.style.display === 'block' ? 'pointer' : 'grab';
      }
    });
    el.addEventListener('pointerup', function (e) {
      var moved = S.drag ? S.drag.moved : 99;
      S.drag = null;
      if (moved < 6) {
        var emp = pick(e);
        if (emp) HQ.store.dispatch('OPEN_DRAWER', { type: 'employee', id: emp.id });
      }
    });
    el.addEventListener('pointerleave', function () {
      S.drag = null;
      if (S.tooltip) S.tooltip.style.display = 'none';
    });
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      zoomBy(e.deltaY * 0.018);
    }, { passive: false });
  }

  function applyFilter(filter) {
    if (!S.mounted) return;
    S.workers.forEach(function (w) {
      var st = w.userData.status;
      var visible = filter === 'all' ||
        (filter === 'working' && st === 'working') ||
        (filter === 'active' && st === 'active') ||
        (filter === 'stopped' && (st === 'paused' || st === 'error'));
      w.visible = visible;
    });
    S.pickables.forEach(function (m) {
      var parent = m.parent;
      while (parent && parent.userData.groupType !== 'worker') parent = parent.parent;
      if (parent) m.userData.filteredOut = !parent.visible;
    });
    renderOnce();
  }

  function mount(container) {
    if (!container || S.mounted) return false;
    if (!THREE) { S.webgl = false; return false; }
    try {
      S.container = container;
      S.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      S.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    } catch (e) {
      S.webgl = false;
      return false;
    }
    S.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    S.renderer.setSize(container.clientWidth || 900, container.clientHeight || 520);
    S.renderer.shadowMap.enabled = true;
    S.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    S.renderer.outputColorSpace = THREE.SRGBColorSpace;
    S.renderer.domElement.className = 'hq3d__canvas';
    container.appendChild(S.renderer.domElement);

    S.tooltip = document.createElement('div');
    S.tooltip.className = 'hq3d__tooltip';
    S.tooltip.style.display = 'none';
    container.appendChild(S.tooltip);

    S.camera = new THREE.PerspectiveCamera(48, (container.clientWidth || 900) / (container.clientHeight || 520), 0.1, 200);
    buildScene();
    bindControls();

    S.observer = new ResizeObserver(function () {
      var w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      S.camera.aspect = w / h;
      S.camera.updateProjectionMatrix();
      S.renderer.setSize(w, h);
      renderOnce();
    });
    S.observer.observe(container);

    S.clockStart = performance.now();
    S.mounted = true;
    S.frame = requestAnimationFrame(animate);

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshLabels).catch(function () {});
    return true;
  }

  function unmount() {
    if (!S.mounted) return;
    cancelAnimationFrame(S.frame);
    if (S.observer) S.observer.disconnect();
    if (S.renderer) {
      S.renderer.dispose();
      if (S.renderer.domElement && S.renderer.domElement.parentNode) {
        S.renderer.domElement.parentNode.removeChild(S.renderer.domElement);
      }
    }
    if (S.tooltip && S.tooltip.parentNode) S.tooltip.parentNode.removeChild(S.tooltip);
    S.scene && S.scene.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        var mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
    S = {
      container: null, renderer: null, scene: null, camera: null, frame: null,
      mounted: false, pickables: [], workers: [], tooltip: null, drag: null,
      reduced: S.reduced, webgl: S.webgl, orbit: { theta: -0.42, phi: 0.86, radius: 36, target: null },
      observer: null, clockStart: 0
    };
  }

  // يُستخدم للاختبار ولأي تفاعل برمجي لاحق: إحداثيات الشاشة لرأس موظف.
  function screenPoint(employeeId) {
    if (!S.mounted) return null;
    var found = null;
    S.workers.forEach(function (w) {
      if (w.userData.employeeId === employeeId) found = w;
    });
    if (!found || !found.userData.badge) return null;
    var v = found.userData.badge.getWorldPosition(new THREE.Vector3());
    v.project(S.camera);
    var r = S.renderer.domElement.getBoundingClientRect();
    return {
      x: r.left + (v.x + 1) / 2 * r.width,
      y: r.top + (1 - v.y) / 2 * r.height
    };
  }

  function stats() {
    if (!S.mounted) return { mounted: false };
    var c = document.createElement('canvas');
    c.width = 240; c.height = 140;
    var ctx = c.getContext('2d');
    renderOnce();
    ctx.drawImage(S.renderer.domElement, 0, 0, c.width, c.height);
    var d = ctx.getImageData(0, 0, c.width, c.height).data;
    var lit = 0, total = c.width * c.height;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i] > 26 || d[i + 1] > 32 || d[i + 2] > 48) lit++;
    }
    return {
      mounted: true, workers: S.workers.length, pickables: S.pickables.length,
      visible: S.workers.filter(function (w) { return w.visible; }).length,
      renderRatio: Math.round((lit / total) * 100),
      camera: { theta: +S.orbit.theta.toFixed(2), phi: +S.orbit.phi.toFixed(2), radius: +S.orbit.radius.toFixed(1) }
    };
  }

  HQ.hq3d = {
    mount: mount, unmount: unmount, isMounted: function () { return S.mounted; },
    webglAvailable: function () { return S.webgl; },
    applyFilter: applyFilter, resetCamera: resetCamera, zoomBy: zoomBy,
    stats: stats, screenPoint: screenPoint
  };
})();
