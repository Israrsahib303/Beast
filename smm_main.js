console.log("SubHub SMM Panel JS v1.0 Active");

// Helper function for DOM selection
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => parent.querySelectorAll(selector);

// Tamam services ka data PHP se JS mein lein (smm_order.php se)
const allServicesData = typeof window.allServicesData !== 'undefined' ? window.allServicesData : {};

// --- formatAvgTimeJS function ko HATA diya gaya hai ---

document.addEventListener("DOMContentLoaded", () => {
    
    // Check if we are on an SMM page
    if (!$('.smm-app-container')) return;

    // --- NAYA: Platform Card Logic (Main Categories) ---
    const platformGrid = $('#platform-grid');
    const accordionContainer = $('#category-accordion-container');
    const backBtn = $('#back-to-platforms-btn');
    const searchInput = $("#service-search");

    // 1. Platform Card par click
    $$(".platform-card").forEach(card => {
        card.addEventListener("click", () => {
            // --- BADLAAO: 'data-platform' se "clean" ID lein ---
            const platformName = card.dataset.platform; 
            
            if (platformGrid) platformGrid.style.display = 'none';
            if (accordionContainer) accordionContainer.style.display = 'block';
            
            // Sirf is platform ka accordion dikhayein
            const platformAccordion = $('#accordion-' + platformName);
            if (platformAccordion) {
                platformAccordion.style.display = 'block';
            } else {
                console.error('No accordion found for ID: #accordion-' + platformName);
            }
            
            if(searchInput) searchInput.value = ''; // Search reset karein
        });
    });

    // 2. Back Button par click
    if (backBtn) {
        backBtn.addEventListener("click", () => {
            if (platformGrid) platformGrid.style.display = 'grid'; // 'grid' (ya 'block')
            if (accordionContainer) accordionContainer.style.display = 'none';

            // Tamam platform accordions ko chupa dein
            $$('.category-accordion').forEach(acc => {
                acc.style.display = 'none';
            });
            
            if(searchInput) searchInput.value = ''; // Search reset karein
        });
    }


    // --- Purana Accordion Logic (ab Sub-Categories ke liye) ---
    $$(".category-header").forEach(header => {
        header.addEventListener("click", () => {
            const isActive = header.classList.contains("active");
            // Clicked category ke andar ka service list
            const list = $('#category-' + header.dataset.category);
            
            // Pehle sab ko band karein (sirf is accordion ke andar)
            const parentAccordion = header.closest('.category-accordion');
            if (parentAccordion) {
                parentAccordion.querySelectorAll(".category-header").forEach(h => h.classList.remove("active"));
                parentAccordion.querySelectorAll(".service-list").forEach(l => l.style.display = "none");
            }
            
            // Agar active nahi tha, to isay kholein
            if (!isActive) {
                header.classList.add("active");
                if (list) {
                    list.style.display = "block";
                }
            }
        });
    });

    // --- Search Logic (Updated) ---
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const query = e.target.value.toLowerCase();

            // Agar user search kar raha hai, toh Cards ko chupayein aur List dikhayein
            if (query.length > 0) {
                if (platformGrid) platformGrid.style.display = 'none';
                if (accordionContainer) accordionContainer.style.display = 'block';
                // Tamam accordions dikhayein
                $$('.category-accordion').forEach(acc => acc.style.display = 'block');
            } else {
                 // Agar search khali hai, toh wapas Cards par jayein
                if (platformGrid) platformGrid.style.display = 'grid';
                if (accordionContainer) accordionContainer.style.display = 'none';
                $$('.category-accordion').forEach(acc => acc.style.display = 'none');
            }

            // Ab search ke mutabiq services filter karein
            $$(".category-group").forEach(category => {
                let categoryVisible = false;
                
                category.querySelectorAll(".service-item").forEach(service => {
                    const name = service.dataset.serviceName.toLowerCase();
                    if (name.includes(query)) {
                        service.style.display = "block";
                        categoryVisible = true;
                    } else {
                        service.style.display = "none";
                    }
                });
                
                // Agar service visible hai, toh uski category bhi visible karein
                if (categoryVisible) {
                    category.style.display = "block";
                    // Accordion list ko bhi khol dein
                    category.querySelector('.service-list').style.display = 'block';
                    category.querySelector('.category-header').classList.add('active');
                } else {
                    category.style.display = "none";
                }
            });
        });
    }

    // --- Modal (Popup) Logic (Yeh bilkul theek hai, koi change nahi) ---
    const modal = $('#order-modal');
    if (modal) {
        const modalForm = $('#modal-order-form');
        const closeBtn = $('#modal-close-btn');
        const modalLink = $('#modal-link');
        const modalQuantity = $('#modal-quantity');
        const modalMinMaxMsg = $('#modal-min-max-msg');
        const modalTotalCharge = $('#modal-total-charge');
        const linkDetector = $('#link-detector-msg');
        const chaChingSound = $('#cha-ching-sound');
        
        const modalServiceDesc = $('#modal-service-desc');
        const modalServiceStats = $('#modal-service-stats');
        
        let currentService = null;

        // Service par click kar ke modal kholein
        $$(".service-item").forEach(item => {
            item.addEventListener("click", () => {
                const serviceId = item.dataset.serviceId;
                currentService = allServicesData[serviceId];
                
                if (!currentService) return;

                $('#modal-service-name').innerText = currentService.name;
                $('#modal-service-id').value = serviceId;
                
                // 1. Description ko alag box mein daalein
                modalServiceDesc.innerHTML = `<p>${currentService.desc}</p>`;
                
                // 2. Stats (Time, Refill, Cancel) ko naye box mein daalein
                const refillText = currentService.has_refill ? 'Available' : 'Not Available';
                const refillClass = currentService.has_refill ? 'yes' : 'no';
                const cancelText = currentService.has_cancel ? 'Available' : 'Not Available';
                const cancelClass = currentService.has_cancel ? 'yes' : 'no';

                // --- BADLAAO: Wapas original text par aagaye ---
                modalServiceStats.innerHTML = `
                    <div class="stat-item">
                        <div class="stat-icon stat-icon-time">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        </div>
                        <div class="stat-info">
                            <strong>Average Time</strong>
                            <span>${currentService.avg_time}</span>
                        </div>
                    </div>
                    
                    <div class="stat-item">
                        <div class="stat-icon stat-icon-refill ${refillClass}">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        </div>
                        <div class="stat-info">
                            <strong>Refill</strong>
                            <span class="${refillClass}">${refillText}</span>
                        </div>
                    </div>
                    
                    <div class="stat-item">
                        <div class="stat-icon stat-icon-cancel ${cancelClass}">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                        </div>
                        <div class="stat-info">
                            <strong>Cancel</strong>
                            <span class="${cancelClass}">${cancelText}</span>
                        </div>
                    </div>
                `;
                
                modalMinMaxMsg.innerText = `Min: ${currentService.min} / Max: ${currentService.max}`;
                
                // Form reset karein
                modalLink.value = '';
                modalQuantity.value = '';
                modalTotalCharge.innerText = 'PKR 0.00';
                linkDetector.innerText = '';
                modalForm.querySelector('.btn-app-primary').disabled = true;

                if(chaChingSound) {
                     chaChingSound.currentTime = 0; 
                     chaChingSound.play().catch(e => console.log("Audio play failed"));
                }
                
                modal.classList.add("active");
                modalQuantity.focus();
            });
        });
        
        // Modal band karein
        closeBtn.addEventListener("click", () => modal.classList.remove("active"));
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.classList.remove("active");
        });

        // Link Detector
        modalLink.addEventListener("input", (e) => {
            const link = e.target.value.toLowerCase();
            const detector = linkDetector; 
            if (link.includes("instagram.com")) {
                detector.innerText = "✅ Instagram Link Detected";
            } else if (link.includes("tiktok.com")) {
                detector.innerText = "✅ TikTok Link Detected";
            } else if (link.includes("youtube.com") || link.includes("youtu.be")) {
                detector.innerText = "✅ YouTube Link Detected";
            } else if (link.length > 10) {
                 detector.innerText = "⚠️ Link type not recognized";
            } else {
                detector.innerText = "";
            }
        });

        // Live Price Calculator
        modalQuantity.addEventListener("input", (e) => {
            if (!currentService) return;
            const quantity = parseInt(e.target.value) || 0;
            const ratePer1000 = currentService.rate;
            const totalCharge = (quantity / 1000) * ratePer1000;
            
            modalTotalCharge.innerText = `PKR ${totalCharge.toFixed(4)}`;

            const min = currentService.min;
            const max = currentService.max;
            const placeOrderBtn = modalForm.querySelector('.btn-app-primary');
            
            if (quantity < min || quantity > max || quantity === 0) {
                placeOrderBtn.disabled = true;
                modalMinMaxMsg.style.color = 'red';
            } else {
                placeOrderBtn.disabled = false;
                modalMinMaxMsg.style.color = 'var(--app-text-muted)';
            }
        });
    } // End SMM Modal Logic
});