const COUNTRY_BOUNDS = {
  india: [[8.4, 68.7], [37.6, 97.4]],
  'united states': [[24.5, -124.8], [49.4, -66.9]],
  usa: [[24.5, -124.8], [49.4, -66.9]],
  us: [[24.5, -124.8], [49.4, -66.9]],
  china: [[18.2, 73.5], [53.6, 134.8]],
  russia: [[41.2, 19.6], [81.9, 190.0]],
  brazil: [[-33.7, -73.9], [5.3, -28.8]],
  australia: [[-43.6, 113.3], [-10.7, 153.6]],
  canada: [[41.7, -141.0], [83.1, -52.6]],
  japan: [[24.0, 122.9], [45.5, 145.8]],
  germany: [[47.3, 5.9], [55.1, 15.0]],
  france: [[42.3, -4.8], [51.1, 8.2]],
  'united kingdom': [[49.9, -8.6], [60.9, 1.8]],
  uk: [[49.9, -8.6], [60.9, 1.8]],
  italy: [[36.6, 6.6], [47.1, 18.5]],
  spain: [[36.0, -9.3], [43.8, 4.3]],
  mexico: [[14.5, -118.4], [32.7, -86.7]],
  'south africa': [[-34.8, 16.4], [-22.1, 32.9]],
  argentina: [[-55.1, -73.6], [-21.8, -53.6]],
  'new zealand': [[-47.3, 166.4], [-34.4, 178.6]],
  indonesia: [[-11.0, 95.0], [6.1, 141.0]],
  norway: [[57.8, 4.5], [71.2, 31.1]],
  sweden: [[55.3, 10.9], [69.1, 24.2]],
  finland: [[59.8, 20.5], [70.1, 31.6]],
  poland: [[49.0, 14.1], [54.8, 24.1]],
  turkey: [[36.0, 25.7], [42.1, 44.8]],
  iran: [[25.1, 44.0], [39.8, 63.3]],
  pakistan: [[23.7, 60.9], [37.1, 77.8]],
  nepal: [[26.3, 80.1], [30.4, 88.2]],
  'sri lanka': [[5.9, 79.7], [9.8, 81.9]],
  kenya: [[-4.7, 33.9], [4.6, 41.9]],
  nigeria: [[4.3, 2.7], [13.9, 14.7]],
  egypt: [[22.0, 24.7], [31.7, 37.1]],
  ethiopia: [[3.4, 33.0], [14.9, 47.9]],
  greece: [[34.8, 19.4], [41.7, 28.2]],
  portugal: [[37.0, -9.5], [42.2, -6.2]],
  chile: [[-55.9, -75.7], [-17.5, -66.4]],
  colombia: [[-4.2, -79.0], [12.5, -66.9]],
  peru: [[-18.4, -81.4], [-0.1, -68.7]],
  venezuela: [[0.7, -73.4], [12.2, -59.8]],
  ukraine: [[44.4, 22.1], [52.4, 40.2]],
  kazakhstan: [[40.6, 50.3], [55.4, 87.4]],
  thailand: [[5.6, 97.3], [20.5, 105.7]],
  vietnam: [[8.6, 102.1], [23.4, 109.5]],
  philippines: [[4.6, 116.9], [20.9, 126.6]],
  malaysia: [[0.9, 99.6], [7.4, 119.3]],
  antarctica: [[-90.0, -180.0], [-60.0, 180.0]],
  iceland: [[63.3, -24.5], [66.5, -13.5]],
  switzerland: [[45.8, 5.9], [47.8, 10.5]],
  austria: [[46.4, 9.5], [49.0, 17.2]]
};

const CONTINENT_BOUNDS = {
  'North America': [[15.0, -170.0], [83.0, -52.0]],
  'South America': [[-56.0, -82.0], [13.0, -34.0]],
  Europe: [[34.0, -25.0], [72.0, 45.0]],
  Africa: [[-35.0, -20.0], [37.0, 55.0]],
  Asia: [[1.0, 25.0], [77.0, 180.0]],
  Oceania: [[-50.0, 95.0], [10.0, 180.0]],
  Antarctica: [[-90.0, -180.0], [-60.0, 180.0]]
};

