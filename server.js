const express = require('express');
const fs = require('fs');
const path = require('path');
const https = require('https');

const app = express();

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-this-admin-password';

const DATA_DIR = path.join(__dirname, 'data');
const CUSTOM_STATIONS_FILE = path.join(DATA_DIR, 'custom-stations.json');
const UNR_CACHE_FILE = path.join(DATA_DIR, 'unr-stations-cache.json');
const UNR_SOURCE_URL = 'https://geodesy.unr.edu/NGLStationPages/DataHoldings.txt';

let stationCache = {
  imported: [],
  stationMap: new Map(),
  stats: null,
  lastFetched: null
};

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function requireAdmin(req, res, next) {
  const adminKey = req.headers['x-admin-key'];
  if (!adminKey || adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Admin authorization required' });
  }
  next();
}

function ensureDataFiles() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CUSTOM_STATIONS_FILE)) fs.writeFileSync(CUSTOM_STATIONS_FILE, '[]', 'utf8');
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, res => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchText(res.headers.location));
        }

        if (res.statusCode !== 200) {
          reject(new Error(`Request failed: ${res.statusCode}`));
          return;
        }

        let data = '';
        res.on('data', chunk => {
          data += chunk;
        });
        res.on('end', () => resolve(data));
      })
      .on('error', reject);
  });
}

function getContinent(lat, lon) {
  if (lat >= 35 && lat <= 72 && lon >= -25 && lon <= 45) return 'Europe';
  if (lat >= -35 && lat <= 37 && lon >= -20 && lon <= 55) return 'Africa';
  if (lat >= 1 && lat <= 72 && lon >= 25 && lon <= 180) return 'Asia';
  if (lat >= -50 && lat <= 1 && lon >= 95 && lon <= 180) return 'Oceania';
  if (lat >= -50 && lat <= 15 && lon >= -82 && lon <= -34) return 'South America';
  if (lat >= 15 && lat <= 72 && lon >= -170 && lon <= -50) return 'North America';
  if (lat >= -90 && lat <= -60) return 'Antarctica';
  return 'Other';
}

function parseUNRData(rawText) {
  const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const stations = [];
  const today = new Date();
  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() - 60);

  for (const line of lines) {
    if (!/^\w{4}/.test(line)) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 11) continue;

    const id = parts[0];
    const latitude = Number(parts[1]);
    let longitude = Number(parts[2]);
    if (longitude > 180) longitude -= 360;

    const ellipsoidalHeight = Number(parts[3]);
    const beginDate = parts[7];
    const endDate = parts[8];
    const modifiedDate = parts[9];
    const solutions = Number(parts[10]);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;

    let status = 'Archived/completed';
    const endParsed = new Date(endDate);
    if (!Number.isNaN(endParsed.getTime()) && endParsed >= cutoff) {
      status = 'Active/ongoing';
    }

    stations.push({
      id,
      name: id,
      source: 'UNR',
      latitude,
      longitude,
      ellipsoidalHeight: Number.isFinite(ellipsoidalHeight) ? ellipsoidalHeight : null,
      beginDate: beginDate || null,
      endDate: endDate || null,
      modifiedDate: modifiedDate || null,
      solutionCount: Number.isFinite(solutions) ? solutions : null,
      status,
      continent: getContinent(latitude, longitude),
      network: 'Nevada Geodetic Laboratory',
      stationType: 'Imported GNSS station',
      description: 'Imported from Nevada Geodetic Laboratory public station holdings.',
      stationPage: `https://geodesy.unr.edu/NGLStationPages/stations/${id}.sta`
    });
  }

  return stations;
}

function computeStats(stations) {
  const continents = {};
  let active = 0;
  let archived = 0;
  let totalSolutions = 0;
  let earliestYear = 9999;

  for (const st of stations) {
    const c = st.continent || 'Other';
    continents[c] = (continents[c] || 0) + 1;

    if (st.status === 'Active/ongoing') active++;
    else archived++;

    if (st.solutionCount) totalSolutions += st.solutionCount;

    if (st.beginDate) {
      const y = parseInt(st.beginDate, 10);
      if (y > 1980 && y < earliestYear) earliestYear = y;
    }
  }

  return {
    continents,
    active,
    archived,
    totalSolutions,
    earliestYear: earliestYear === 9999 ? null : earliestYear,
    total: stations.length
  };
}

function rebuildCache(importedStations) {
  const customStations = readJson(CUSTOM_STATIONS_FILE, []);
  const all = [...customStations, ...importedStations];
  const stationMap = new Map();

  for (const st of all) {
    stationMap.set(st.id, st);
  }

  stationCache = {
    imported: importedStations,
    stationMap,
    stats: computeStats(all),
    lastFetched: new Date().toISOString()
  };
}

