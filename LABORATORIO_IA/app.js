const URL_MODELO = "./model/";
let model, webcam, labelContainer, maxPredictions;
let webcamActiva = false;
let contadores = {};

async function init() {
  const modelURL = URL_MODELO + "model.json";
  const metadataURL = URL_MODELO + "metadata.json";
  model = await tmImage.load(modelURL, metadataURL);
  maxPredictions = model.getTotalClasses();

  labelContainer = document.getElementById("label-container");
  labelContainer.innerHTML = "";
  for (let i = 0; i < maxPredictions; i++) {
    labelContainer.appendChild(document.createElement("div"));
  }

  webcamActiva = true;
  const flip = true;
  webcam = new tmImage.Webcam(400, 400, flip);
  await webcam.setup();
  await webcam.play();

  const camContainer = document.getElementById("webcam-container");
  camContainer.innerHTML = "";
  camContainer.appendChild(webcam.canvas);

  document.getElementById("btn-iniciar").textContent = "⏹ Detener Cámara";
  document.getElementById("seccion-webcam").style.display = "block";
  document.getElementById("seccion-upload").style.display = "none";

  window.requestAnimationFrame(loop);
}

async function loop() {
  if (!webcamActiva) return;
  webcam.update();
  await predict(webcam.canvas);
  window.requestAnimationFrame(loop);
}

async function predict(input) {
  if (!model) return;
  const prediction = await model.predict(input);

  const config = {
    "GATO": { icono: "🐱", veredicto: "Es un felino", color: "#f59e0b", colorDark: "#78350f", colorBorder: "rgba(245,158,11,0.5)", colorBar: "linear-gradient(90deg,#d97706,#f59e0b,#fcd34d)", colorBg: "rgba(245,158,11,0.06)" },
    "PERRO": { icono: "🐶", veredicto: "Es un canino", color: "#34d399", colorDark: "#064e3b", colorBorder: "rgba(52,211,153,0.5)", colorBar: "linear-gradient(90deg,#059669,#34d399,#6ee7b7)", colorBg: "rgba(52,211,153,0.06)" },
    "CAT":   { icono: "🐱", veredicto: "Es un felino", color: "#f59e0b", colorDark: "#78350f", colorBorder: "rgba(245,158,11,0.5)", colorBar: "linear-gradient(90deg,#d97706,#f59e0b,#fcd34d)", colorBg: "rgba(245,158,11,0.06)" },
    "DOG":   { icono: "🐶", veredicto: "Es un canino", color: "#34d399", colorDark: "#064e3b", colorBorder: "rgba(52,211,153,0.5)", colorBar: "linear-gradient(90deg,#059669,#34d399,#6ee7b7)", colorBg: "rgba(52,211,153,0.06)" },
    "ZORRO": { icono: "🦊", veredicto: "Es un zorro",  color: "#fb923c", colorDark: "#7c2d12", colorBorder: "rgba(251,146,60,0.5)",  colorBar: "linear-gradient(90deg,#ea580c,#fb923c,#fdba74)", colorBg: "rgba(251,146,60,0.06)" },
    "LOBO":  { icono: "🐺", veredicto: "Es un lobo",   color: "#94a3b8", colorDark: "#1e293b", colorBorder: "rgba(148,163,184,0.5)", colorBar: "linear-gradient(90deg,#64748b,#94a3b8,#cbd5e1)", colorBg: "rgba(148,163,184,0.06)" },
  };

  const maxProb = Math.max(...prediction.map(p => p.probability));
  const ganador = prediction.find(p => p.probability === maxProb);
  const nombreGanador = ganador.className.toUpperCase();

  // Actualizar contador solo si hay confianza alta
  if (ganador.probability > 0.6) {
    contadores[ganador.className] = (contadores[ganador.className] || 0) + 1;
    actualizarContador();
  }

  labelContainer.innerHTML = "";

  for (let i = 0; i < maxPredictions; i++) {
    const nombre = prediction[i].className.toUpperCase();
    const pct = (prediction[i].probability * 100).toFixed(1);
    const esGanador = prediction[i].probability === maxProb;
    const cfg = config[nombre] || { icono: "🐾", veredicto: nombre, color: "#34d399", colorDark: "#064e3b", colorBorder: "rgba(52,211,153,0.5)", colorBar: "linear-gradient(90deg,#059669,#34d399)", colorBg: "rgba(52,211,153,0.06)" };

    const div = document.createElement("div");
    div.className = "label-item" + (esGanador ? " winner" : "");
    div.style.borderColor = esGanador ? cfg.colorBorder : "rgba(255,255,255,0.06)";
    div.style.background = esGanador ? cfg.colorBg : "#0d1117";
    if (esGanador) div.style.boxShadow = `0 0 24px ${cfg.color}22`;

    div.innerHTML = `
      <div class="winner-badge" style="background:${cfg.color};color:${cfg.colorDark}">✦ Detectado</div>
      <div class="label-animal-icon">${cfg.icono}</div>
      <div class="label-animal-name" style="color:${cfg.color}">${prediction[i].className}</div>
      <div class="label-verdict" style="color:${cfg.color};background:${cfg.colorBg}">${cfg.veredicto}</div>
      <div class="label-pct-big" style="color:${esGanador ? cfg.color : '#4a5e4d'}">${pct}<span style="font-size:14px;font-weight:600;opacity:0.5">%</span></div>
      <div class="bar-wrap"><div class="bar-fill" style="width:${pct}%;background:${cfg.colorBar}"></div></div>
    `;
    labelContainer.appendChild(div);
  }
}

