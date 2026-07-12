// ===============================
// STYLE USER INTERFACE
// ===============================
var styleTitle = {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: '4px 0px 6px 0px'
};

var styleSubtitle = {
    fontSize: '14px',
    fontWeight: 'bold',
    margin: '6px 0px 4px 0px'
};

var styleText = {
    fontSize: '12px',
    margin: '2px 0px 2px 2px',
    whiteSpace: 'normal'
};

var stylePeriode = {
    fontSize: '13px',
    margin: '2px 0px 2px 2px'
};

var stylePeriodeCol = {
    margin: '0px 10px 0px 2px',
    width: '130px'
};

var styleGridText = {
    fontSize: '12px',
    margin: '2px 0 0 0'
};

var styleSelect = {
    margin: '5px 5px 5px 0px'
};


// ===============================
// DETEKSI DEVICE (MOBILE / DESKTOP)
// ===============================
var isMobile = false;

try {
    isMobile = window.innerWidth < 768;
} catch (e) {
    isMobile = false;
}

var isPanelShown = !isMobile;


// ===============================
// VIS PARAMS
// ===============================
var visParams = {
    min: 0,
    max: 5,
    palette: ['#4C8CE4', '#91D06C', '#CBF3BB', '#FFD54F', '#9E9E9E', '#2E7D32']
};

var densityVis = {
    min: 0,
    max: 4,
    palette: ['#FFEBEE', '#FFCDD2', '#EF9A9A', '#E53935', '#B71C1C']
};

var classNames = ['Tubuh Air', 'Eceng Gondok', 'Herba dan Rumput', 'Tanaman Semusim Lahan Basah (Sawah)', 'Bangunan Permukiman/Campuran', 'Semak dan Belukar'];
var densityNames = ['Sangat Rendah', 'Rendah', 'Sedang', 'Tinggi', 'Sangat Tinggi'];


// ===============================
// DATA SPASIAL
// ===============================
// DATA RASTER
var rfList = [
    { image: rf_des24, name: 'Desember 2024' },
    { image: rf_maret25, name: 'Maret 2025' },
    { image: rf_jun25, name: 'Juni 2025' },
    { image: rf_sep25, name: 'September 2025' },
    { image: rf_des25, name: 'Desember 2025' },
    { image: rf_maret26, name: 'Maret 2026' }
];

// DATA VEKTOR
var ecengList = [
    { fc: eg_des24, name: 'Desember 2024' },
    { fc: eg_maret25, name: 'Maret 2025' },
    { fc: eg_jun25, name: 'Juni 2025' },
    { fc: eg_sep25, name: 'September 2025' },
    { fc: eg_des25, name: 'Desember 2025' },
    { fc: eg_maret26, name: 'Maret 2026' }
];

var gridList = [
    { fc: zona1, name: 'Zona 1' },
    { fc: zona2, name: 'Zona 2' },
    { fc: zona3, name: 'Zona 3' },
    { fc: zona4, name: 'Zona 4' }
];

var kja = kja_buffer;


// ===============================
// DATA STATISTIK
// ===============================
var persenEcengData = {
    'Desember 2024': 16.3,
    'Maret 2025': 17.7,
    'Juni 2025': 17.2,
    'September 2025': 20.0,
    'Desember 2025': 19.1,
    'Maret 2026': 16.9
};

var dominasiEceng = {
    'Desember 2024': 'bagian barat dan selatan',
    'Maret 2025': 'bagian tengah dan timur',
    'Juni 2025': 'bagian timur dan selatan',
    'September 2025': 'bagian selatan dan tenggara',
    'Desember 2025': 'bagian timur dan selatan',
    'Maret 2026': 'bagian timur dan timur laut'
};

var titikFoto = foto.map(function (f) {

    var lon = ee.Number(f.get('X'));
    var lat = ee.Number(f.get('Y'));

    return f.setGeometry(
        ee.Geometry.Point([lon, lat])
    );

});


// ===============================
// FUNCTION ANALISIS
// ===============================
// FUNCTION HELPER
function getImage(list, name) {
    for (var i = 0; i < list.length; i++) {
        if (list[i].name === name) return list[i].image;
    }
    return null;
}

function getFeature(list, name) {
    for (var i = 0; i < list.length; i++) {
        if (list[i].name === name) return list[i].fc;
    }
    return null;
}

function getFirstPeriod(list) {
    return list[0].name;
}

function getLastPeriod(list) {
    return list[list.length - 1].name;
}


// FUNCTION ANALISIS SPASIAL
// Luas Total Eceng Gondok per Periode
function getTotalArea(fc) {

    var total = ee.Number(
        fc.aggregate_sum('luas_ha')
    );

    return total;
}

// Clip Eceng Gondok per Zona/Grid Operasional BBWS
function clipEcengByGrid(ecengFC, gridFC) {
    var gridGeom = gridFC.geometry();
    var intersect = ecengFC.map(function (f) {
        var interGeom = f.geometry().intersection(gridGeom, 1);
        return ee.Feature(interGeom)
            .copyProperties(f);
    });

    intersect = intersect.filterBounds(gridGeom);
    return intersect;
}

// Menghitung Luasan Eceng Gondok per Zona/Grid Operasional BBWS
function hitungLuasGrid(ecengFC, gridFC) {
    var gridGeom = gridFC.geometry();
    var intersect = ecengFC.map(function (f) {
        var interGeom = f.geometry().intersection(gridGeom, 1);
        return ee.Feature(interGeom)
            .copyProperties(f);
    });

    var luas = intersect.map(function (f) {
        var areaHa = f.geometry()
            .area(1)
            .divide(10000);
        return f.set('luas_ha_intersect', areaHa);
    });

    return ee.Number(
        luas.aggregate_sum('luas_ha_intersect')
    );
}

// Membuat Kepadatan Eceng Gondok Berbasis Grid
function hitungDensityFishnet(ecengFC, fishnet) {

    ecengFC = ecengFC.filterBounds(fishnet);

    var ecengRaster = ee.Image()
        .paint(ecengFC, 1)
        .unmask(0)
        .reproject({
            crs: 'EPSG:32749',
            scale: 10
        });

    var gridDensity = fishnet.map(function (cell) {

        var stat = ecengRaster.reduceRegion({
            reducer: ee.Reducer.mean(),
            geometry: cell.geometry(),
            scale: 10,
            maxPixels: 1e13
        });

        var density = ee.Number(stat.get('constant')).multiply(100);

        return cell.set('density', density);
    });

    var densityClass = gridDensity.map(function (f) {
        var d = ee.Number(f.get('density'));

        var kelas = ee.Algorithms.If(d.lte(20), 0,
            ee.Algorithms.If(d.lte(40), 1,
                ee.Algorithms.If(d.lte(60), 2,
                    ee.Algorithms.If(d.lte(80), 3, 4))));

        return f.set('kelas', kelas);
    });

    var raster = densityClass.reduceToImage({
        properties: ['kelas'],
        reducer: ee.Reducer.first()
    }).setDefaultProjection(
        'EPSG:32749', null, 100
    );

    return raster;
}

function getDensityImage(name) {
    var eceng = getFeature(ecengList, name);
    return hitungDensityFishnet(eceng, fishnet);
}

