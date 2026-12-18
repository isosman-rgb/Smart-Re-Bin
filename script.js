      const types = ["Paper", "Plastic", "Metal"],
        colors = ["#82b8e7", "#c5ed88", "#e9ba79"];
      let values = [0, 0, 0],
        count = 0;
      const $ = (id) => document.getElementById(id);
      function update() {
        $("count").textContent = count;
        $("avg").textContent =
          Math.round(values.reduce((a, b) => a + b, 0) / 3) + "%";
        $("bins").innerHTML = types
          .map(
            (t, i) =>
              '<div><div class="binlabel"><span>' +
              t +
              "</span><b>" +
              values[i] +
              '%</b></div><div class="track"><div class="fill" style="width:' +
              values[i] +
              "%;background:" +
              colors[i] +
              '"></div></div></div>',
          )
          .join("");
      }
      document.querySelectorAll("[data-type]").forEach(
        (b) =>
          (b.onclick = () => {
            let i = types.indexOf(b.dataset.type);
            if (values[i] >= 100) {
              $("log").textContent = types[i] + " compartment is full.";
              return;
            }
            values[i] = Math.min(100, values[i] + 10);
            count++;
            $("log").textContent = types[i] + " sorted successfully.";
            update();
          }),
      );
      $("reset").onclick = () => {
        values = [0, 0, 0];
        count = 0;
        $("log").textContent = "Ready to sort.";
        update();
      };
      update();

      try {
        const THREE = await import(
          "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js"
        );
        const host = document.getElementById("scene"),
          scene = new THREE.Scene(),
          camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.set(5.4, 4.2, 7.9);
        camera.lookAt(0, 1.58, 0);
        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
        });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.25;
        host.appendChild(renderer.domElement);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x6f8e76, 2.4));
        const key = new THREE.DirectionalLight(0xfff6e4, 3.8);
        key.position.set(-4, 7, 5);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -5;
        key.shadow.camera.right = 5;
        key.shadow.camera.top = 5;
        key.shadow.camera.bottom = -5;
        key.shadow.normalBias = 0.025;
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xb4dca5, 3.2);
        rim.position.set(5, 5, -5);
        scene.add(rim);
        const fill = new THREE.DirectionalLight(0xa7cfff, 0.8);
        fill.position.set(4, 2, 7);
        scene.add(fill);
        const group = new THREE.Group();
        scene.add(group);
        const mat = (c, m = 0.18, r = 0.34) =>
          new THREE.MeshStandardMaterial({
            color: c,
            metalness: m,
            roughness: r,
          });
        const body = mat(0xd5ddd1, 0.35),
          dark = mat(0x23392c, 0.3),
          black = mat(0x101b14, 0.12),
          trim = mat(0xb1bdb0, 0.7),
          accent = [0x79a9d7, 0xb8d978, 0xe0b270].map((c) => mat(c, 0.18));
        function box(w, h, d, x, y, z, m) {
          const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
          o.position.set(x, y, z);
          o.castShadow = true;
          o.receiveShadow = true;
          group.add(o);
          return o;
        }
        function rounded(w, h, d, r, x, y, z, m) {
          const s = new THREE.Shape();
          let a = -w / 2,
            b = -h / 2;
          s.moveTo(a + r, b);
          s.lineTo(a + w - r, b);
          s.quadraticCurveTo(a + w, b, a + w, b + r);
          s.lineTo(a + w, b + h - r);
          s.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
          s.lineTo(a + r, b + h);
          s.quadraticCurveTo(a, b + h, a, b + h - r);
          s.lineTo(a, b + r);
          s.quadraticCurveTo(a, b, a + r, b);
          let g = new THREE.ExtrudeGeometry(s, {
            depth: d - 0.06,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.03,
            bevelSegments: 3,
            curveSegments: 8,
            steps: 1,
          });
          g.translate(0, 0, -(d - 0.06) / 2);
          let o = new THREE.Mesh(g, m);
          o.position.set(x, y, z);
          o.castShadow = true;
          o.receiveShadow = true;
          group.add(o);
          return o;
        }
        function cyl(r, h, x, y, z, m, rot = 0) {
          const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), m);
          o.position.set(x, y, z);
          o.rotation.x = rot;
          o.castShadow = true;
          group.add(o);
          return o;
        }
        function label(txt, sub, x, y, z, w, h, color) {
          let c = document.createElement("canvas");
          c.width = 512;
          c.height = 256;
          let ctx = c.getContext("2d");
          ctx.textAlign = "center";
          ctx.fillStyle = color;
          ctx.font = "bold 94px Arial";
          ctx.fillText(txt, 256, sub ? 109 : 156);
          if (sub) {
            ctx.font = "bold 43px Arial";
            ctx.fillText(sub, 256, 183);
          }
          let t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          let o = new THREE.Mesh(
            new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({
              map: t,
              transparent: true,
              depthWrite: false,
            }),
          );
          o.position.set(x, y, z);
          group.add(o);
        }
        rounded(2.68, 0.16, 1.53, 0.06, 0, 0.18, 0, dark);
        rounded(2.53, 2.39, 1.42, 0.09, 0, 1.45, 0, body);
        rounded(2.63, 0.19, 1.52, 0.07, 0, 2.68, 0, dark);
        rounded(2.51, 0.45, 1.43, 0.09, 0, 2.98, 0, dark);
        rounded(2.35, 0.08, 1.25, 0.035, 0, 3.245, 0, trim);
        rounded(1.4, 0.22, 0.055, 0.06, -0.12, 3.02, 0.74, black);
        rounded(1.17, 0.045, 0.06, 0.018, -0.12, 3.08, 0.77, trim);
        cyl(0.068, 0.055, 0.91, 3.02, 0.765, black, Math.PI / 2);
        cyl(0.027, 0.06, 0.91, 3.02, 0.8, mat(0xc3f18c), Math.PI / 2);
        label("Re:Bin", "", -0.72, 2.68, 0.794, 0.76, 0.32, "#dcf6aa");
        for (let i = 0; i < 3; i++) {
          let x = (i - 1) * 0.82;
          rounded(0.74, 1.94, 0.075, 0.035, x, 1.41, 0.74, mat(0xeef3e9, 0.2));
          rounded(0.72, 0.3, 0.095, 0.035, x, 2.19, 0.8, accent[i]);
          rounded(0.23, 0.044, 0.1, 0.014, x, 1.88, 0.81, trim);
          label(
            "♻",
            ["PAPER", "PLASTIC", "METAL"][i],
            x,
            1.3,
            0.799,
            0.65,
            0.34,
            "#274534",
          );
        }
        for (const x of [-1.06, 1.06])
          for (const z of [-0.48, 0.48]) cyl(0.12, 0.16, x, 0.08, z, black);
        for (let i = 0; i < 7; i++)
          box(0.022, 0.18, 0.016, -0.62 + i * 0.075, 2.91, -0.72, black);
        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(4, 80),
          new THREE.ShadowMaterial({ opacity: 0.35 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        floor.position.y = -0.01;
        scene.add(floor);
        let angle = -0.3,
          spinning = !matchMedia("(prefers-reduced-motion: reduce)").matches,
          drag = false,
          last = 0;
        const spin = document.getElementById("spin");
        function sync() {
          spin.textContent = spinning ? "Ⅱ" : "▶";
          spin.setAttribute(
            "aria-label",
            spinning ? "Pause rotation" : "Play rotation",
          );
        }
        sync();
        spin.onclick = () => {
          spinning = !spinning;
          sync();
        };
        document.getElementById("home").onclick = () => {
          angle = -0.3;
        };
        host.addEventListener("pointerdown", (e) => {
          drag = true;
          last = e.clientX;
          host.setPointerCapture(e.pointerId);
        });
        host.addEventListener("pointermove", (e) => {
          if (drag) {
            angle += (e.clientX - last) * 0.009;
            last = e.clientX;
          }
        });
        host.addEventListener("pointerup", () => (drag = false));
        host.addEventListener("pointercancel", () => (drag = false));
        function resize() {
          let w = host.clientWidth,
            h = host.clientHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.zoom = Math.min(1.22, (w / h) * 0.96);
          camera.updateProjectionMatrix();
        }
        new ResizeObserver(resize).observe(host);
        resize();
        document.getElementById("hero").classList.add("ready");
        let prev = performance.now();
        function frame(t) {
          requestAnimationFrame(frame);
          let dt = Math.min((t - prev) / 1000, 0.05);
          prev = t;
          if (spinning && !drag) angle += dt * 0.27;
          group.rotation.y = angle;
          renderer.render(scene, camera);
        }
        requestAnimationFrame(frame);
      } catch (e) {
        document.getElementById("fallback").innerHTML =
          "<b>♻</b><span>3D view unavailable on this device.</span>";
        console.warn(e);
      }
