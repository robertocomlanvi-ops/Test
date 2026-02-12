// ===================================
// 1. CHARGER SOUS-BASSINS HYDROSHEDS
// ===================================

var basins = ee.FeatureCollection("WWF/HydroSHEDS/v1/Basins/hybas_7");

// Zone approximative Savè (juste pour filtrer)
var save_point = ee.Geometry.Point([2.48, 8.03]);

// sélectionner le vrai sous-bassin contenant Savè
var save_basin = basins.filterBounds(save_point);

Map.centerObject(save_basin, 9);
Map.addLayer(save_basin, {color:'red'}, 'Sous-bassin Savè');


// ===================================
// 2. DONNEES CLIMATIQUES ERA5 LAND
// ===================================

var dataset = ee.ImageCollection("ECMWF/ERA5_LAND/MONTHLY_AGGR")

.filterDate('2010-01-01', '2025-12-31')

.select([
  'total_precipitation_sum',
  'temperature_2m',
  'runoff_sum'
]);


// ===================================
// 3. EXTRACTION SERIES TEMPORELLES
// ===================================

var climate = dataset.map(function(img){

  var stats = img.reduceRegion({
    reducer: ee.Reducer.mean(),
    geometry: save_basin,
    scale: 10000,
    maxPixels: 1e13
  });

  return ee.Feature(null, {
    date: img.date().format('YYYY-MM'),
    precipitation_mm: ee.Number(stats.get('total_precipitation_sum')).multiply(1000),
    temperature_C: ee.Number(stats.get('temperature_2m')).subtract(273.15),
    runoff_mm: ee.Number(stats.get('runoff_sum')).multiply(1000),
  });
});

var table = ee.FeatureCollection(climate);


// ===================================
// 4. GRAPHIQUE CLIMAT
// ===================================

var chart = ui.Chart.feature.byFeature(
  table,
  'date',
  ['precipitation_mm','temperature_C','runoff_mm']
);

print(chart);


// ===================================
// 5. EXPORT CSV
// ===================================

Export.table.toDrive({
  collection: table,
  description: 'Climat_Save_15ans II',
  fileFormat: 'CSV'
});