// Menghitung Luasan dan Persentase Eceng Gondok - KJA
function hitungEcengKJA(ecengFC, bufferKJA) {
    var bufferGeom = bufferKJA.geometry();

    var intersect = ecengFC.map(function (f) {
        var interGeom = f.geometry().intersection(bufferGeom, 1);
        return ee.Feature(interGeom)
            .copyProperties(f);
    });

    intersect = intersect.filterBounds(bufferGeom);

    intersect = intersect.map(function (f) {
        var luasHa = f.geometry()
            .area(1)
            .divide(10000);
        return f.set('luas_ha_intersect', luasHa);
    });

    var totalLuas = ee.Number(
        intersect.aggregate_sum('luas_ha_intersect')
    );

    return {
        fc: intersect,
        luas: totalLuas
    };
}

var result_des24 = hitungEcengKJA(eg_des24, kja);
var result_maret25 = hitungEcengKJA(eg_maret25, kja);
var result_jun25 = hitungEcengKJA(eg_jun25, kja);
var result_sep25 = hitungEcengKJA(eg_sep25, kja);
var result_des25 = hitungEcengKJA(eg_des25, kja);
var result_maret26 = hitungEcengKJA(eg_maret26, kja);

// ===============================
// STATISTIK DINAMIS
// ===============================
// Hasil Luas Total Eceng Gondok
var luasData = {
    'Desember 2024': getTotalArea(eg_des24),
    'Maret 2025': getTotalArea(eg_maret25),
    'Juni 2025': getTotalArea(eg_jun25),
    'September 2025': getTotalArea(eg_sep25),
    'Desember 2025': getTotalArea(eg_des25),
    'Maret 2026': getTotalArea(eg_maret26)
};

// Hasil Clip Eceng Gondok per Grid
var gridDataList = {
    'Zona 1': [
        { fc: clipEcengByGrid(eg_des24, zona1), name: 'Desember 2024' },
        { fc: clipEcengByGrid(eg_maret25, zona1), name: 'Maret 2025' },
        { fc: clipEcengByGrid(eg_jun25, zona1), name: 'Juni 2025' },
        { fc: clipEcengByGrid(eg_sep25, zona1), name: 'September 2025' },
        { fc: clipEcengByGrid(eg_des25, zona1), name: 'Desember 2025' },
        { fc: clipEcengByGrid(eg_maret26, zona1), name: 'Maret 2026' }
    ],
    'Zona 2': [
        { fc: clipEcengByGrid(eg_des24, zona2), name: 'Desember 2024' },
        { fc: clipEcengByGrid(eg_maret25, zona2), name: 'Maret 2025' },
        { fc: clipEcengByGrid(eg_jun25, zona2), name: 'Juni 2025' },
        { fc: clipEcengByGrid(eg_sep25, zona2), name: 'September 2025' },
        { fc: clipEcengByGrid(eg_des25, zona2), name: 'Desember 2025' },
        { fc: clipEcengByGrid(eg_maret26, zona2), name: 'Maret 2026' }
    ],
    'Zona 3': [
        { fc: clipEcengByGrid(eg_des24, zona3), name: 'Desember 2024' },
        { fc: clipEcengByGrid(eg_maret25, zona3), name: 'Maret 2025' },
        { fc: clipEcengByGrid(eg_jun25, zona3), name: 'Juni 2025' },
        { fc: clipEcengByGrid(eg_sep25, zona3), name: 'September 2025' },
        { fc: clipEcengByGrid(eg_des25, zona3), name: 'Desember 2025' },
        { fc: clipEcengByGrid(eg_maret26, zona3), name: 'Maret 2026' }
    ],
    'Zona 4': [
        { fc: clipEcengByGrid(eg_des24, zona4), name: 'Desember 2024' },
        { fc: clipEcengByGrid(eg_maret25, zona4), name: 'Maret 2025' },
        { fc: clipEcengByGrid(eg_jun25, zona4), name: 'Juni 2025' },
        { fc: clipEcengByGrid(eg_sep25, zona4), name: 'September 2025' },
        { fc: clipEcengByGrid(eg_des25, zona4), name: 'Desember 2025' },
        { fc: clipEcengByGrid(eg_maret26, zona4), name: 'Maret 2026' }
    ]
};

// Hasil Luasan Eceng Gondok per Zona/Grid Operasional BBWS
var gridChartData = {
    'Zona 1': [
        hitungLuasGrid(eg_des24, zona1),
        hitungLuasGrid(eg_maret25, zona1),
        hitungLuasGrid(eg_jun25, zona1),
        hitungLuasGrid(eg_sep25, zona1),
        hitungLuasGrid(eg_des25, zona1),
        hitungLuasGrid(eg_maret26, zona1)
    ],
    'Zona 2': [
        hitungLuasGrid(eg_des24, zona2),
        hitungLuasGrid(eg_maret25, zona2),
        hitungLuasGrid(eg_jun25, zona2),
        hitungLuasGrid(eg_sep25, zona2),
        hitungLuasGrid(eg_des25, zona2),
        hitungLuasGrid(eg_maret26, zona2)
    ],
    'Zona 3': [
        hitungLuasGrid(eg_des24, zona3),
        hitungLuasGrid(eg_maret25, zona3),
        hitungLuasGrid(eg_jun25, zona3),
        hitungLuasGrid(eg_sep25, zona3),
        hitungLuasGrid(eg_des25, zona3),
        hitungLuasGrid(eg_maret26, zona3)
    ],
    'Zona 4': [
        hitungLuasGrid(eg_des24, zona4),
        hitungLuasGrid(eg_maret25, zona4),
        hitungLuasGrid(eg_jun25, zona4),
        hitungLuasGrid(eg_sep25, zona4),
        hitungLuasGrid(eg_des25, zona4),
        hitungLuasGrid(eg_maret26, zona4)
    ]
};

// Hasil Clip Eceng Gondok - KJA
var ecengKJAList = [
    { fc: result_des24.fc, name: 'Desember 2024' },
    { fc: result_maret25.fc, name: 'Maret 2025' },
    { fc: result_jun25.fc, name: 'Juni 2025' },
    { fc: result_sep25.fc, name: 'September 2025' },
    { fc: result_des25.fc, name: 'Desember 2025' },
    { fc: result_maret26.fc, name: 'Maret 2026' }
];

// Hasil Persentase Eceng Gondok - KJA
var persenKJAData = {
    'Desember 2024':
        result_des24.luas.divide(luasData['Desember 2024']).multiply(100),
    'Maret 2025':
        result_maret25.luas.divide(luasData['Maret 2025']).multiply(100),
    'Juni 2025':
        result_jun25.luas.divide(luasData['Juni 2025']).multiply(100),
    'September 2025':
        result_sep25.luas.divide(luasData['September 2025']).multiply(100),
    'Desember 2025':
        result_des25.luas.divide(luasData['Desember 2025']).multiply(100),
    'Maret 2026':
        result_maret26.luas.divide(luasData['Maret 2026']).multiply(100)
};


// ===============================
// MAP INITIALIZATION
// ===============================
ui.root.clear();

var leftMap = ui.Map();
var rightMap = ui.Map();