const state = {
  map: null,
  lightTiles: null,
  darkTiles: null,
  markersLayer: null,
  allStations: [],
  chart: null,
  heightChart: null,
  apiStats: null,
  activeFilter: { type: 'country', value: 'india' },
  selectedStation: null
};

window.state = state;

const elements = {
  totalStations: document.getElementById('totalStations'),
  activeStations: document.getElementById('activeStations'),
  archivedStations: document.getElementById('archivedStations'),
  customStations: document.getElementById('customStations'),
  continentCards: document.getElementById('continentCards'),
  searchInput: document.getElementById('searchInput'),
  sourceFilter: document.getElementById('sourceFilter'),
  stationDetails: document.getElementById('stationDetails'),
  stationForm: document.getElementById('stationForm'),
  formMessage: document.getElementById('formMessage'),
  reloadBtn: document.getElementById('reloadBtn'),
  themeToggle: document.getElementById('themeToggle'),
  mobilePanelToggle: document.getElementById('mobilePanelToggle'),
  sidePanel: document.getElementById('sidePanel'),
  mapBadge: document.getElementById('mapBadge'),
  countrySearch: document.getElementById('countrySearch'),
  countrySearchBtn: document.getElementById('countrySearchBtn'),
  resetViewBtn: document.getElementById('resetViewBtn'),
  activeFilterBadge: document.getElementById('activeFilterBadge')
};

const heightValuePlugin = {
  id: 'heightValuePlugin',
  afterDatasetsDraw(chart) {
    if (!chart || chart.canvas?.id !== 'heightChart') return;
    const dataset = chart.data?.datasets?.[0];
    const meta = chart.getDatasetMeta(0);
    if (!dataset || !meta?.data) return;

    const isDark = document.body.classList.contains('dark');
    const color = isDark ? '#e8f0ff' : '#111111';
    const ctx = chart.ctx;

    ctx.save();
    ctx.fillStyle = color;
    ctx.font = '600 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';

    meta.data.forEach((bar, index) => {
      const value = dataset.data[index];
      if (value == null) return;
      ctx.fillText(String(value), bar.x, bar.y - 6);
    });

    ctx.restore();
  }
};

if (typeof Chart !== 'undefined') {
  const existing = Chart.registry?.plugins?.get && Chart.registry.plugins.get('heightValuePlugin');
  if (!existing) Chart.register(heightValuePlugin);
}

function titleCaseWords(value = '') {
  return String(value)
    .split(' ')
    .map(word => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function safeAddListener(el, event, handler) {
  if (el) el.addEventListener(event, handler);
}

function initMap() {
  state.map = L.map('map', {
    zoomControl: true,
    minZoom: 2,
    maxZoom: 18,
    zoomAnimation: true,
    fadeAnimation: true
  }).setView([20.5937, 78.9629], 5);

  state.lightTiles = L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }
  );

  state.darkTiles = L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }
  );

  (document.body.classList.contains('dark') ? state.darkTiles : state.lightTiles).addTo(state.map);

  state.markersLayer = L.markerClusterGroup({
    maxClusterRadius: 50,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: false,
    chunkedLoading: true,
    chunkInterval: 150,
    chunkDelay: 30,
    disableClusteringAtZoom: 12,
    iconCreateFunction(cluster) {
      const count = cluster.getChildCount();
      let size = 'small';
      let radius = 36;

      if (count > 500) {
        size = 'xlarge';
        radius = 58;
      } else if (count > 100) {
        size = 'large';
        radius = 48;
      } else if (count > 10) {
        size = 'medium';
        radius = 42;
      }

      return L.divIcon({
        html: `<div class="cluster-icon cluster-${size}">
          <span class="cluster-count">${count > 999 ? Math.round(count / 1000) + 'k' : count.toLocaleString()}</span>
          <div class="cluster-ring"></div>
        </div>`,
        className: 'custom-cluster',
        iconSize: [radius, radius]
      });
    }
  }).addTo(state.map);
}

