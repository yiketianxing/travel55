const fs = require('fs');
const path = require('path');

function createSimplePNG(size, color) {
  const width = size;
  const height = size;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf) {
    let crc = -1;
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
    }
    return (crc ^ -1) >>> 0;
  }

  function createChunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typeBuffer = Buffer.from(type);
    const crcData = Buffer.concat([typeBuffer, data]);
    const crcValue = Buffer.alloc(4);
    crcValue.writeUInt32BE(crc32(crcData));
    return Buffer.concat([length, typeBuffer, data, crcValue]);
  }

  const rawData = [];
  for (let y = 0; y < height; y++) {
    rawData.push(0);
    for (let x = 0; x < width; x++) {
      rawData.push(0, 0, 0, 0);
    }
  }

  const { deflateSync } = require('zlib');
  const compressed = deflateSync(Buffer.from(rawData));

  const ihdrChunk = createChunk('IHDR', ihdrData);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createIconWithShape(size, r, g, b, drawFn) {
  const width = size;
  const height = size;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;

  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }

  function crc32(buf) {
    let crc = -1;
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
    }
    return (crc ^ -1) >>> 0;
  }

  function createChunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const typeBuffer = Buffer.from(type);
    const crcData = Buffer.concat([typeBuffer, data]);
    const crcValue = Buffer.alloc(4);
    crcValue.writeUInt32BE(crc32(crcData));
    return Buffer.concat([length, typeBuffer, data, crcValue]);
  }

  const rawData = [];
  for (let y = 0; y < height; y++) {
    rawData.push(0);
    for (let x = 0; x < width; x++) {
      const result = drawFn(x, y, width, height, r, g, b);
      rawData.push(result.r, result.g, result.b, result.a);
    }
  }

  const { deflateSync } = require('zlib');
  const compressed = deflateSync(Buffer.from(rawData));

  const ihdrChunk = createChunk('IHDR', ihdrData);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function drawPlanIcon(x, y, w, h, r, g, b) {
  const cx = w / 2, cy = h / 2;
  const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);

  if (dist < 18 && dist > 12) {
    return { r: r, g: g, b: b, a: 255 };
  }

  if (x >= cx - 3 && x <= cx + 3 && y >= 8 && y <= cy + 12) {
    return { r: r, g: g, b: b, a: 255 };
  }

  if (x >= cx - 8 && x <= cx + 8 && y >= cy - 4 && y <= cy + 4) {
    return { r: r, g: g, b: b, a: 255 };
  }

  return { r: 0, g: 0, b: 0, a: 0 };
}

function drawTripIcon(x, y, w, h, r, g, b) {
  const cx = w / 2, cy = h / 2;

  if (x >= 10 && x <= 38 && y >= 10 && y <= 38) {
    const rx = (x - 10) / 28;
    const ry = (y - 10) / 28;
    const dist = Math.sqrt((rx - 0.5) ** 2 + (ry - 0.5) ** 2);
    if (dist < 0.5) {
      return { r: r, g: g, b: b, a: 255 };
    }
  }

  if (x >= 15 && x <= 33 && y >= 18 && y <= 22) {
    return { r: r, g: g, b: b, a: 255 };
  }

  if (x >= 15 && x <= 33 && y >= 26 && y <= 30) {
    return { r: r, g: g, b: b, a: 255 };
  }

  return { r: 0, g: 0, b: 0, a: 0 };
}

function drawTracksIcon(x, y, w, h, r, g, b) {
  const cx = w / 2, cy = h / 2;

  if (x >= 12 && x <= 36 && y >= 12 && y <= 36) {
    const rx = (x - 12) / 24;
    const ry = (y - 12) / 24;
    const dist = Math.sqrt((rx - 0.5) ** 2 + (ry - 0.5) ** 2);
    if (dist < 0.5) {
      return { r: r, g: g, b: b, a: 255 };
    }
  }

  if (x >= 18 && x <= 30 && y >= 18 && y <= 22) {
    return { r: 255, g: 255, b: 255, a: 255 };
  }

  if (x >= 18 && x <= 30 && y >= 26 && y <= 30) {
    return { r: 255, g: 255, b: 255, a: 255 };
  }

  if (x >= 18 && x <= 30 && y >= 34 && y <= 38) {
    return { r: 255, g: 255, b: 255, a: 255 };
  }

  return { r: 0, g: 0, b: 0, a: 0 };
}

const inactiveColor = { r: 142, g: 142, b: 147 };
const activeColor = { r: 184, g: 168, b: 216 };

const icons = [
  { name: 'plan.png', draw: (x, y, w, h) => drawPlanIcon(x, y, w, h, inactiveColor.r, inactiveColor.g, inactiveColor.b) },
  { name: 'plan-active.png', draw: (x, y, w, h) => drawPlanIcon(x, y, w, h, activeColor.r, activeColor.g, activeColor.b) },
  { name: 'trip.png', draw: (x, y, w, h) => drawTripIcon(x, y, w, h, inactiveColor.r, inactiveColor.g, inactiveColor.b) },
  { name: 'trip-active.png', draw: (x, y, w, h) => drawTripIcon(x, y, w, h, activeColor.r, activeColor.g, activeColor.b) },
  { name: 'tracks.png', draw: (x, y, w, h) => drawTracksIcon(x, y, w, h, inactiveColor.r, inactiveColor.g, inactiveColor.b) },
  { name: 'tracks-active.png', draw: (x, y, w, h) => drawTracksIcon(x, y, w, h, activeColor.r, activeColor.g, activeColor.b) },
];

const outputDir = path.join(__dirname, '..', 'images');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

icons.forEach(({ name, draw }) => {
  const data = createIconWithShape(48, 0, 0, 0, draw);
  fs.writeFileSync(path.join(outputDir, name), data);
  console.log(`Created ${name}`);
});

console.log('All icons generated!');