ui.Map.Linker([leftMap, rightMap]);
var zoomLevel = isMobile ? 13 : 14;
leftMap.centerObject(rf_des24, zoomLevel);
rightMap.centerObject(rf_des24, zoomLevel);

var splitPanel = ui.SplitPanel({
    firstPanel: leftMap,
    secondPanel: rightMap,
    wipe: true
});

var toggleButton = ui.Button({
    label: isPanelShown ? '<' : '>',
    style: {
        position: 'top-left',
        margin: '5px',
        padding: '2px 2px',
        fontSize: '16px',
        backgroundColor: 'white'
    },
    onClick: function () {
        isPanelShown = !isPanelShown;

        panel.style().set('shown', isPanelShown);

        toggleButton.setLabel(isPanelShown ? '<' : '>');
    }
});

leftMap.add(toggleButton);


// ===============================
// MAIN PANEL
// ===============================
var panel = ui.Panel({
    style: {
        width: '330px',
        padding: '12px',
        stretch: 'vertical',
        height: '100%',
        shown: isPanelShown
    }
});

panel.add(ui.Label({
    value: 'Sistem Monitoring Eceng Gondok di Danau Rawa Pening',
    style: styleTitle
}));

panel.add(ui.Label({
    value: 'Analisis perubahan tutupan eceng gondok menggunakan citra Sentinel-2 periode Desember 2024 hingga periode Maret 2026 dengan interval 3 bulan menggunakan metode klasifikasi Random Forest. Analisis ini bertujuan untuk mengetahui dinamika perubahan luasan dan persebaran eceng gondok di Rawa Pening sebagai dasar pengelolaan dan pengendalian eceng gondok.',
    style: styleText
}));


// ===============================
// DROPDOWN & CONTROL
// ===============================
// Function Dropdown
function makeDropdown(list, val, func) {
    return ui.Select({
        items: list.map(function (i) { return i.name }),
        value: val,
        onChange: func,
        style: styleSelect
    });
}

// Komponen Dropdown
// Klasifikasi RF
var selectClassLeft = makeDropdown(
    rfList,
    getFirstPeriod(rfList),
    function () {
        updateMaps();
        if (checkClass.getValue()) updateAnalisisClass();
    }
);

var selectClassRight = makeDropdown(
    rfList,
    getLastPeriod(rfList),
    function () {
        updateMaps();
        if (checkClass.getValue()) updateAnalisisClass();
    }
);

// Sebaran Eceng Gondok
var selectEcengLeft = makeDropdown(
    ecengList,
    getFirstPeriod(ecengList),
    function () {
        updateMaps();
        updateDeskripsiEceng();
    }
);

var selectEcengRight = makeDropdown(
    ecengList,
    getLastPeriod(ecengList),
    function () {
        updateMaps();
        updateDeskripsiEceng();
    }
);

// Eceng Gondok per Zona/Grid Operasional BBWS
var gridNames = [
    { name: 'Zona 1', label: 'Zona 1 (Timur)' },
    { name: 'Zona 2', label: 'Zona 2 (Selatan)' },
    { name: 'Zona 3', label: 'Zona 3 (Barat)' },
    { name: 'Zona 4', label: 'Zona 4 (Utara)' }
];

var selectedGrids = {
    'Zona 1': true,
    'Zona 2': false,
    'Zona 3': false,
    'Zona 4': false
};

function createGridCheckboxes() {
    var panel = ui.Panel({
        style: {
            margin: '0 0 0 8px'
        }
    });

    gridNames.forEach(function (g) {

        var cb = ui.Checkbox({
            label: g.label,
            value: selectedGrids[g.name],
            onChange: function (v) {
                selectedGrids[g.name] = v;

                updateMaps();
                updateGridChart();
                updateGridDescription();
                updateGridAnalysis();
            },
            style: {
                fontSize: '12px',
                margin: '6px 0 6px 0'
            }
        });

        panel.add(cb);
    });

    return panel;
}

var gridCheckboxPanel = createGridCheckboxes();

var selectGridLeft = makeDropdown(
    ecengList,
    getFirstPeriod(ecengList),
    function () {
        updateMaps();
        updateGridChart();
        updateGridDescription();
        updateGridAnalysis();
    }
);

var selectGridRight = makeDropdown(
    ecengList,
    getLastPeriod(ecengList),
    function () {
        updateMaps();
        updateGridChart();
        updateGridDescription();
        updateGridAnalysis();
    }
);

// Kepadatan Eceng Gondok
var selectDensityLeft = makeDropdown(
    ecengList,
    getFirstPeriod(ecengList),
    function () {
        updateMaps();
        updateDensityDescription();
    }
);

var selectDensityRight = makeDropdown(
    ecengList,
    getLastPeriod(ecengList),
    function () {
        updateMaps();
        updateDensityDescription();
    }
);

// Eceng Gondok - KJA
var selectKJALeft = makeDropdown(
    ecengKJAList,
    getFirstPeriod(ecengKJAList),
    function () {
        updateMaps();
        updateChart();
        updateAnalisisKJA();
    }
);

var selectKJARight = makeDropdown(
    ecengKJAList,
    getLastPeriod(ecengKJAList),
    function () {
        updateMaps();
        updateChart();
        updateAnalisisKJA();
    }
);


// Panel Komponen
var analisisClassPanel = ui.Panel();
var gridDescPanel = ui.Panel();
var gridChartPanel = ui.Panel();
var gridInfoPanel = ui.Panel();
var gridAnalysisPanel = ui.Panel();
var densityDescPanel = ui.Panel();
var analisisKJAecengPanel = ui.Panel();
var analisisEcengPanel = ui.Panel();
var deskripsiPanel = ui.Panel();
var grafikPanel = ui.Panel({ style: { shown: false } });
var chartPanel = ui.Panel();
var surveyPanel = ui.Panel({ style: { shown: false } });
analisisEcengPanel.add(deskripsiPanel);
analisisEcengPanel.add(grafikPanel);

// Klasifikasi RF
var classPanel = ui.Panel([
    ui.Panel([
        ui.Panel([
            ui.Label({ value: 'Periode 1', style: stylePeriode }),
            selectClassLeft
        ], null, stylePeriodeCol),
        ui.Panel([
            ui.Label({ value: 'Periode 2', style: stylePeriode }),
            selectClassRight
        ], null, stylePeriodeCol)
    ], ui.Panel.Layout.flow('horizontal')),

    analisisClassPanel

], ui.Panel.Layout.flow('vertical'));

// Sebaran Eceng Gondok
var ecengPanel = ui.Panel([
    ui.Panel([
        ui.Label({ value: 'Periode 1', style: stylePeriode }),
        selectEcengLeft
    ], null, stylePeriodeCol),
    ui.Panel([
        ui.Label({ value: 'Periode 2', style: stylePeriode }),
        selectEcengRight
    ], null, stylePeriodeCol)
], ui.Panel.Layout.flow('horizontal'), { shown: false });

// Kepadatan Eceng Gondok
var densityPanel = ui.Panel([
    ui.Panel([
        ui.Panel([
            ui.Label({ value: 'Periode 1', style: stylePeriode }),
            selectDensityLeft
        ], null, stylePeriodeCol),
        ui.Panel([
            ui.Label({ value: 'Periode 2', style: stylePeriode }),
            selectDensityRight
        ], null, stylePeriodeCol)
    ], ui.Panel.Layout.flow('horizontal')),

    densityDescPanel

], ui.Panel.Layout.flow('vertical'));