function markerIcon() {
  return L.divIcon({
    html: `<div class="station-pin">
      <div class="pin-body"></div>
      <div class="pin-shadow"></div>
    </div>`,
    className: 'custom-marker',
    iconSize: [22, 34],
    iconAnchor: [11, 34],
    tooltipAnchor: [0, -34]
  });
}

async function fetchStations() {
  const q = encodeURIComponent(elements.searchInput.value.trim());
  const source = encodeURIComponent(elements.sourceFilter.value);
  const response = await fetch(`/api/stations?q=${q}&source=${source}`);
  if (!response.ok) throw new Error('Failed to load stations');
  return response.json();
}

async function fetchStationDetails(id) {
  const response = await fetch(`/api/stations/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error('Failed to load station details');
  return response.json();
}

function filterStationsByCountry(stations, countryKey) {
  const bounds = COUNTRY_BOUNDS[String(countryKey).toLowerCase()];
  if (!bounds) return stations;
  const [[minLat, minLon], [maxLat, maxLon]] = bounds;
  return stations.filter(
    s =>
      s.latitude >= minLat &&
      s.latitude <= maxLat &&
      s.longitude >= minLon &&
      s.longitude <= maxLon
  );
}

function filterStationsByContinent(stations, continent) {
  return stations.filter(
    s => String(s.continent || '').toLowerCase() === String(continent).toLowerCase()
  );
}

function getFilteredStations() {
  let stations = state.allStations;
  if (state.activeFilter.type === 'country') {
    stations = filterStationsByCountry(stations, state.activeFilter.value);
  } else if (state.activeFilter.type === 'continent') {
    stations = filterStationsByContinent(stations, state.activeFilter.value);
  }
  return stations;
}

function updateActiveFilterBadge() {
  if (!elements.activeFilterBadge) return;

  const f = state.activeFilter;
  if (f.type === 'none') {
    elements.activeFilterBadge.textContent = 'All stations';
    elements.activeFilterBadge.className = 'filter-badge';
    return;
  }

  if (f.type === 'country') {
    elements.activeFilterBadge.textContent = titleCaseWords(f.value);
    elements.activeFilterBadge.className = 'filter-badge';
    return;
  }

  elements.activeFilterBadge.textContent = String(f.value || '');
  elements.activeFilterBadge.className = 'filter-badge';
}

function animateCounter(element, target, duration = 1200) {
  if (!element) return;
  const start = parseInt(String(element.textContent).replace(/,/g, ''), 10) || 0;
  const diff = target - start;

  if (diff === 0) {
    element.textContent = target.toLocaleString();
    return;
  }

  const startTime = performance.now();

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + diff * eased);
    element.textContent = current.toLocaleString();
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function renderMarkers(stations) {
  state.markersLayer.clearLayers();

  const markers = stations.map(station => {
    const marker = L.marker([station.latitude, station.longitude], { icon: markerIcon() });

    const heightStr =
      station.ellipsoidalHeight != null ? `${station.ellipsoidalHeight.toFixed(0)}m` : '—';
    const networkStr = String(station.network || 'Unknown').substring(0, 22);
    const isActive = station.status === 'Active/ongoing';

    marker.bindTooltip(
      `
      <div class="hover-tooltip">
        <div class="ht-header">
          <span class="ht-id">${station.id}</span>
          <span class="ht-status">${isActive ? '● Active' : '◆ Archived'}</span>
        </div>
        <div class="ht-row"><span class="ht-lbl">📍</span><span>${station.continent || 'Unknown'}</span></div>
        <div class="ht-row"><span class="ht-lbl">📡</span><span>${networkStr}</span></div>
        <div class="ht-row"><span class="ht-lbl">⬆️</span><span>${heightStr} ASL</span></div>
        <div class="ht-row"><span class="ht-lbl">🗓️</span><span>${station.beginDate || '—'}</span></div>
        <div class="ht-footer">Click for full details</div>
      </div>
      `,
      {
        direction: 'top',
        offset: [0, -4],
        opacity: 1,
        sticky: false,
        className: 'station-tooltip-rich'
      }
    );

    marker.on('click', () => showStationDetails(station.id));
    return marker;
  });

  state.markersLayer.addLayers(markers);
}

function renderStats(data, filteredCount) {
  const stats = data.stats || {};
  animateCounter(elements.totalStations, data.count || 0);
  animateCounter(elements.activeStations, stats.active || 0);
  animateCounter(elements.archivedStations, stats.archived || 0);
  animateCounter(elements.customStations, data.customCount || 0);

  if (elements.mapBadge) {
    elements.mapBadge.textContent = `${(filteredCount || data.count || 0).toLocaleString()} stations shown`;
  }
}

function renderContinentStrip(stats) {
  if (!stats || !stats.continents || !elements.continentCards) return;

  const continents = stats.continents;
  const total = stats.total || 1;
  const sorted = Object.entries(continents).sort((a, b) => b[1] - a[1]);

  elements.continentCards.innerHTML = sorted
    .map(([name, count]) => {
      const pct = ((count / total) * 100).toFixed(1);
      const isActive =
        state.activeFilter.type === 'continent' && state.activeFilter.value === name;

      return `
        <div class="continent-chip animate-in ${isActive ? 'continent-chip-active' : ''}"
             data-continent="${name}" role="button" tabindex="0"
             aria-label="Show ${name} stations on map" title="Click to explore ${name}">
          <span class="chip-name">${name}</span>
          <span class="chip-count">${count.toLocaleString()}</span>
          <div class="chip-bar" style="width:${pct}%;background:var(--text)"></div>
          <div class="chip-hover-label">View on map</div>
        </div>
      `;
    })
    .join('');

  elements.continentCards.querySelectorAll('.continent-chip').forEach(chip => {
    chip.addEventListener('click', () => selectContinent(chip.dataset.continent));
    chip.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectContinent(chip.dataset.continent);
      }
    });
  });
}

function selectContinent(continent) {
  state.activeFilter = { type: 'continent', value: continent };
  updateActiveFilterBadge();

  const bounds = CONTINENT_BOUNDS[continent];
  if (bounds && state.map) {
    state.map.flyToBounds(bounds, { duration: 1.2, padding: [30, 30] });
  }

  if (elements.countrySearch) elements.countrySearch.value = '';

  const filtered = filterStationsByContinent(state.allStations, continent);
  renderMarkers(filtered);
  renderChart(filtered);
  renderHeightChart(filtered);

  if (elements.mapBadge) {
    elements.mapBadge.textContent = `${filtered.length.toLocaleString()} stations in ${continent}`;
  }

  renderContinentStrip(state.apiStats);
}

function renderChart(stations) {
  const statusCounts = { 'Active/ongoing': 0, 'Archived/completed': 0 };
  stations.forEach(st => {
    if (st.status === 'Active/ongoing') statusCounts['Active/ongoing']++;
    else statusCounts['Archived/completed']++;
  });

  if (state.chart) state.chart.destroy();

  const isDark = document.body.classList.contains('dark');
  const textColor = isDark ? '#94a3c0' : '#44556b';

  state.chart = new Chart(document.getElementById('sourceChart'), {
    type: 'doughnut',
    data: {
      labels: ['Active stations', 'Archived stations'],
      datasets: [
        {
          data: [statusCounts['Active/ongoing'], statusCounts['Archived/completed']],
          backgroundColor: ['#111111', '#777777'],
          borderWidth: 0,
          hoverOffset: 10
        }
      ]
    },
    options: {
      responsive: true,
      cutout: '68%',
      animation: { animateRotate: true, duration: 800 },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColor,
            padding: 16,
            usePointStyle: true,
            pointStyleWidth: 10,
            font: { family: 'Inter', size: 12, weight: '500' }
          }
        },
        tooltip: {
          backgroundColor: isDark ? '#1a2332' : '#ffffff',
          titleColor: isDark ? '#e8f0ff' : '#0f1b2d',
          bodyColor: isDark ? '#94a3c0' : '#44556b',
          borderColor: isDark ? 'rgba(60,80,120,0.4)' : 'rgba(180,200,230,0.5)',
          borderWidth: 1,
          cornerRadius: 10,
          padding: 12,
          callbacks: {
            label: ctx =>
              ` ${ctx.parsed.toLocaleString()} stations (${
                stations.length > 0 ? ((ctx.parsed / stations.length) * 100).toFixed(1) : 0
              }%)`
          }
        }
      }
    }
  });
}

function renderHeightChart(stations) {
  const canvas = document.getElementById('heightChart');
  if (!canvas) return;

  const withHeight = stations.filter(
    s => s.ellipsoidalHeight != null && Number.isFinite(s.ellipsoidalHeight)
  );

  if (withHeight.length === 0) {
    canvas.parentElement.style.display = 'none';
    return;
  }

  canvas.parentElement.style.display = '';

  const bands = [
    { label: '<0m', min: -Infinity, max: 0 },
    { label: '0–200m', min: 0, max: 200 },
    { label: '200–500m', min: 200, max: 500 },
    { label: '500–1000m', min: 500, max: 1000 },
    { label: '1000–2000m', min: 1000, max: 2000 },
    { label: '>2000m', min: 2000, max: Infinity }
  ];

  const counts = bands.map(
    b => withHeight.filter(s => s.ellipsoidalHeight >= b.min && s.ellipsoidalHeight < b.max).length
  );

  if (state.heightChart) state.heightChart.destroy();

  const isDark = document.body.classList.contains('dark');
  const textColor = isDark ? '#94a3c0' : '#44556b';
  const barColor = isDark ? '#f5f5f5' : '#111111';
  const gridColor = isDark ? 'rgba(60,80,120,0.2)' : 'rgba(180,200,230,0.25)';

  state.heightChart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: bands.map(b => b.label),
      datasets: [
        {
          label: 'Stations',
          data: counts,
          backgroundColor: barColor,
          borderColor: barColor,
          hoverBackgroundColor: barColor,
          hoverBorderColor: barColor,
          borderWidth: 0,
          borderRadius: 6,
          borderSkipped: false
        }
      ]
    },
    options: {
      responsive: true,
      animation: { duration: 600 },
      layout: {
        padding: { top: 18 }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: isDark ? '#1a2332' : '#ffffff',
          titleColor: isDark ? '#e8f0ff' : '#0f1b2d',
          bodyColor: textColor,
          borderColor: isDark ? 'rgba(60,80,120,0.4)' : 'rgba(180,200,230,0.5)',
          borderWidth: 1,
          cornerRadius: 8,
          padding: 10,
          callbacks: {
            label: ctx => ` ${ctx.parsed.y.toLocaleString()} stations`
          }
        }
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { size: 10 } },
          grid: { color: gridColor }
        },
        y: {
          display: false,
          ticks: { display: false },
          grid: { display: false, drawBorder: false }
        }
      }
    }
  });
}

function renderStationDetailHtml(station, nearby) {
  const isActive = station.status === 'Active/ongoing';
  const statusLabel = isActive ? '● Active' : '◆ Archived';
  const sourceClass = station.source === 'UNR' ? 'unr' : 'admin';

  let durationHtml = '';
  if (station.beginDate) {
    const begin = new Date(station.beginDate);
    const end = station.endDate ? new Date(station.endDate) : new Date();
    const years = ((end - begin) / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1);
    const startYear = begin.getFullYear();
    const endYear = isActive ? 'Present' : end.getFullYear();

    durationHtml = `
      <div class="duration-bar-wrap">
        <div class="duration-label">
          <span>${startYear}</span>
          <span class="duration-years">${years} years</span>
          <span>${endYear}</span>
        </div>
        <div class="duration-bar">
          <div class="duration-fill" style="width:100%"></div>
        </div>
      </div>
    `;
  }

  const heightPct =
    station.ellipsoidalHeight != null
      ? Math.min(Math.max((station.ellipsoidalHeight / 5000) * 100, 2), 100).toFixed(1)
      : null;

  const heightBarHtml = heightPct
    ? `
      <div class="height-visual">
        <div class="height-bar-wrap">
          <div class="height-bar-fill" style="height:${heightPct}%"></div>
        </div>
        <span class="height-bar-label">${station.ellipsoidalHeight.toFixed(0)}m</span>
      </div>
    `
    : '';

  const nearbyHtml =
    nearby && nearby.length
      ? nearby
          .map(
            n => `
          <div class="nearby-chip" onclick="showStationDetails('${n.id}')" role="button" tabindex="0">
            <div class="nearby-chip-left">
              <span class="nearby-chip-id">${n.id}</span>
              <span class="nearby-chip-net">${String(n.network || '').substring(0, 18)}</span>
            </div>
            <span class="nearby-chip-distance">${n.distanceKm.toFixed(1)} km →</span>
          </div>
        `
          )
          .join('')
      : '<p style="color:var(--muted);font-size:0.85rem;padding:8px 0">No nearby stations found.</p>';

  const coordStr = `${station.latitude.toFixed(6)}, ${station.longitude.toFixed(6)}`;

  return `
    <div class="animate-in detail-full">
      <div class="detail-header">
        <div class="detail-id-wrap">
          <span class="detail-id">${station.id}</span>
          <div class="detail-badges">
            <span class="detail-source-badge ${sourceClass}">${station.source}</span>
            <span class="detail-status">${statusLabel}</span>
          </div>
        </div>
        ${heightBarHtml}
      </div>

      <p class="detail-description">${station.description || 'No description available.'}</p>

      ${durationHtml}

      <div class="data-grid">
        <div class="data-item">
          <span class="data-label">Coordinates</span>
          <span class="data-value coords-value">
            <span>${coordStr}</span>
            <button class="copy-btn" onclick="copyCoords('${coordStr}')" title="Copy coordinates">⧉</button>
          </span>
        </div>
        <div class="data-item">
          <span class="data-label">Elevation</span>
          <span class="data-value">${station.ellipsoidalHeight != null ? station.ellipsoidalHeight.toFixed(1) + ' m' : '—'}</span>
        </div>
        <div class="data-item">
          <span class="data-label">Continent</span>
          <span class="data-value">${station.continent || '—'}</span>
        </div>
        <div class="data-item">
          <span class="data-label">Network</span>
          <span class="data-value">${station.network || '—'}</span>
        </div>
        <div class="data-item">
          <span class="data-label">Solutions</span>
          <span class="data-value">${station.solutionCount != null ? station.solutionCount.toLocaleString() : '—'}</span>
        </div>
        <div class="data-item">
          <span class="data-label">Type</span>
          <span class="data-value">${station.stationType || '—'}</span>
        </div>
        <div class="data-item">
          <span class="data-label">Begin</span>
          <span class="data-value">${station.beginDate || '—'}</span>
        </div>
        <div class="data-item">
          <span class="data-label">End</span>
          <span class="data-value">${station.endDate && station.endDate !== '9999-99-99' ? station.endDate : 'Ongoing'}</span>
        </div>
      </div>

      ${
        station.stationPage
          ? `
        <a class="detail-link" href="${station.stationPage}" target="_blank" rel="noopener noreferrer">
          <span>View station page</span><span>→</span>
        </a>
      `
          : ''
      }

      <div class="nearby-section">
        <p class="nearby-title">Nearest 5 stations</p>
        <div class="nearby-list">${nearbyHtml}</div>
      </div>
    </div>
  `;
}

async function showStationDetails(id) {
  state.selectedStation = id;
  elements.stationDetails.innerHTML = `
    <div style="padding:24px;text-align:center">
      <div class="skeleton" style="width:60%;height:24px;margin:0 auto 12px"></div>
      <div class="skeleton" style="width:80%;height:14px;margin:0 auto 8px"></div>
      <div class="skeleton" style="width:40%;height:14px;margin:0 auto"></div>
    </div>
  `;

  try {
    const data = await fetchStationDetails(id);
    elements.stationDetails.innerHTML = renderStationDetailHtml(data.station, data.nearby);
    elements.stationDetails.scrollTop = 0;

    if (state.map && data.station) {
      state.map.flyTo([data.station.latitude, data.station.longitude], 12, { duration: 1.0 });
    }

    if (window.innerWidth <= 760 && elements.sidePanel) {
      elements.sidePanel.classList.add('open');
    }
  } catch (error) {
    elements.stationDetails.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <p>${error.message}</p>
      </div>
    `;
  }
}

