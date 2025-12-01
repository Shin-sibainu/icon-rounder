// DOM Elements
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const previewSection = document.getElementById('previewSection');
const originalPreview = document.getElementById('originalPreview');
const resultCanvas = document.getElementById('resultCanvas');
const radiusSlider = document.getElementById('radiusSlider');
const radiusValue = document.getElementById('radiusValue');
const downloadBtn = document.getElementById('downloadBtn');
const presetBtns = document.querySelectorAll('.preset-btn');

// State
let currentImage = null;
let currentRadius = 22.37;

// Initialize
function init() {
  setupEventListeners();
}

function setupEventListeners() {
  // Drag and drop
  dropzone.addEventListener('dragover', handleDragOver);
  dropzone.addEventListener('dragleave', handleDragLeave);
  dropzone.addEventListener('drop', handleDrop);
  dropzone.addEventListener('click', () => fileInput.click());
  
  // File input
  fileInput.addEventListener('change', handleFileSelect);
  
  // Slider
  radiusSlider.addEventListener('input', handleRadiusChange);
  
  // Preset buttons
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => handlePresetClick(btn));
  });
  
  // Download
  downloadBtn.addEventListener('click', handleDownload);
}

// Drag and Drop handlers
function handleDragOver(e) {
  e.preventDefault();
  dropzone.classList.add('dragover');
}

function handleDragLeave(e) {
  e.preventDefault();
  dropzone.classList.remove('dragover');
}

function handleDrop(e) {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    processFile(files[0]);
  }
}

function handleFileSelect(e) {
  const files = e.target.files;
  if (files.length > 0) {
    processFile(files[0]);
  }
}

// File processing
function processFile(file) {
  if (!file.type.startsWith('image/')) {
    alert('画像ファイルを選択してください');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      currentImage = img;
      displayImage();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function displayImage() {
  if (!currentImage) return;
  
  // Show original
  originalPreview.src = currentImage.src;
  
  // Show preview section
  previewSection.classList.add('active');
  
  // Apply rounded corners
  applyRoundedCorners();
}

// Rounded corners logic using continuous curvature (superellipse)
function applyRoundedCorners() {
  if (!currentImage) return;
  
  const size = Math.max(currentImage.width, currentImage.height);
  const canvas = resultCanvas;
  const ctx = canvas.getContext('2d');
  
  canvas.width = currentImage.width;
  canvas.height = currentImage.height;
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Calculate radius in pixels
  const radiusPercent = currentRadius / 100;
  const radius = Math.min(canvas.width, canvas.height) * radiusPercent;
  
  // Create rounded rectangle path
  ctx.beginPath();
  
  if (currentRadius >= 50) {
    // Perfect circle/ellipse
    ctx.ellipse(
      canvas.width / 2,
      canvas.height / 2,
      canvas.width / 2,
      canvas.height / 2,
      0, 0, Math.PI * 2
    );
  } else if (currentRadius > 0) {
    // iOS-style continuous corner using squircle approximation
    drawSquircle(ctx, 0, 0, canvas.width, canvas.height, radius);
  } else {
    // Square
    ctx.rect(0, 0, canvas.width, canvas.height);
  }
  
  ctx.closePath();
  ctx.clip();
  
  // Draw image
  ctx.drawImage(currentImage, 0, 0);
}

// Draw iOS-style squircle (continuous curvature corners)
function drawSquircle(ctx, x, y, width, height, radius) {
  // iOS uses a continuous curvature that's smoother than regular rounded corners
  // This approximation uses bezier curves to create a similar effect
  const r = Math.min(radius, width / 2, height / 2);
  
  // Control point offset for smoother corners (iOS style)
  const k = 0.55228474983; // Magic number for circular arc approximation with bezier
  const smoothK = 0.6; // Slightly higher for iOS-like continuous curvature
  
  const right = x + width;
  const bottom = y + height;
  
  ctx.moveTo(x + r, y);
  
  // Top edge
  ctx.lineTo(right - r, y);
  
  // Top right corner
  ctx.bezierCurveTo(
    right - r + r * smoothK, y,
    right, y + r - r * smoothK,
    right, y + r
  );
  
  // Right edge
  ctx.lineTo(right, bottom - r);
  
  // Bottom right corner
  ctx.bezierCurveTo(
    right, bottom - r + r * smoothK,
    right - r + r * smoothK, bottom,
    right - r, bottom
  );
  
  // Bottom edge
  ctx.lineTo(x + r, bottom);
  
  // Bottom left corner
  ctx.bezierCurveTo(
    x + r - r * smoothK, bottom,
    x, bottom - r + r * smoothK,
    x, bottom - r
  );
  
  // Left edge
  ctx.lineTo(x, y + r);
  
  // Top left corner
  ctx.bezierCurveTo(
    x, y + r - r * smoothK,
    x + r - r * smoothK, y,
    x + r, y
  );
}

// Slider handler
function handleRadiusChange(e) {
  currentRadius = parseFloat(e.target.value);
  radiusValue.textContent = `${currentRadius.toFixed(currentRadius % 1 === 0 ? 0 : 2)}%`;
  
  // Update active preset button
  updatePresetButtons();
  
  // Re-apply rounded corners
  applyRoundedCorners();
}

function handlePresetClick(btn) {
  const value = parseFloat(btn.dataset.value);
  currentRadius = value;
  radiusSlider.value = value;
  radiusValue.textContent = `${value.toFixed(value % 1 === 0 ? 0 : 2)}%`;
  
  // Update active state
  presetBtns.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  
  // Re-apply rounded corners
  applyRoundedCorners();
}

function updatePresetButtons() {
  presetBtns.forEach(btn => {
    const value = parseFloat(btn.dataset.value);
    if (Math.abs(value - currentRadius) < 0.1) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Download handler
function handleDownload() {
  if (!currentImage) return;
  
  // Create download link
  const link = document.createElement('a');
  link.download = 'rounded-icon.png';
  link.href = resultCanvas.toDataURL('image/png');
  link.click();
}

// Initialize app
init();