// Eceng Gondok per Zona/Grid Operasional BBWS
var gridPanel = ui.Panel({
    widgets: [
        ui.Panel([
            ui.Panel([
                ui.Label({
                    value: 'Periode 1',
                    style: stylePeriode
                }),
                ui.Panel(
                    [selectGridLeft],
                    null,
                    { margin: '0px 0px 0px 0px' }
                )
            ], null, stylePeriodeCol),

            ui.Panel([
                ui.Label({
                    value: 'Periode 2',
                    style: stylePeriode
                }),
                ui.Panel(
                    [selectGridRight],
                    null,
                    { margin: '0px 0px 0px 0px' }
                )
            ], null, stylePeriodeCol)

        ], ui.Panel.Layout.flow('horizontal')),

        ui.Label({
            value: 'Pilih Zona Operasional BBWS',
            style: {
                fontSize: '13px',
                margin: '6px 0px 4px 2px',
                fontWeight: 'bold'
            }
        }),

        gridCheckboxPanel,
        gridChartPanel,
        gridDescPanel,
        gridInfoPanel,
        gridAnalysisPanel
    ],

    style: {
        shown: false
    }
});

// Eceng Gondok - KJA
var kjaPanel = ui.Panel([
    ui.Panel([
        ui.Panel([
            ui.Label({ value: 'Periode 1', style: stylePeriode }),
            selectKJALeft
        ], null, stylePeriodeCol),

        ui.Panel([
            ui.Label({ value: 'Periode 2', style: stylePeriode }),
            selectKJARight
        ], null, stylePeriodeCol)
    ],
        ui.Panel.Layout.flow('horizontal')),

    analisisKJAecengPanel,
    chartPanel

], ui.Panel.Layout.flow('vertical'));

// ===============================
// CHART
// ===============================

// Grafik Luasan Total Eceng Gondok
var luasList = ee.List([
    luasData['Desember 2024'],
    luasData['Maret 2025'],
    luasData['Juni 2025'],
    luasData['September 2025'],
    luasData['Desember 2025'],
    luasData['Maret 2026']
]);

luasList.evaluate(function (vals) {

    grafikPanel.clear();

    var chartEceng = ui.Chart.array.values({
        array: ee.Array([vals]).transpose(),
        axis: 0,
        xLabels: [
            'Des 24',
            'Mar 25',
            'Jun 25',
            'Sep 25',
            'Des 25',
            'Mar 26'
        ]
    })
        .setChartType('LineChart')
        .setOptions({
            title: 'Perubahan Luasan Eceng Gondok',
            hAxis: {
                title: 'Periode'
            },
            vAxis: {
                title: 'Luas (ha)'
            },
            lineWidth: 3,
            pointSize: 5,
            colors: ['#2E7D32']
        });

    grafikPanel.add(chartEceng);

    grafikPanel.add(ui.Label({
        value: 'Hasil Analisis:',
        style: {
            fontSize: '12px',
            fontWeight: 'bold',
            margin: '-2px 0px 0px 0px'
        }
    }));

    grafikPanel.add(ui.Label({
        value:
            'Luasan eceng gondok mengalami fluktuasi yang dipengaruhi oleh curah hujan dan aktivitas pembersihan eceng gondok di perairan danau. Secara temporal, luasan eceng gondok cenderung meningkat pada musim penghujan akibat tingginya masukan nutrien dari aliran sungai ke Rawa Pening yang mendukung pertumbuhan eceng gondok. Sebaliknya, pada musim kemarau luasan eceng gondok cenderung menurun karena berkurangnya genangan air dan menurunnya ketersediaan nutrien di perairan.',
        style: {
            fontSize: '12px',
            margin: '0px',
            color: 'black'
        }
    }));
});

// Grafik Eceng Gondok per Zona/Grid Operasional BBWS
function updateGridChart() {

    gridChartPanel.clear();

    if (!checkGrid || !checkGrid.getValue()) return;

    var orderedGrids = [
        'Zona 1',
        'Zona 2',
        'Zona 3',
        'Zona 4'
    ];

    var selected = orderedGrids.filter(function (gridName) {
        return selectedGrids[gridName];
    });

    if (selected.length === 0) return;

    function addChart(index) {

        if (index >= selected.length) return;

        var gridName = selected[index];
        var data = gridChartData[gridName];

        ee.List(data).evaluate(function (vals) {

            var chart = ui.Chart.array.values({
                array: ee.Array([vals]).transpose(),
                axis: 0,
                xLabels: [
                    'Des 24',
                    'Mar 25',
                    'Jun 25',
                    'Sep 25',
                    'Des 25',
                    'Mar 26'
                ]
            })
                .setChartType('LineChart')
                .setOptions({
                    title: 'Perubahan Luasan Eceng Gondok - ' + gridName,
                    hAxis: {
                        title: 'Periode'
                    },
                    vAxis: {
                        title: 'Luas (ha)'
                    },
                    lineWidth: 3,
                    pointSize: 5,
                    colors: ['#2E7D32'],
                    legend: {
                        position: 'none'
                    }
                });
            gridChartPanel.add(chart);
            addChart(index + 1);
        });
    }
    addChart(0);
}

// Grafik Eceng Gondok - KJA
function updateChart() {
    chartPanel.clear();
    if (!checkKJA.getValue()) return;

    var chart = ui.Chart.array.values({
        array: ee.Array([
            [81.23158],
            [65.74737],
            [87.35709],
            [99.37459],
            [97.93495],
            [28.66308]
        ]),
        axis: 0,
        xLabels: ['Des 24', 'Mar 25', 'Jun 25', 'Sep 25', 'Des 25', 'Mar 26']
    })
        .setChartType('LineChart')
        .setOptions({
            title: 'Luas Eceng Gondok di Sekitar KJA',
            hAxis: { title: 'Periode' },
            vAxis: { title: 'Luas (ha)' },
            lineWidth: 3,
            pointSize: 5,
            series: {
                0: { lineWidth: 3 }
            }
        });

    chartPanel.add(chart);

    chartPanel.add(ui.Label({
        value: 'Hasil Analisis:',
        style: {
            fontSize: '12px',
            fontWeight: 'bold',
            margin: '-2px 0px 0px 0px'
        }
    }));

    chartPanel.add(ui.Label({
        value: 'Area sekitar KJA dan branjang memberikan kontribusi yang cukup besar terhadap total luasan eceng gondok di Rawa Pening pada sebagian besar periode pengamatan. Hal tersebut menunjukkan adanya keterkaitan antara aktivitas budidaya perikanan dengan konsentrasi eceng gondok di sekitarnya.',
        style: {
            fontSize: '12px',
            margin: '0px',
            color: 'black'
        }
    }));
}


// ===============================
// DESKRIPSI / ANALISIS TEKS
// ===============================