function actualizarContador() {
  const contenedor = document.getElementById("contador-container");
  if (!contenedor) return;
  contenedor.innerHTML = "";

  const config = {
    "GATO": { icono: "🐱", color: "#f59e0b" },
    "PERRO": { icono: "🐶", color: "#059669" },
    "CAT":   { icono: "🐱", color: "#f59e0b" },
    "DOG":   { icono: "🐶", color: "#059669" },
    "ZORRO": { icono: "🦊", color: "#fb923c" },
    "LOBO":  { icono: "🐺", color: "#64748b" },
  };

  for (const [nombre, total] of Object.entries(contadores)) {
    const cfg = config[nombre.toUpperCase()] || { icono: "🐾", color: "#059669" };
    const div = document.createElement("div");
    div.className = "contador-item";
    div.style.borderColor = cfg.color + "44";
    div.style.boxShadow = `0 4px 16px ${cfg.color}18`;
    div.innerHTML = `
      <span class="contador-icono">${cfg.icono}</span>
      <span class="contador-nombre" style="color:${cfg.color}">${nombre}</span>
      <span class="contador-num animado" style="color:${cfg.color}">${total}</span>
    `;
    contenedor.appendChild(div);
  }
}

function switchTab(tab) {
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.querySelector(`[data-tab="${tab}"]`).classList.add("active");

  if (tab === "webcam") {
    document.getElementById("seccion-webcam").style.display = "block";
    document.getElementById("seccion-upload").style.display = "none";
  } else {
    document.getElementById("seccion-webcam").style.display = "none";
    document.getElementById("seccion-upload").style.display = "block";
    if (webcam) { webcam.stop(); webcamActiva = false; }
  }
}

async function handleUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Cargar modelo si no está cargado aún
  if (!model) {
    const modelURL = URL_MODELO + "model.json";
    const metadataURL = URL_MODELO + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    labelContainer = document.getElementById("label-container");
    labelContainer.innerHTML = "";
    for (let i = 0; i < maxPredictions; i++) {
      labelContainer.appendChild(document.createElement("div"));
    }
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = document.getElementById("preview-img");
    img.src = e.target.result;
    img.style.display = "block";
    img.onload = () => predict(img);
  };
  reader.readAsDataURL(file);
}

function handleDrop(event) {
  event.preventDefault();
  document.getElementById("drop-zone").classList.remove("drag-over");
  const file = event.dataTransfer.files[0];
  if (file) {
    const fakeEvent = { target: { files: [file] } };
    handleUpload(fakeEvent);
  }
}