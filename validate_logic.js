const fs = require('fs');
const productsContent = fs.readFileSync('e:/MyProjects/olx-store/products.js', 'utf8');

// Mock browser environment
const window = {
    location: { pathname: '/index.html', search: '' },
    localStorage: {
        getItem: () => null,
        setItem: () => { }
    },
    addEventListener: () => { },
    currentFilteredProducts: []
};

// Mock products
// products.js looks like: `const products = [ ... ]; window.nexusProducts = products;`
// We'll replace `const products` with `global.products` to access it.
const sandboxContent = productsContent
    .replace('const products =', 'global.products =')
    .replace('window.nexusProducts = products;', 'global.nexusProducts = products;');

eval(sandboxContent);
const nexusProducts = global.nexusProducts;

if (!nexusProducts) {
    console.error('FAILED: nexusProducts not loaded');
    process.exit(1);
}

try {
    let currentSearchTerm = '';
    let currentLocation = '';
    let currentSort = 'Newest First';
    let currentMinPrice = 0;
    let currentMaxPrice = Infinity;
    let currentBrands = [];
    let currentCondition = '';
    let currentPTA = '';
    let currentMakes = [];
    let currentFuel = '';
    let currentTransmission = '';
    let currentBikeMakes = [];
    let currentCapacities = [];
    let currentBikeCondition = '';
    let currentHouseType = '';
    let currentBeds = [];
    let currentBaths = [];
    let currentFurnished = '';
    let currentVideoSubCat = [];
    let currentVideoBrands = [];
    let currentVideoCondition = '';
    let currentTabletBrands = [];
    let currentTabletStorage = [];
    let currentTabletConnectivity = [];
    let currentTabletCondition = '';
    let currentPlotType = '';
    let currentPlotSize = [];
    let currentPlotDevStatus = '';

    const applyFiltersTest = (testPath) => {
        window.location.pathname = testPath;
        console.log(`Testing filtering on ${testPath}...`);

        nexusProducts.filter(p => {
            const matchesSearch = p.title.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
                p.category.toLowerCase().includes(currentSearchTerm.toLowerCase());
            const matchesLocation = currentLocation === '' || p.location.includes(currentLocation);
            const matchesPrice = p.price >= currentMinPrice && p.price <= currentMaxPrice;

            const matchesBrand = currentBrands.length === 0 || currentBrands.includes(p.brand);
            const matchesCondition = currentCondition === '' || p.condition === currentCondition;
            const matchesPTA = currentPTA === '' || p.pta === currentPTA;

            const matchesMake = currentMakes.length === 0 || currentMakes.includes(p.make);
            const matchesFuel = currentFuel === '' || p.fuel === currentFuel;
            const matchesTrans = currentTransmission === '' || p.transmission === currentTransmission;

            const isHousePage = window.location.pathname.includes('houses.html');
            const matchesHouseType = currentHouseType === '' || p.type === currentHouseType;
            const matchesBeds = currentBeds.length === 0 || (p.bedrooms && (currentBeds.includes(p.bedrooms.toString()) || (currentBeds.includes('6+') && p.bedrooms >= 6)));
            const matchesBaths = currentBaths.length === 0 || (p.bathrooms && (currentBaths.includes(p.bathrooms.toString()) || (currentBaths.includes('5+') && p.bathrooms >= 5)));
            const matchesFurnished = currentFurnished === '' || p.furnished === currentFurnished;

            const isMotorcyclePage = window.location.pathname.includes('motorcycles.html');
            const matchesBikeMake = currentBikeMakes.length === 0 || currentBikeMakes.includes(p.make);
            const matchesCapacity = currentCapacities.length === 0 || currentCapacities.includes(p.capacity);
            const matchesBikeCondition = currentBikeCondition === '' || p.condition === currentBikeCondition;

            const isVideoPage = window.location.pathname.includes('video-audios.html');
            const matchesVideoSubCat = currentVideoSubCat.length === 0 || currentVideoSubCat.includes(p.subCategory);
            const matchesVideoBrands = currentVideoBrands.length === 0 || currentVideoBrands.includes(p.brand);
            const matchesVideoCondition = currentVideoCondition === '' || p.condition === currentVideoCondition;

            const isTabletPage = window.location.pathname.includes('tablets.html');
            const matchesTabletBrands = currentTabletBrands.length === 0 || currentTabletBrands.includes(p.brand);
            const matchesTabletStorage = currentTabletStorage.length === 0 || currentTabletStorage.includes(p.storage);
            const matchesTabletConnectivity = currentTabletConnectivity.length === 0 || currentTabletConnectivity.includes(p.connectivity);
            const matchesTabletCondition = currentTabletCondition === '' || p.condition === currentTabletCondition;

            const isPlotPage = window.location.pathname.includes('land-plots.html');
            const matchesPlotType = currentPlotType === '' || p.type === currentPlotType;
            const matchesPlotSize = currentPlotSize.length === 0 || currentPlotSize.includes(p.size);
            const matchesPlotDevStatus = currentPlotDevStatus === '' || p.developmentStatus === currentPlotDevStatus;

            if (isMotorcyclePage) {
                return matchesSearch && matchesLocation && matchesPrice &&
                    matchesBikeMake && matchesCapacity && matchesBikeCondition;
            }

            if (isHousePage) {
                return matchesSearch && matchesLocation && matchesPrice &&
                    matchesHouseType && matchesBeds && matchesBaths && matchesFurnished;
            }

            if (isVideoPage) {
                return matchesSearch && matchesLocation && matchesPrice &&
                    matchesVideoSubCat && matchesVideoBrands && matchesVideoCondition;
            }

            if (isTabletPage) {
                return matchesSearch && matchesLocation && matchesPrice &&
                    matchesTabletBrands && matchesTabletStorage && matchesTabletConnectivity && matchesTabletCondition;
            }

            if (isPlotPage) {
                return matchesSearch && matchesLocation && matchesPrice &&
                    matchesPlotType && matchesPlotSize && matchesPlotDevStatus;
            }

            return matchesSearch && matchesLocation && matchesPrice &&
                matchesBrand && matchesCondition && matchesPTA &&
                matchesMake && matchesFuel && matchesTrans;
        });

        console.log(`SUCCESS: Filtering logic completed for ${testPath}`);
    };

    applyFiltersTest('/index.html');
    applyFiltersTest('/motorcycles.html');
    applyFiltersTest('/houses.html');
    applyFiltersTest('/video-audios.html');
    applyFiltersTest('/tablets.html');
    applyFiltersTest('/land-plots.html');

} catch (e) {
    console.error('TEST FAILED: ', e.message);
    process.exit(1);
}