// Deskripsi Persentase dan Grafik Eceng Gondok - Badan Air
function updateAnalisisClass() {

    analisisClassPanel.clear();

    if (!checkClass.getValue()) return;

    var p1 = selectClassLeft.getValue();
    var p2 = selectClassRight.getValue();

    var persen1 = persenEcengData[p1];
    var persen2 = persenEcengData[p2];

    // ===============================
    // DESKRIPSI PERSENTASE
    // ===============================
    var teks =
        'Periode ' + p1 +
        ' memiliki persentase luasan eceng gondok sebesar ' +
        persen1.toFixed(1) +
        '% terhadap luas tubuh air. Sementara itu, pada periode ' +
        p2 +
        ', persentase luas eceng gondok sebesar ' +
        persen2.toFixed(1) +
        '% terhadap luas tubuh air.';

    analisisClassPanel.add(ui.Label({
        value: teks,
        style: styleText
    }));


    // ===============================
    // DATA GRAFIK
    // ===============================
    var tubuhAirVals = [
        1367.049,
        1485.718,
        1465.255,
        1469.975,
        1543.504,
        1677.630
    ];

    var ecengVals = [
        222.345,
        262.226,
        251.796,
        294.453,
        295.266,
        283.011
    ];


    // ===============================
    // GRAFIK TUBUH AIR
    // ===============================
    var chartTubuhAir = ui.Chart.array.values({
        array: ee.Array([tubuhAirVals]).transpose(),
        axis: 0,
        xLabels: [
            'Des 24',
            'Mar 25',
            'Jun 25',
            'Sep 25',
            'Des 25',
            'Mar 26'
        ]
    })

        .setChartType('LineChart')

        .setOptions({

            title: 'Perubahan Luasan Tubuh Air',

            hAxis: {
                title: 'Periode'
            },

            vAxis: {
                title: 'Luas (ha)'
            },

            lineWidth: 3,
            pointSize: 5,

            colors: ['#1E88E5'],

            legend: {
                position: 'none'
            }

        });

    analisisClassPanel.add(chartTubuhAir);


    // ===============================
    // GRAFIK ECENG GONDOK
    // ===============================
    var chartEceng = ui.Chart.array.values({
        array: ee.Array([ecengVals]).transpose(),
        axis: 0,
        xLabels: [
            'Des 24',
            'Mar 25',
            'Jun 25',
            'Sep 25',
            'Des 25',
            'Mar 26'
        ]
    })

        .setChartType('LineChart')

        .setOptions({

            title: 'Perubahan Luasan Eceng Gondok',

            hAxis: {
                title: 'Periode'
            },

            vAxis: {
                title: 'Luas (ha)'
            },

            lineWidth: 3,
            pointSize: 5,

            colors: ['#2E7D32'],

            legend: {
                position: 'none'
            }

        });

    analisisClassPanel.add(chartEceng);


    // ===============================
    // HASIL ANALISIS
    // ===============================
    analisisClassPanel.add(ui.Label({
        value: 'Hasil Analisis:',

        style: {
            fontSize: '12px',
            fontWeight: 'bold',
            margin: '6px 0px 0px 0px'
        }
    }));

    analisisClassPanel.add(ui.Label({
        value:
            'Luasan tubuh air dan eceng gondok menunjukkan pola perubahan yang dinamis pada setiap periode pengamatan. Persentase eceng gondok terhadap tubuh air cenderung meningkat pada beberapa periode yang menunjukkan bahwa pertumbuhan eceng gondok masih mendominasi sebagian area perairan Rawa Pening.',

        style: {
            fontSize: '12px',
            margin: '0px',
            color: 'black'
        }
    }));
}

// Deskripsi Luasan Total Eceng Gondok
function updateDeskripsiEceng() {

    deskripsiPanel.clear();

    if (!checkEceng.getValue()) return;

    var p1 = selectEcengLeft.getValue();
    var p2 = selectEcengRight.getValue();

    ee.Number(luasData[p1]).evaluate(function (luas1) {

        ee.Number(luasData[p2]).evaluate(function (luas2) {

            var selisih = luas2 - luas1;
            var persen = (selisih / luas1) * 100;
            var kondisi = selisih > 0 ? 'peningkatan' : 'penurunan';

            var teks =
                'Pada periode ' + p1 + ', luas tutupan eceng gondok sebesar ' +
                luas1.toFixed(2) + ' hektar. Pada periode ' + p2 + ', luas menjadi ' +
                luas2.toFixed(2) + ' hektar, sehingga terjadi ' + kondisi + ' sebesar ' +
                Math.abs(selisih).toFixed(2) + ' hektar (' + Math.abs(persen).toFixed(2) + '%).';

            deskripsiPanel.add(ui.Label({
                value: teks,
                style: styleText
            }));
        });
    });
}

// Deskripsi Luasan Eceng Gondok per Zona/Grid Operasional BBWS
function updateGridDescription() {

    gridDescPanel.clear();

    if (!checkGrid || !checkGrid.getValue()) return;

    var p1 = selectGridLeft.getValue();
    var p2 = selectGridRight.getValue();

    if (!p1 || !p2) return;

    var periodeList = [
        'Desember 2024',
        'Maret 2025',
        'Juni 2025',
        'September 2025',
        'Desember 2025',
        'Maret 2026'
    ];

    var idx1 = periodeList.indexOf(p1);
    var idx2 = periodeList.indexOf(p2);

    if (idx1 === -1 || idx2 === -1) return;

    var orderedGrids = [
        'Zona 1',
        'Zona 2',
        'Zona 3',
        'Zona 4'
    ];

    var selected = orderedGrids.filter(function (gridName) {
        return selectedGrids[gridName];
    });

    if (selected.length === 0) return;

    function addDescription(index) {
        if (index >= selected.length) return;
        var gridName = selected[index];
        var data = gridChartData[gridName];
        if (!data) {
            addDescription(index + 1);
            return;
        }
        ee.Number(data[idx1]).evaluate(function (val1) {
            ee.Number(data[idx2]).evaluate(function (val2) {
                var selisih = val2 - val1;
                var kondisi = selisih > 0 ? 'kenaikan' : 'penurunan';
                var teks =
                    gridName + ': terjadi ' +
                    kondisi +
                    ' luasan eceng gondok sebesar ' +
                    Math.abs(selisih).toFixed(2) +
                    ' hektar dari periode ' +
                    p1 + ' ke ' + p2 + '.';
                gridDescPanel.add(ui.Label({
                    value: teks,
                    style: styleText
                }));
                addDescription(index + 1);
            });
        });
    }
    addDescription(0);
}

// Analisis Perubahan Luasan per Zona/Grid Operasional BBWS
function updateGridAnalysis() {

    gridAnalysisPanel.clear();

    if (!checkGrid || !checkGrid.getValue()) return;

    var teks =
        'Perubahan luasan eceng gondok pada setiap zona memiliki pola yang berbeda. Zona 1 dan Zona 4 cenderung mengalami peningkatan luasan eceng gondok pada akhir periode pengamatan, sedangkan Zona 2 dan Zona 3 menunjukkan peningkatan luasan pada pertengahan periode yang kemudian menurun pada akhir pengamatan. Perbedaan pola tersebut menunjukkan bahwa dinamika pertumbuhan eceng gondok dipengaruhi oleh kondisi lingkungan dan karakteristik perairan pada masing-masing wilayah zona di Rawa Pening.';

    gridAnalysisPanel.add(ui.Label({
        value: 'Hasil Analisis:',
        style: {
            fontSize: '12px',
            fontWeight: 'bold',
            margin: '4px 0px 0px 0px'
        }
    }));

    gridAnalysisPanel.add(ui.Label({
        value: teks,
        style: {
            fontSize: '12px',
            margin: '0px',
            color: 'black'
        }
    }));
}

