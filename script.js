document.addEventListener('DOMContentLoaded', () => {
    // --- Mock Session Initialization ---
    if (!localStorage.getItem('nexusUser')) {
        const mockUser = {
            username: 'ahmed_ali',
            name: 'Ahmed Ali',
            photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
            membership: 'Premium'
        };
        localStorage.setItem('nexusUser', JSON.stringify(mockUser));
    }

    const navbar = document.getElementById('mainNavbar');
    const userArea = document.getElementById('userArea');

    // --- State Management ---
    let currentSearchTerm = '';
    let currentLocation = localStorage.getItem('nexusLocation') || '';
    let currentSort = 'Newest First';
    let currentMinPrice = 0;
    let currentMaxPrice = Infinity;
    // Mobile Filters State
    let currentBrands = [];
    let currentCondition = '';
    let currentPTA = '';

    // Car Filters State
    let currentMakes = [];
    let currentFuel = '';
    let currentTransmission = '';

    // Motorcycle Filters State
    let currentBikeMakes = [];
    let currentCapacities = [];
    let currentBikeCondition = '';

    // House Filters State
    let currentHouseType = '';
    let currentBeds = [];
    let currentBaths = [];
    let currentFurnished = '';

    // Video-Audio Filters State
    let currentVideoSubCat = [];
    let currentVideoBrands = [];
    let currentVideoCondition = '';

    // Tablet Filters State
    let currentTabletBrands = [];
    let currentTabletStorage = [];
    let currentTabletConnectivity = [];
    let currentTabletCondition = '';

    // Land & Plots Filters State
    let currentPlotType = '';
    let currentPlotSize = [];
    let currentPlotDevStatus = '';

    // --- Session Management ---
    const checkUserSession = () => {
        const user = JSON.parse(localStorage.getItem('nexusUser'));
        if (user && userArea) {
            userArea.innerHTML = `
                <div class="dropdown">
                    <button class="btn btn-link dropdown-toggle text-dark fw-bold text-decoration-none d-flex align-items-center" type="button" data-bs-toggle="dropdown">
                        <img src="https://ui-avatars.com/api/?name=${user.name}&background=008080&color=fff" class="rounded-circle me-2" width="32">
                        ${user.name.split(' ')[0]}
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end border-0 shadow mt-2">
                        <li><a class="dropdown-item py-2" href="dashboard.html"><i class="bi bi-person me-2"></i> My Dashboard</a></li>
                        <li><a class="dropdown-item py-2" href="dashboard.html#myAds"><i class="bi bi-tag me-2"></i> My Ads</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><button class="dropdown-item py-2 text-danger border-0 bg-transparent w-100 text-start" id="logoutBtn"><i class="bi bi-box-arrow-right me-2"></i> Logout</button></li>
                    </ul>
                </div>
                <a href="sell.html" class="btn btn-sell rounded-pill px-4 fw-bold ms-3">
                    <i class="bi bi-plus-lg me-1"></i> SELL
                </a>
            `;

            document.getElementById('logoutBtn')?.addEventListener('click', () => {
                localStorage.removeItem('nexusUser');
                window.location.reload();
            });
        }
    };

    // --- Global Filtering Logic ---
    const applyGlobalFilters = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('cat');

        let baseList = nexusProducts;
        let targetId = 'homeProducts';
        let paginationId = 'homePagination';

        if (window.location.pathname.includes('category.html')) {
            baseList = category ? nexusProducts.filter(p => p.category === category) : nexusProducts;
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('land-plots.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Land & Plots');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('mobile-phones.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Mobile Phones');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('cars.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Cars');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('motorcycles.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Motorcycles');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('houses.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Houses');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('video-audios.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Video-Audios');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        } else if (window.location.pathname.includes('tablets.html')) {
            baseList = nexusProducts.filter(p => p.category === 'Tablets');
            targetId = 'productsGrid';
            paginationId = 'categoryPagination';
        }

        // Filter by Search, Location & Price
        let filtered = baseList.filter(p => {
            const matchesSearch = p.title.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
                p.category.toLowerCase().includes(currentSearchTerm.toLowerCase());
            const matchesLocation = currentLocation === '' || p.location.includes(currentLocation);
            const matchesPrice = p.price >= currentMinPrice && p.price <= currentMaxPrice;

            // Mobile Specific Filters
            const matchesBrand = currentBrands.length === 0 || currentBrands.includes(p.brand);
            const matchesCondition = currentCondition === '' || p.condition === currentCondition;
            const matchesPTA = currentPTA === '' || p.pta === currentPTA;

            // Car Specific Filters
            const matchesMake = currentMakes.length === 0 || currentMakes.includes(p.make);
            const matchesFuel = currentFuel === '' || p.fuel === currentFuel;
            const matchesTrans = currentTransmission === '' || p.transmission === currentTransmission;

            // House Specific Filters
            const isHousePage = window.location.pathname.includes('houses.html');
            const matchesHouseType = currentHouseType === '' || p.type === currentHouseType;
            const matchesBeds = currentBeds.length === 0 || (p.bedrooms && (currentBeds.includes(p.bedrooms.toString()) || (currentBeds.includes('6+') && p.bedrooms >= 6)));
            const matchesBaths = currentBaths.length === 0 || (p.bathrooms && (currentBaths.includes(p.bathrooms.toString()) || (currentBaths.includes('5+') && p.bathrooms >= 5)));
            const matchesFurnished = currentFurnished === '' || p.furnished === currentFurnished;

            // Motorcycle Specific Filters
            const isMotorcyclePage = window.location.pathname.includes('motorcycles.html');
            const matchesBikeMake = currentBikeMakes.length === 0 || currentBikeMakes.includes(p.make);
            const matchesCapacity = currentCapacities.length === 0 || currentCapacities.includes(p.capacity);
            const matchesBikeCondition = currentBikeCondition === '' || p.condition === currentBikeCondition;

            // Video-Audio Specific Filters
            const isVideoPage = window.location.pathname.includes('video-audios.html');
            const matchesVideoSubCat = currentVideoSubCat.length === 0 || currentVideoSubCat.includes(p.subCategory);
            const matchesVideoBrands = currentVideoBrands.length === 0 || currentVideoBrands.includes(p.brand);
            const matchesVideoCondition = currentVideoCondition === '' || p.condition === currentVideoCondition;

            // Tablet Specific Filters
            const isTabletPage = window.location.pathname.includes('tablets.html');
            const matchesTabletBrands = currentTabletBrands.length === 0 || currentTabletBrands.includes(p.brand);
            const matchesTabletStorage = currentTabletStorage.length === 0 || currentTabletStorage.includes(p.storage);
            const matchesTabletConnectivity = currentTabletConnectivity.length === 0 || currentTabletConnectivity.includes(p.connectivity);
            const matchesTabletCondition = currentTabletCondition === '' || p.condition === currentTabletCondition;

            // Plot Specific Filters
            const isPlotPage = window.location.pathname.includes('land-plots.html');
            const matchesPlotType = currentPlotType === '' || p.type === currentPlotType;
            const matchesPlotSize = currentPlotSize.length === 0 || currentPlotSize.includes(p.size);
            const matchesPlotDevStatus = currentPlotDevStatus === '' || p.developmentStatus === currentPlotDevStatus;

            // Page specific base filtering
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

        // Apply Sorting
        if (currentSort === 'Price: Low to High') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (currentSort === 'Price: High to Low') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (currentSort === 'Newest First') {
            // Mock sort by ID descending (higher ID = newer)
            filtered.sort((a, b) => b.id - a.id);
        }

        window.currentFilteredProducts = filtered;

        // Render Featured Ads separately if on Home
        if (!window.location.pathname.includes('category.html') && !window.location.pathname.includes('land-plots.html')) {
            const featuredList = nexusProducts.filter(p => p.featured).slice(0, 4);
            renderProducts(featuredList, 'featuredGrid');
        }

        // Handle Empty State for Land & Category pages
        if (window.location.pathname.includes('category.html')) {
            const noProductsEl = document.getElementById('noProducts');
            if (noProductsEl) {
                if (window.currentFilteredProducts.length === 0) noProductsEl.classList.remove('d-none');
                else noProductsEl.classList.add('d-none');
            }
        } else if (window.location.pathname.includes('land-plots.html')) {
            const noLandEl = document.getElementById('noLand');
            if (noLandEl) {
                if (window.currentFilteredProducts.length === 0) noLandEl.classList.remove('d-none');
                else noLandEl.classList.add('d-none');
            }
        }

        renderProducts(window.currentFilteredProducts, targetId, paginationId, 1);
    };

    // --- Dynamic Rendering with Pagination ---
    const ITEMS_PER_PAGE = 8;

    window.renderProducts = (productList, targetId, paginationId = null, page = 1) => {
        const grid = document.getElementById(targetId);
        if (!grid) return;

        // Show only current page
        let displayList = productList;
        if (paginationId) {
            const start = (page - 1) * ITEMS_PER_PAGE;
            const end = start + ITEMS_PER_PAGE;
            displayList = productList.slice(start, end);
            renderPagination(productList.length, targetId, paginationId, page);
        }

        grid.innerHTML = displayList.map(p => {
            const savedAds = JSON.parse(localStorage.getItem('nexusSavedAds')) || [];
            const isSaved = savedAds.includes(p.id);

            return `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3 animate-fadeIn">
                <div class="card border-0 shadow-sm product-card h-100" onclick="window.location.href='product-details.html?id=${p.id}'">
                    <div class="position-relative">
                        <img src="${p.image}" class="card-img-top rounded-top-4" alt="${p.title}" onerror="this.src='https://placehold.co/400x300?text=Listing+Image'">
                        
                        ${p.promoted ? `
                            <div class="position-absolute top-0 start-0 m-2">
                                <span class="badge bg-warning text-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">
                                    <i class="bi bi-star-fill me-1"></i>PROMOTED
                                </span>
                            </div>
                        ` : ''}

                        <div class="position-absolute top-0 end-0 m-2 d-flex flex-column gap-2">
                            <button class="btn btn-light rounded-circle shadow-sm border-0 btn-heart ${isSaved ? 'active text-danger' : ''}" 
                                    onclick="event.stopPropagation(); toggleHeart(this, ${p.id})">
                                <i class="bi ${isSaved ? 'bi-heart-fill' : 'bi-heart'}"></i>
                            </button>
                            <button class="btn btn-light rounded-circle shadow-sm border-0" 
                                    onclick="event.stopPropagation(); reportAd(${p.id})">
                                <i class="bi bi-flag text-secondary"></i>
                            </button>
                        </div>
                        
                        ${p.category === 'Mobile Phones' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.storage} | ${p.ram}</span>
                                <span class="badge ${p.pta === 'Approved' ? 'bg-success' : 'bg-danger'} shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.pta}</span>
                            </div>
                        ` : ''}

                        ${p.category === 'Cars' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.year} | ${p.mileage}</span>
                                <span class="badge bg-teal shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.transmission}</span>
                            </div>
                        ` : ''}
                        ${p.category === 'Motorcycles' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.capacity} | ${p.year}</span>
                                <span class="badge bg-teal shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.condition}</span>
                            </div>
                        ` : ''}
                        ${p.category === 'Houses' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.bedrooms} Bed | ${p.area}</span>
                                <span class="badge bg-teal shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.type}</span>
                            </div>
                        ` : ''}
                        ${p.category === 'Video-Audios' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.brand} | ${p.condition}</span>
                                <span class="badge bg-teal shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.subCategory}</span>
                            </div>
                        ` : ''}
                        ${p.category === 'Tablets' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.brand} | ${p.storage}</span>
                                <span class="badge bg-teal shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.connectivity}</span>
                            </div>
                        ` : ''}
                        ${p.category === 'Land & Plots' ? `
                            <div class="position-absolute bottom-0 end-0 m-2 d-flex flex-column gap-1 align-items-end">
                                <span class="badge bg-dark shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.size} | ${p.society}</span>
                                <span class="badge bg-teal shadow-sm rounded-pill fw-bold" style="font-size: 0.65rem;">${p.type}</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h4 class="fw-bold text-teal mb-1">Rs ${p.price.toLocaleString()}</h4>
                        <p class="card-text text-truncate mb-2">${p.title}</p>
                        
                        <div class="mt-auto pt-2 border-top d-flex flex-column gap-2">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="d-flex align-items-center gap-1" style="cursor: pointer;" onclick="event.stopPropagation(); window.location.href='public-profile.html?seller=${p.sellerId || 'ahmed_ali'}'">
                                    <span class="small fw-bold text-dark text-truncate" style="max-width: 100px;">${p.sellerName || 'Private Seller'}</span>
                                    ${p.verifiedSeller ? '<i class="bi bi-patch-check-fill text-primary" style="font-size: 0.8rem;" title="Verified Seller"></i>' : ''}
                                    ${(() => {
                    const seller = window.nexusUsers?.find(u => u.username === p.sellerId);
                    if (seller?.isBusiness && seller?.membership) {
                        return `<span class="badge ${seller.membership.toLowerCase() === 'premium' ? 'bg-primary' : 'bg-warning'} text-white rounded-pill ms-1" style="font-size: 0.55rem; padding: 2px 6px;">${seller.membership}</span>`;
                    }
                    return '';
                })()}
                                </div>
                                <span class="text-secondary" style="font-size: 0.7rem;">${p.time}</span>
                            </div>
                            <div class="d-flex gap-2">
                                <button class="btn btn-sm btn-outline-teal rounded-pill flex-grow-1 py-1" style="font-size: 0.75rem;" onclick="event.stopPropagation(); chatSeller(${p.id})">
                                    <i class="bi bi-chat-dots me-1"></i>Chat
                                </button>
                                <a href="tel:${p.sellerPhone || '03001234567'}" class="btn btn-sm btn-teal rounded-pill flex-grow-1 py-1" style="font-size: 0.75rem;" onclick="event.stopPropagation()">
                                    <i class="bi bi-telephone me-1"></i>Call
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        }).join('');
    };

    const renderPagination = (totalItems, targetId, paginationId, activePage) => {
        const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
        const container = document.getElementById(paginationId);
        if (!container) return;

        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        let html = `
            <nav aria-label="Page navigation" class="my-5">
                <ul class="pagination justify-content-center">
                    <li class="page-item ${activePage === 1 ? 'disabled' : ''}">
                        <button class="page-link border-0 shadow-sm rounded-circle mx-1" onclick="changePage(event, ${activePage - 1}, '${targetId}', '${paginationId}')">
                            <i class="bi bi-chevron-left"></i>
                        </button>
                    </li>`;

        for (let i = 1; i <= totalPages; i++) {
            html += `
                <li class="page-item ${activePage === i ? 'active' : ''}">
                    <button class="page-link border-0 shadow-sm rounded-circle mx-1 ${activePage === i ? 'bg-teal text-white' : 'bg-white text-dark'}" 
                        onclick="changePage(event, ${i}, '${targetId}', '${paginationId}')">${i}</button>
                </li>`;
        }

        html += `
                    <li class="page-item ${activePage === totalPages ? 'disabled' : ''}">
                        <button class="page-link border-0 shadow-sm rounded-circle mx-1" onclick="changePage(event, ${activePage + 1}, '${targetId}', '${paginationId}')">
                            <i class="bi bi-chevron-right"></i>
                        </button>
                    </li>
                </ul>
            </nav>`;

        container.innerHTML = html;
    };

    window.changePage = (event, page, targetId, paginationId) => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        renderProducts(window.currentFilteredProducts, targetId, paginationId, page);
    };

    window.toggleHeart = (btn, id) => {
        const icon = btn.querySelector('i');
        const isSaved = icon.classList.contains('bi-heart-fill');

        let currentSaved = JSON.parse(localStorage.getItem('nexusSavedAds')) || [];

        if (isSaved) {
            icon.classList.replace('bi-heart-fill', 'bi-heart');
            btn.classList.remove('active', 'text-danger');
            currentSaved = currentSaved.filter(savedId => savedId !== id);
        } else {
            icon.classList.replace('bi-heart', 'bi-heart-fill');
            btn.classList.add('active', 'text-danger');
            if (!currentSaved.includes(id)) currentSaved.push(id);
        }

        localStorage.setItem('nexusSavedAds', JSON.stringify(currentSaved));
    };

    window.reportAd = (id) => {
        alert(`Listing #${id} has been reported to our moderation team. Thank you for keeping NexusDeal safe!`);
    };

    window.chatSeller = (id) => {
        const product = nexusProducts.find(p => p.id === id);
        alert(`Starting chat with ${product.sellerName || 'Seller'}... (Chat feature coming soon!)`);
    };

    // --- Event Listeners ---
    const locSelect = document.getElementById('locationSelect');
    const searchInput = document.getElementById('searchInput');

    if (locSelect) {
        locSelect.value = currentLocation;
        locSelect.addEventListener('change', (e) => {
            currentLocation = e.target.value;
            localStorage.setItem('nexusLocation', currentLocation);
            applyGlobalFilters();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearchTerm = e.target.value;
            applyGlobalFilters();
        });
    }

    const sortSelects = document.querySelectorAll('select.form-select:not(#locationSelect)');
    sortSelects.forEach(select => {
        select.addEventListener('change', (e) => {
            currentSort = e.target.value;
            applyGlobalFilters();
        });
    });

    window.setSearch = (term) => {
        if (searchInput) {
            searchInput.value = term;
            currentSearchTerm = term;
            applyGlobalFilters();
        }
    };

    const minPriceInput = document.getElementById('minPrice');
    const maxPriceInput = document.getElementById('maxPrice');

    if (minPriceInput) {
        minPriceInput.addEventListener('input', (e) => {
            currentMinPrice = Number(e.target.value) || 0;
            applyGlobalFilters();
        });
    }

    if (maxPriceInput) {
        maxPriceInput.addEventListener('input', (e) => {
            currentMaxPrice = Number(e.target.value) || Infinity;
            applyGlobalFilters();
        });
    }

    // Mobile Brand Filters
    document.querySelectorAll('.brand-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentBrands = Array.from(document.querySelectorAll('.brand-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    // Mobile Condition Filters
    document.querySelectorAll('.condition-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentCondition = e.target.value;
            applyGlobalFilters();
        });
    });

    // Mobile PTA Filters
    document.querySelectorAll('.pta-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentPTA = e.target.value;
            applyGlobalFilters();
        });
    });

    // Car Make Filters
    document.querySelectorAll('.make-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentMakes = Array.from(document.querySelectorAll('.make-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    // Car Fuel Filters
    document.querySelectorAll('.fuel-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentFuel = e.target.value;
            applyGlobalFilters();
        });
    });

    // Car Transmission Filters
    document.querySelectorAll('.trans-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentTransmission = e.target.value;
            applyGlobalFilters();
        });
    });

    // Motorcycle Brand Filters
    document.querySelectorAll('.bike-make-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentBikeMakes = Array.from(document.querySelectorAll('.bike-make-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    // Motorcycle Capacity Filters
    document.querySelectorAll('.capacity-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentCapacities = Array.from(document.querySelectorAll('.capacity-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    // Motorcycle Condition Filters
    document.querySelectorAll('.bike-condition-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentBikeCondition = e.target.value;
            applyGlobalFilters();
        });
    });

    // House Type Filters
    document.querySelectorAll('.house-type-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentHouseType = e.target.value;
            applyGlobalFilters();
        });
    });

    // House Bed Filters
    document.querySelectorAll('.bed-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentBeds = Array.from(document.querySelectorAll('.bed-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    // House Bath Filters
    document.querySelectorAll('.bath-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentBaths = Array.from(document.querySelectorAll('.bath-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    // House Furnished Filters
    document.querySelectorAll('.furnished-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentFurnished = e.target.value;
            applyGlobalFilters();
        });
    });

    // Video-Audio Filters
    document.querySelectorAll('.video-subcat-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentVideoSubCat = Array.from(document.querySelectorAll('.video-subcat-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.video-brand-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentVideoBrands = Array.from(document.querySelectorAll('.video-brand-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.video-condition-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentVideoCondition = e.target.value;
            applyGlobalFilters();
        });
    });

    // Tablet Filters
    document.querySelectorAll('.tablet-brand-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentTabletBrands = Array.from(document.querySelectorAll('.tablet-brand-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.tablet-storage-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentTabletStorage = Array.from(document.querySelectorAll('.tablet-storage-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.tablet-connectivity-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentTabletConnectivity = Array.from(document.querySelectorAll('.tablet-connectivity-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.tablet-condition-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentTabletCondition = e.target.value;
            applyGlobalFilters();
        });
    });

    // Plot Filters
    document.querySelectorAll('.plot-type-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentPlotType = e.target.value;
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.plot-size-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            currentPlotSize = Array.from(document.querySelectorAll('.plot-size-checkbox:checked')).map(c => c.value);
            applyGlobalFilters();
        });
    });

    document.querySelectorAll('.plot-dev-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentPlotDevStatus = e.target.value;
            applyGlobalFilters();
        });
    });

    // Scroll Effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) navbar?.classList.add('shadow-sm');
        else navbar?.classList.remove('shadow-sm');
    });

    // --- Initialization ---
    checkUserSession();
    applyGlobalFilters();
});