window.showStationDetails = showStationDetails;

window.copyCoords = function copyCoords(coords) {
  navigator.clipboard.writeText(coords).then(() => {
    const btn = document.querySelector('.copy-btn');
    if (btn) {
      btn.textContent = '✓';
      setTimeout(() => {
        btn.textContent = '⧉';
      }, 1500);
    }
  });
};

function showCountryError(msg) {
  const errEl = document.getElementById('countrySearchError');
  if (errEl) {
    errEl.textContent = msg;
    errEl.style.display = 'block';
  }
}

function clearCountryError() {
  const errEl = document.getElementById('countrySearchError');
  if (errEl) errEl.style.display = 'none';
}

function applyCountryFilter(countryInput) {
  const key = String(countryInput || '').trim().toLowerCase();
  if (!key) return;

  const exactMatch = COUNTRY_BOUNDS[key];
  let matchedKey = key;

  if (!exactMatch) {
    const partial = Object.keys(COUNTRY_BOUNDS).find(k => k.includes(key) || key.includes(k));
    if (!partial) {
      showCountryError(`Country "${countryInput}" not found. Try: India, Japan, Germany…`);
      return;
    }
    matchedKey = partial;
  }

  state.activeFilter = { type: 'country', value: matchedKey };
  updateActiveFilterBadge();
  clearCountryError();

  const bounds = COUNTRY_BOUNDS[matchedKey];
  if (bounds && state.map) {
    state.map.flyToBounds(bounds, { duration: 1.5, padding: [40, 40] });
  }

  const filtered = filterStationsByCountry(state.allStations, matchedKey);
  renderMarkers(filtered);
  renderChart(filtered);
  renderHeightChart(filtered);
  renderContinentStrip(state.apiStats);

  if (elements.mapBadge) {
    elements.mapBadge.textContent = `${filtered.length.toLocaleString()} stations in ${titleCaseWords(matchedKey)}`;
  }
}