// Deskripsi Kepadatan Eceng Gondok
function updateDensityDescription() {

    densityDescPanel.clear();

    if (!checkDensity.getValue()) return;

    var p1 = selectDensityLeft.getValue();
    var p2 = selectDensityRight.getValue();

    var lokasi1 = dominasiEceng[p1];
    var lokasi2 = dominasiEceng[p2];

    var teks =
        'Pada periode ' + p1 + ', dominasi eceng gondok berada di ' + lokasi1 +
        '. Sedangkan pada periode ' + p2 + ', dominasi bergeser ke ' + lokasi2 + '.';

    densityDescPanel.add(ui.Label({
        value: teks,
        style: styleText
    }));

    densityDescPanel.add(ui.Label({
        value: 'Hasil Analisis:',
        style: {
            fontSize: '12px',
            fontWeight: 'bold',
            margin: '2px 0px 0px 0px'
        }
    }));

    densityDescPanel.add(ui.Label({
        value: 'Pola kepadatan eceng gondok di Rawa Pening cenderung terkonsentrasi pada area tepian danau, terutama di wilayah selatan, tenggara, dan timur. Wilayah-wilayah tersebut dapat dijadikan sebagai area prioritas utama dalam upaya pengendalian eceng gondok karena secara konsisten menunjukkan tingkat kepadatan yang lebih tinggi dibandingkan wilayah lainnya.',
        style: {
            fontSize: '12px',
            margin: '0px',
            color: 'black'
        }
    }));
}

// Deskripsi Eceng Gondok - KJA
function updateAnalisisKJA() {

    analisisKJAecengPanel.clear();

    if (!checkKJA.getValue()) return;

    var p1 = selectKJALeft.getValue();
    var p2 = selectKJARight.getValue();

    var currentP1 = p1;
    var currentP2 = p2;

    ee.Number(persenKJAData[p1]).evaluate(function (persen1) {

        ee.Number(persenKJAData[p2]).evaluate(function (persen2) {
            if (
                currentP1 !== selectKJALeft.getValue() ||
                currentP2 !== selectKJARight.getValue()
            ) return;

            analisisKJAecengPanel.clear();

            var selisih = persen2 - persen1;
            var kondisi = selisih > 0 ? 'peningkatan' : 'penurunan';

            var teks =
                'Pada periode ' + p1 + ', eceng gondok di sekitar KJA dan branjang mencapai ' +
                persen1.toFixed(2) + '% dari total luasan eceng gondok. ' +
                'Pada periode ' + p2 + ', nilainya menjadi ' + persen2.toFixed(2) +
                '%, sehingga terjadi ' + kondisi + ' sebesar ' + Math.abs(selisih).toFixed(2) + '%.';

            analisisKJAecengPanel.add(ui.Label({
                value: teks,
                style: styleText
            }));
        });
    });
}


// Deskripsi Survei Lapangan
function updateSurveyDescription() {

    surveyPanel.clear();

    surveyPanel.add(ui.Label({
        value: 'Menampilkan hasil survei lapangan Maret 2026 berupa sebaran eceng gondok dan titik dokumentasi lapangan. Klik titik survei pada peta untuk melihat foto lapangan.',
        style: styleText
    }));

}

function tampilkanFoto(coords) {

    updateSurveyDescription();

    var titikKlik = ee.Geometry.Point([
        coords.lon,
        coords.lat
    ]);

    var feature = titikFoto
        .map(function (ft) {
            return ft.set(
                'jarak',
                ft.geometry().distance(titikKlik)
            );
        })
        .sort('jarak')
        .first();

    feature.evaluate(function (f) {

        if (!f) {
            return;
        }

        if (f.properties.foto) {
            surveyPanel.add(
                ui.Label({
                    value: '📷 Buka Foto Lapangan',
                    targetUrl: f.properties.foto,
                    style: {
                        color: 'blue',
                        textDecoration: 'underline',
                        fontSize: '12px',
                        margin: '0px 0px 0px 0px',
                        padding: '0px'
                    }
                })
            );
        }
    });
}

leftMap.onClick(function (coords) {

    if (checkSurvey.getValue()) {
        tampilkanFoto(coords);
    }

});

rightMap.onClick(function (coords) {

    if (checkSurvey.getValue()) {
        tampilkanFoto(coords);
    }

});



// ===============================
// MODE & INTERAKSI
// ===============================
function setMode(mode) {

    checkClass.setValue(mode === 'class', false);
    checkEceng.setValue(mode === 'eceng', false);
    checkGrid.setValue(mode === 'grid', false);
    checkDensity.setValue(mode === 'density', false);
    checkKJA.setValue(mode === 'kja', false);
    checkSurvey.setValue(mode === 'survey', false);

    classPanel.style().set('shown', mode === 'class');
    ecengPanel.style().set('shown', mode === 'eceng');
    gridPanel.style().set('shown', mode === 'grid');
    gridDescPanel.style().set('shown', mode === 'grid');
    gridChartPanel.style().set('shown', mode === 'grid');
    densityPanel.style().set('shown', mode === 'density');
    kjaPanel.style().set('shown', mode === 'kja');
    surveyPanel.style().set('shown', mode === 'survey');

    grafikPanel.style().set('shown', mode === 'eceng');

    if (mode === 'class') {
        updateAnalisisClass();
    }

    if (mode === 'eceng') {
        updateDeskripsiEceng();
    } else {
        deskripsiPanel.clear();
    }

    if (mode === 'grid') {
        updateGridChart();
        updateGridDescription();
        updateGridAnalysis();
    }

    if (mode === 'density') {
        updateDensityDescription();
    }

    if (mode === 'kja') {
        updateAnalisisKJA();
    }

    if (mode === 'survey') {
        updateSurveyDescription();
    }

    updateMaps();
    updateChart();
}

function forceMode(mode) {
    setMode(mode);
}

// ===============================
// CHECKBOX
// ===============================

// Klasifikasi RF
var checkClass = ui.Checkbox('', true, function (v) {
    if (!v) {
        checkClass.setValue(true, false);
        return;
    }
    forceMode('class');
});

var classTitle = ui.Label({
    value: 'Klasifikasi Tutupan Lahan',
    style: {
        fontSize: '14px',
        fontWeight: 'bold',
        margin: '0px 0px 0px 6px',
        padding: '5px 0px 0px 0px'
    }
});

var classHeader = ui.Panel({
    widgets: [checkClass, classTitle],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
        margin: '4px 0px',
        padding: '0px',
        stretch: 'horizontal'
    }
});

// Sebaran Eceng Gondok
var checkEceng = ui.Checkbox('', true, function (v) {
    if (!v) {
        checkClass.setValue(true, false);
        return;
    }
    forceMode('eceng');
});