async function refreshFromRemote() {
  try {
    const raw = await fetchText(UNR_SOURCE_URL);
    const parsed = parseUNRData(raw);
    writeJson(UNR_CACHE_FILE, { fetchedAt: new Date().toISOString(), stations: parsed });
    rebuildCache(parsed);
    return { success: true, count: parsed.length };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function initializeStations() {
  ensureDataFiles();

  const diskCache = readJson(UNR_CACHE_FILE, null);
  if (diskCache && Array.isArray(diskCache.stations) && diskCache.stations.length > 0) {
    rebuildCache(diskCache.stations);
    return;
  }

  await refreshFromRemote();
}

function normalizeCustomStation(body) {
  const id = String(body.id || '').trim().toUpperCase();
  const name = String(body.name || id).trim();
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);

  const ellipsoidalHeight =
    body.ellipsoidalHeight === '' || body.ellipsoidalHeight == null
      ? null
      : Number(body.ellipsoidalHeight);

  if (!id || id.length < 3) throw new Error('Station ID must be at least 3 characters.');
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error('Latitude must be between -90 and 90.');
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('Longitude must be between -180 and 180.');
  }
  if (ellipsoidalHeight !== null && !Number.isFinite(ellipsoidalHeight)) {
    throw new Error('Height must be numeric.');
  }

  return {
    id,
    name,
    source: 'ADMIN',
    latitude,
    longitude,
    ellipsoidalHeight,
    beginDate: body.beginDate || null,
    endDate: body.endDate || null,
    modifiedDate: new Date().toISOString().slice(0, 10),
    solutionCount:
      body.solutionCount === '' || body.solutionCount == null ? null : Number(body.solutionCount),
    status: body.status || 'Custom station',
    continent: getContinent(latitude, longitude),
    network: body.network || 'User Added Network',
    stationType: body.stationType || 'Custom GNSS station',
    description: body.description || 'Custom station added by administrator.',
    stationPage: body.stationPage || '',
    createdAt: new Date().toISOString()
  };
}

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = deg => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

app.get('/api/stations', (req, res) => {
  const customStations = readJson(CUSTOM_STATIONS_FILE, []);
  const q = String(req.query.q || '').trim().toLowerCase();
  const source = String(req.query.source || '').trim().toUpperCase();

  let stations = [...customStations, ...stationCache.imported];

  if (source) {
    stations = stations.filter(st => String(st.source || '').toUpperCase() === source);
  }

  if (q) {
    stations = stations.filter(st =>
      [st.id, st.name, st.network, st.description, st.status, st.continent]
        .filter(Boolean)
        .some(v => String(v).toLowerCase().includes(q))
    );
  }

  res.json({
    count: stations.length,
    importedCount: stationCache.imported.length,
    customCount: customStations.length,
    stats: stationCache.stats,
    lastFetched: stationCache.lastFetched,
    stations
  });
});

app.get('/api/stations/:id', (req, res) => {
  const stationId = String(req.params.id || '').trim().toUpperCase();
  const customStations = readJson(CUSTOM_STATIONS_FILE, []);
  const allStations = [...customStations, ...stationCache.imported];
  const station = allStations.find(st => st.id === stationId);

  if (!station) {
    return res.status(404).json({ error: 'Station not found' });
  }

  const nearby = allStations
    .filter(st => st.id !== station.id)
    .map(st => ({
      id: st.id,
      network: st.network,
      distanceKm: haversine(station.latitude, station.longitude, st.latitude, st.longitude)
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 5);

  res.json({ station, nearby });
});

app.post('/api/stations', requireAdmin, (req, res) => {
  try {
    const customStations = readJson(CUSTOM_STATIONS_FILE, []);
    const station = normalizeCustomStation(req.body);

    if (customStations.some(s => s.id === station.id) || stationCache.stationMap.has(station.id)) {
      return res.status(400).json({ error: 'Station ID already exists.' });
    }

    customStations.unshift(station);
    writeJson(CUSTOM_STATIONS_FILE, customStations);
    rebuildCache(stationCache.imported);

    res.status(201).json({ message: 'Station added.', station });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/admin/refresh', requireAdmin, async (req, res) => {
  const result = await refreshFromRemote();
  if (!result.success) {
    return res.status(500).json(result);
  }
  res.json(result);
});

initializeStations().then(() => {
  app.listen(PORT, () => {
    console.log(`GNSS Station Locator running on http://localhost:${PORT}`);
  });
});