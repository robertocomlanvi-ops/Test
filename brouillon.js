// ========================
// 1. Charger bassin Oueme
// ========================
var basins = ee.FeatureCollection("WWF/HydroSHEDS/v1/Basins/hybas_5");

var oueme = basins.filter(ee.Filter.eq('HYBAS_ID', 1050023050));
Map.addLayer(oueme, {color:'red'}, 'Bassin Oueme');

// ========================
// 2. Dates (30 dernières années)
// ========================

var start = '1994-01-01';
var end = '2025-12-31';

// ========================
// 3. PLUIE (CHIRPS)
// ========================

var rain = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY')
.filterDate(start, end)
.filterBounds(oueme);

var rain_total = rain.sum();

Map.addLayer(rain_total, {}, 'Pluie totale');

// ========================
// 4. ERA5 (Runoff + Température)
// ========================

var era5 = ee.ImageCollection("ECMWF/ERA5_LAND/DAILY_AGGR")
.filterDate(start, end)
.filterBounds(oueme);

var runoff = era5.select('runoff').sum();

var temperature = era5.select('temperature_2m').mean();

Map.addLayer(runoff, {}, 'Runoff');
Map.addLayer(temperature, {}, 'Temperature');

// ========================
// 5. Calcul moyenne bassin
// ========================

var rain_mean = rain_total.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: oueme,
  scale: 5000
});

print('Pluie moyenne:', rain_mean);

// =======================
// Fonction extraction valeurs bassin
// =======================

var extractValues = function(image) {

  var stats = image.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: oueme,
    scale: 5000
  });

  return ee.Feature(null, stats)
    .set('date', image.date().format('YYYY-MM-dd'));
};


var rain_series = rain.map(extractValues);

print(rain_series);


var runoff_series = era5.select('runoff').map(extractValues);

print(runoff_series);


var temp_series = era5.select('temperature_2m').map(extractValues);

print(temp_series);





// =======================
// BASSIN OUEME
// =======================

var basins = ee.FeatureCollection("WWF/HydroSHEDS/v1/Basins/hybas_5");

var oueme = basins.filter(ee.Filter.eq('HYBAS_ID', 1050023050));

Map.centerObject(oueme);
Map.addLayer(oueme, {color:'red'}, 'Oueme');

// =======================
// DATES
// =======================

var start = '1994-01-01';
var end = '2024-12-31';

// =======================
// PLUIE (mensuelle)
// =======================

var rain = ee.ImageCollection('UCSB-CHG/CHIRPS/PENTAD')
.filterDate(start, end);

// =======================
// ERA5 LAND
// =======================

var era5 = ee.ImageCollection("ECMWF/ERA5_LAND/MONTHLY_AGGR")
.filterDate(start, end);

// =======================
// EXTRACTION DONNEES BRUTES
// =======================

var extract = function(img){

  var stat = img.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: oueme,
    scale: 10000
  });

  return ee.Feature(null, stat)
    .set('date', img.date().format('YYYY-MM'));
};

// pluie
var rain_series = rain.map(extract);

// runoff
var runoff_series = era5.select('surface_runoff_sum').map(extract);

// temperature
var temp_series = era5.select('temperature_2m').map(extract);

print(rain_series);
print(runoff_series);
print(temp_series);


Export.table.toDrive({
  collection: temp_series,
  description: 'Temperatur-Oueme',
  fileFormat: 'CSV'
});




<script>
      document.addEventListener('DOMContentLoaded', function () {
        const reveals = document.querySelectorAll('.reveal');
        const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.transitionDelay = el.dataset.delay || '0s';
        el.classList.add('show');
        obs.unobserve(el);
      }
    });
        }, { threshold: 0.12 });
        reveals.forEach(r => io.observe(r));
        });
      </script>