var ecengTitle = ui.Label({
    value: 'Sebaran Eceng Gondok',
    style: {
        fontSize: '14px',
        fontWeight: 'bold',
        margin: '0px 0px 0px 6px',
        padding: '5px 0px 0px 0px'
    }
});

var ecengHeader = ui.Panel({
    widgets: [checkEceng, ecengTitle],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
        margin: '4px 0px',
        padding: '0px',
        stretch: 'horizontal'
    }
});

// Eceng Gondok per Zona/Grid Operasional
var checkGrid = ui.Checkbox('', true, function (v) {
    if (!v) {
        checkClass.setValue(true, false);
        return;
    }
    forceMode('grid');
});

var gridTitle = ui.Label({
    value: 'Perubahan Luasan per Zona BBWS',
    style: {
        fontSize: '14px',
        fontWeight: 'bold',
        margin: '0px 0px 0px 6px',
        padding: '5px 0px 0px 0px'
    }
});

var gridHeader = ui.Panel({
    widgets: [checkGrid, gridTitle],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
        margin: '4px 0px',
        padding: '0px',
        stretch: 'horizontal'
    }
});

// Kepadatan Eceng Gondok
var checkDensity = ui.Checkbox('', true, function (v) {
    if (!v) {
        checkClass.setValue(true, false);
        return;
    }
    forceMode('density');
});

var densityTitle = ui.Label({
    value: 'Kepadatan Eceng Gondok',
    style: {
        fontSize: '14px',
        fontWeight: 'bold',
        margin: '0px 0px 0px 6px',
        padding: '5px 0px 0px 0px'
    }
});

var densityHeader = ui.Panel({
    widgets: [checkDensity, densityTitle],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
        margin: '4px 0px',
        padding: '0px',
        stretch: 'horizontal'
    }
});

// Eceng Gondok - KJA
var checkKJA = ui.Checkbox('', true, function (v) {
    if (!v) {
        checkClass.setValue(true, false);
        return;
    }
    forceMode('kja');
});

var kjaTitle = ui.Label({
    value: 'Kedekatan Eceng Gondok dengan KJA',
    style: {
        fontSize: '14px',
        fontWeight: 'bold',
        margin: '0px 0px 0px 6px',
        padding: '5px 0px 0px 0px'
    }
});

var kjaHeader = ui.Panel({
    widgets: [checkKJA, kjaTitle],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
        margin: '4px 0px',
        padding: '0px',
        stretch: 'horizontal'
    }
});

// Hasil Survei Lapangan
var checkSurvey = ui.Checkbox('', true, function (v) {
    if (!v) {
        checkClass.setValue(true, false);
        return;
    }
    forceMode('survey');
});

var surveyTitle = ui.Label({
    value: 'Hasil Survei Lapangan',
    style: {
        fontSize: '14px',
        fontWeight: 'bold',
        margin: '0px 0px 0px 6px',
        padding: '5px 0px 0px 0px'
    }
});

var surveyHeader = ui.Panel({
    widgets: [checkSurvey, surveyTitle],
    layout: ui.Panel.Layout.flow('horizontal'),
    style: {
        margin: '4px 0px',
        padding: '0px',
        stretch: 'horizontal'
    }
});

// ===============================
// MAP UPDATE
// ===============================
function updateMaps() {

    leftMap.layers().reset();
    rightMap.layers().reset();

    if (checkClass.getValue()) {
        leftMap.addLayer(getImage(rfList, selectClassLeft.getValue()), visParams);
        rightMap.addLayer(getImage(rfList, selectClassRight.getValue()), visParams);

        var styleBadanDanau = {
            color: '#0D47A1',
            fillColor: '00000000',
            width: 1
        };

        var styleSempadan = {
            color: '#E50000',
            fillColor: '00000000',
            width: 1
        };

        var styleBranjang = {
            color: '#FFBEE7',
            fillColor: '00000000',
            width: 1
        };

        var styleKeramba = {
            color: '#EE6C4D',
            fillColor: '00000000',
            width: 1
        };

        leftMap.addLayer(badan_danau.style(styleBadanDanau), {}, 'Badan Danau');
        leftMap.addLayer(sempadan_danau.style(styleSempadan), {}, 'Sempadan Danau');
        leftMap.addLayer(branjang.style(styleBranjang), {}, 'Branjang');
        leftMap.addLayer(keramba.style(styleKeramba), {}, 'Keramba');

        rightMap.addLayer(badan_danau.style(styleBadanDanau), {}, 'Badan Danau');
        rightMap.addLayer(sempadan_danau.style(styleSempadan), {}, 'Sempadan Danau');
        rightMap.addLayer(branjang.style(styleBranjang), {}, 'Branjang');
        rightMap.addLayer(keramba.style(styleKeramba), {}, 'Keramba');
    }

    if (checkEceng.getValue()) {
        leftMap.addLayer(getFeature(ecengList, selectEcengLeft.getValue()).style({ color: 'green' }));
        rightMap.addLayer(getFeature(ecengList, selectEcengRight.getValue()).style({ color: 'purple' }));
    }

    if (checkGrid.getValue()) {
        leftMap.layers().reset();
        rightMap.layers().reset();

        var periode1 = selectGridLeft.getValue();
        var periode2 = selectGridRight.getValue();

        if (!periode1 || !periode2) return;

        Object.keys(selectedGrids).forEach(function (gridName) {

            if (!selectedGrids[gridName]) return;

            var selectedGrid = getFeature(gridList, gridName);

            var fc1 = getFeature(
                gridDataList[gridName],
                periode1
            );

            var fc2 = getFeature(
                gridDataList[gridName],
                periode2
            );

            if (fc1) {
                leftMap.addLayer(
                    fc1.style({
                        color: 'green',
                        width: 1,
                        fillColor: 'green'
                    }),
                    {},
                    gridName + ' - Periode 1'
                );
            }

            if (fc2) {
                rightMap.addLayer(
                    fc2.style({
                        color: 'purple',
                        width: 1,
                        fillColor: 'purple'
                    }),
                    {},
                    gridName + ' - Periode 2'
                );
            }

            leftMap.addLayer(
                selectedGrid.style({
                    color: 'black',
                    fillColor: '00000000',
                    width: 2
                }),
                {},
                gridName + ' Boundary'
            );

            rightMap.addLayer(
                selectedGrid.style({
                    color: 'black',
                    fillColor: '00000000',
                    width: 2
                }),
                {},
                gridName + ' Boundary'
            );

        });
    }

    if (checkDensity.getValue()) {

        var densityLeft = getDensityImage(selectDensityLeft.getValue());
        var densityRight = getDensityImage(selectDensityRight.getValue());

        leftMap.addLayer(densityLeft, densityVis, 'Density P1');
        rightMap.addLayer(densityRight, densityVis, 'Density P2');
    }

    if (checkKJA.getValue()) {
        leftMap.addLayer(getFeature(ecengKJAList, selectKJALeft.getValue()).style({ color: 'red' }));
        rightMap.addLayer(getFeature(ecengKJAList, selectKJARight.getValue()).style({ color: 'blue' }));
        leftMap.addLayer(kja.style({
            color: 'black',
            fillColor: '00000000',
            width: 2
        }), {}, 'KJA Buffer');

        rightMap.addLayer(kja.style({
            color: 'black',
            fillColor: '00000000',
            width: 2
        }), {}, 'KJA Buffer');
    }

    if (checkSurvey.getValue()) {

        leftMap.layers().reset();
        rightMap.layers().reset();

        leftMap.addLayer(
            eg_maret26.style({
                color: 'green',
                fillColor: 'green',
                width: 1
            }),
            {},
            'Eceng Gondok Maret 2026'
        );

        rightMap.addLayer(
            eg_maret26.style({
                color: 'green',
                fillColor: 'green',
                width: 1
            }),
            {},
            'Eceng Gondok Maret 2026'
        );

        leftMap.addLayer(
            titikFoto.style({
                color: '#FF0000',
                pointSize: 3
            }),
            {},
            'Titik Survei'
        );

        rightMap.addLayer(
            titikFoto.style({
                color: '#FF0000',
                pointSize: 3
            }),
            {},
            'Titik Survei'
        );
    }

    updateLegend();
}