async function loadStations() {
  if (elements.mapBadge) elements.mapBadge.textContent = 'Loading…';

  try {
    const data = await fetchStations();
    state.allStations = data.stations || [];
    state.apiStats = data.stats;

    const filtered = getFilteredStations();

    renderStats(data, filtered.length);
    renderContinentStrip(data.stats);
    renderMarkers(filtered);
    renderChart(filtered);
    renderHeightChart(filtered);
    updateActiveFilterBadge();

    if (elements.mapBadge) {
      elements.mapBadge.textContent = `${filtered.length.toLocaleString()} stations shown`;
    }
  } catch (error) {
    elements.stationDetails.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">❌</div>
        <p>${error.message}</p>
      </div>
    `;
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();
  const formData = new FormData(elements.stationForm);
  const payload = Object.fromEntries(formData.entries());

  elements.formMessage.textContent = 'Saving station…';
  elements.formMessage.style.color = 'var(--muted)';

  try {
    const response = await fetch('/api/stations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to add station');

    elements.formMessage.textContent = '✓ Station added successfully!';
    elements.formMessage.style.color = 'var(--text)';
    elements.stationForm.reset();

    await loadStations();
    await showStationDetails(data.station.id);
  } catch (error) {
    elements.formMessage.textContent = `✗ ${error.message}`;
    elements.formMessage.style.color = 'var(--text)';
  }
}

function setupTheme() {
  const applyTheme = theme => {
    document.body.classList.toggle('dark', theme === 'dark');
    if (elements.themeToggle) {
      elements.themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    if (state.map && state.lightTiles && state.darkTiles) {
      if (theme === 'dark') {
        state.map.removeLayer(state.lightTiles);
        state.darkTiles.addTo(state.map);
      } else {
        state.map.removeLayer(state.darkTiles);
        state.lightTiles.addTo(state.map);
      }
    }

    if (state.allStations.length > 0) {
      const filtered = getFilteredStations();
      renderChart(filtered);
      renderHeightChart(filtered);
    }
  };

  let currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(currentTheme);

  safeAddListener(elements.themeToggle, 'click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
  });
}

function setupAdminFetchGate() {
  let adminPassword = '';
  const nativeFetch = window.fetch.bind(window);

  window.fetch = function patchedFetch(input, init) {
    const requestUrl = typeof input === 'string' ? input : input?.url || '';
    const requestInit = init ? { ...init } : {};
    const method = (requestInit.method || (typeof input !== 'string' && input?.method) || 'GET').toUpperCase();
    const isStationCreate = /\/api\/stations/i.test(requestUrl) && method === 'POST';

    if (isStationCreate) {
      if (!adminPassword) {
        adminPassword = (window.prompt('Admin password required to add a station') || '').trim();
      }

      if (!adminPassword) {
        return Promise.reject(new Error('Admin authorization cancelled'));
      }

      const headers = new Headers(requestInit.headers || (typeof input !== 'string' && input?.headers) || {});
      headers.set('x-admin-key', adminPassword);
      requestInit.headers = headers;
    }

    return nativeFetch(input, requestInit).then(response => {
      if (isStationCreate && response.status === 401) {
        adminPassword = '';
        if (elements.formMessage) {
          elements.formMessage.textContent = 'Only admin can add a station.';
        }
      }
      return response;
    });
  };
}

function setupEvents() {
  safeAddListener(elements.searchInput, 'input', debounce(loadStations, 350));
  safeAddListener(elements.sourceFilter, 'change', loadStations);
  safeAddListener(elements.reloadBtn, 'click', loadStations);
  safeAddListener(elements.stationForm, 'submit', handleFormSubmit);

  safeAddListener(elements.mobilePanelToggle, 'click', () => {
    elements.sidePanel?.classList.toggle('open');
  });

  safeAddListener(elements.countrySearchBtn, 'click', () => {
    if (elements.countrySearch) applyCountryFilter(elements.countrySearch.value);
  });

  safeAddListener(elements.countrySearch, 'keydown', e => {
    if (e.key === 'Enter' && elements.countrySearch) {
      applyCountryFilter(elements.countrySearch.value);
    }
  });

  safeAddListener(
    elements.countrySearch,
    'input',
    debounce(() => {
      const val = String(elements.countrySearch.value).trim().toLowerCase();
      const dataList = document.getElementById('countrySuggestions');
      if (!dataList) return;

      if (val.length < 2) {
        dataList.innerHTML = '';
        return;
      }

      const matches = Object.keys(COUNTRY_BOUNDS)
        .filter(k => k.includes(val))
        .slice(0, 6)
        .map(k => `<option value="${titleCaseWords(k)}"></option>`)
        .join('');

      dataList.innerHTML = matches;
    }, 200)
  );

  safeAddListener(elements.resetViewBtn, 'click', () => {
    state.activeFilter = { type: 'country', value: 'india' };
    if (elements.countrySearch) elements.countrySearch.value = '';
    clearCountryError();
    updateActiveFilterBadge();

    state.map?.flyToBounds(COUNTRY_BOUNDS.india, { duration: 1.2 });

    const filtered = getFilteredStations();
    renderMarkers(filtered);
    renderChart(filtered);
    renderHeightChart(filtered);
    renderContinentStrip(state.apiStats);

    if (elements.mapBadge) {
      elements.mapBadge.textContent = `${filtered.length.toLocaleString()} stations shown`;
    }
  });
}

(async function init() {
  setupAdminFetchGate();
  initMap();
  setupTheme();
  setupEvents();
  await loadStations();

  if (state.map) {
    state.map.flyToBounds(COUNTRY_BOUNDS.india, { duration: 1.5, padding: [40, 40] });
  }
})();