// ===============================
// PANEL LEGENDA (COLLAPSIBLE)
// ===============================

// Status legenda
var legendShown = false;

// Panel isi legenda
var legendContent = ui.Panel({
    style: {
        shown: false,
        margin: '4px 0 0 0'
    }
});

// Tombol buka/tutup legenda
var legendToggle = ui.Button({
    label: 'Legenda ▼',
    style: {
        fontSize: '12px',
        padding: '4px',
        margin: '0px',
        stretch: 'horizontal'
    },
    onClick: function () {

        legendShown = !legendShown;

        legendContent.style().set('shown', legendShown);

        legendToggle.setLabel(
            legendShown ? 'Legenda ▲' : 'Legenda ▼'
        );
    }
});

// Panel utama legenda
var legendPanel = ui.Panel({
    widgets: [
        legendToggle,
        legendContent
    ],
    style: {
        position: 'bottom-right',
        padding: '8px',
        backgroundColor: 'rgba(255,255,255,0.95)',
        border: '1px solid #ccc',
        borderRadius: '6px'
    }
});

function makeLegendItem(color, name, isCircle) {

    var colorBox = ui.Label({
        style: {
            backgroundColor: color,
            width: '14px',
            height: '14px',
            margin: '2px 6px 2px 0',
            borderRadius: isCircle ? '50%' : '0%'
        }
    });

    var description = ui.Label({
        value: name,
        style: {
            fontSize: '12px',
            margin: '0',
            padding: '0'
        }
    });

    return ui.Panel({
        widgets: [colorBox, description],
        layout: ui.Panel.Layout.flow('horizontal'),
        style: {
            margin: '2px 0'
        }
    });
}

function updateLegend() {

    // Clear isi legenda saja
    legendContent.clear();

    // ===============================
    // KLASIFIKASI RF
    // ===============================
    if (checkClass.getValue()) {

        for (var i = 0; i < classNames.length; i++) {
            legendContent.add(
                makeLegendItem(
                    visParams.palette[i],
                    classNames[i]
                )
            );
        }

        legendContent.add(makeLegendItem('#0D47A1', 'Badan Danau'));
        legendContent.add(makeLegendItem('#E50000', 'Sempadan Danau'));
        legendContent.add(makeLegendItem('#FFBEE7', 'Branjang'));
        legendContent.add(makeLegendItem('#EE6C4D', 'Keramba'));
    }

    // ===============================
    // DENSITY
    // ===============================
    if (checkDensity.getValue()) {

        densityNames.forEach(function (name, i) {
            legendContent.add(
                makeLegendItem(
                    densityVis.palette[i],
                    name
                )
            );
        });
    }

    // ===============================
    // ECENG
    // ===============================
    if (checkEceng.getValue()) {

        legendContent.add(makeLegendItem('green', 'Periode 1'));
        legendContent.add(makeLegendItem('purple', 'Periode 2'));
    }

    // ===============================
    // GRID
    // ===============================
    if (checkGrid.getValue()) {

        legendContent.add(makeLegendItem('green', 'Periode 1'));
        legendContent.add(makeLegendItem('purple', 'Periode 2'));
        legendContent.add(makeLegendItem('black', 'Batas Grid'));
    }

    // ===============================
    // KJA
    // ===============================
    if (checkKJA.getValue()) {

        legendContent.add(makeLegendItem('red', 'Eceng P1'));
        legendContent.add(makeLegendItem('blue', 'Eceng P2'));
        legendContent.add(makeLegendItem('black', 'Buffer KJA'));
    }

    // ===============================
    // SURVEI LAPANGAN
    // ===============================
    if (checkSurvey.getValue()) {

        legendContent.add(
            makeLegendItem('green', 'Eceng Gondok Maret 2026')
        );
        legendContent.add(
            makeLegendItem('#FF0000', 'Titik Survei Lapangan', true)
        );
    }
}

// ===============================
// APP INIT
// ===============================
panel.add(classHeader);
panel.add(classPanel);
panel.add(ecengHeader);
panel.add(ecengPanel);
panel.add(analisisEcengPanel);
panel.add(gridHeader);
panel.add(gridPanel);
panel.add(densityHeader);
panel.add(densityPanel);
panel.add(kjaHeader);
panel.add(kjaPanel);
panel.add(surveyHeader);
panel.add(surveyPanel);

setMode('class');

var mainPanel = ui.Panel({
    layout: ui.Panel.Layout.flow('horizontal'),
    style: { stretch: 'both' }
});

mainPanel.add(panel);
mainPanel.add(splitPanel);

ui.root.setLayout(ui.Panel.Layout.absolute());
ui.root.add(mainPanel);
rightMap.add(legendPanel);

// ===============================
// CREDIT
// ===============================
panel.add(ui.Panel([], null, { stretch: 'vertical' }));

panel.add(ui.Panel([], null, {
    border: '0.5px solid #ccc',
    margin: '8px 0'
}));

panel.add(ui.Label({
    value: 'Disusun oleh:',
    style: {
        fontSize: '10px',
        fontWeight: 'bold',
        margin: '4px 0 2px 0'
    }
}));

panel.add(ui.Label({
    value: 'Salsabila Eka Fadila (22/494469/SV/20836)',
    style: {
        fontSize: '10px',
        margin: '0 0 2px 0'
    }
}));

panel.add(ui.Label({
    value: 'Dosen Pembimbing: Dr. Ari Cahyono, S.Si., M.Sc.',
    style: {
        fontSize: '10px',
        margin: '0 0 2px 0'
    }
}));

panel.add(ui.Label({
    value: 'Program Studi Sistem Informasi Geografis',
    style: {
        fontSize: '10px',
        margin: '0 0 2px 0'
    }
}));

panel.add(ui.Label({
    value: 'Universitas Gadjah Mada',
    style: {
        fontSize: '10px',
        margin: '0 0 2px 0'
    }
}));

// // ===============================
// // EXPORT HASIL KEPADATAN GRID
// // ===============================
// var densityExport = getDensityImage('Maret 2026');

// Export.image.toDrive({
//   image: densityExport,
//   description: 'density',
//   folder: 'TA',
//   fileNamePrefix: 'maret26',
//   region: fishnet.geometry(),
//   scale: 100,
//   crs: 'EPSG:32749',
//   maxPixels: 1e13
// });