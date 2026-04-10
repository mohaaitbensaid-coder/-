document.addEventListener('DOMContentLoaded', () => {
    const WHATSAPP_NUMBER = '212635939690';
    // --- Toast System ---
    const toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    document.body.appendChild(toastContainer);

    window.showToast = function(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        if (type === 'warning') icon = 'fa-exclamation-triangle';

        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Auto-remove after 4 seconds
        setTimeout(() => {
            toast.classList.add('hide');
            setTimeout(() => {
                toast.remove();
            }, 500);
        }, 4000);
    };

    // --- Auth Management ---
    async function updateAuthUI(user) {
        const userIcon = document.querySelector('.user-icon');
        const navIcons = document.querySelector('.nav-icons');
        
        if (!userIcon || !navIcons) return;

        if (user) {
            // User is logged in
            userIcon.innerHTML = `<i class="fas fa-user-check"></i>`;
            userIcon.title = `حسابي (${user.email})`;
            
            // Add Logout Button if not exists
            if (!document.getElementById('logout-btn')) {
                const logoutBtn = document.createElement('a');
                logoutBtn.id = 'logout-btn';
                logoutBtn.href = '#';
                logoutBtn.className = 'user-icon';
                logoutBtn.title = 'تسجيل الخروج';
                logoutBtn.style.color = '#ff3b30';
                logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i>';
                logoutBtn.onclick = async (e) => {
                    e.preventDefault();
                    await window.supabaseClient.auth.signOut();
                    window.location.reload();
                };
                navIcons.insertBefore(logoutBtn, userIcon.nextSibling);
            }
        } else {
            // User is logged out
            userIcon.innerHTML = `<i class="fas fa-user-circle"></i>`;
            userIcon.title = 'حسابي / الإدارة';
            userIcon.href = 'login.html';
            
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) logoutBtn.remove();
        }
    }

    if (window.supabaseClient) {
        // Initial check
        window.supabaseClient.auth.getUser().then(({ data: { user } }) => {
            updateAuthUI(user);
        });

        // Listen for changes
        window.supabaseClient.auth.onAuthStateChange((event, session) => {
            updateAuthUI(session ? session.user : null);
        });
    }

    // --- Check for Order Success ---
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('order_success') === 'true' && window.showToast) {
        window.showToast('تم استقبال طلبك بنجاح! شكراً لتسوقك من مفتاح السعادة ✨');
        // Clean up URL without refreshing
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // --- Custom Confirm Modal ---
    window.showConfirm = function(message) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'confirm-modal-overlay active';
            overlay.innerHTML = `
                <div class="confirm-modal">
                    <h4>${message}</h4>
                    <div class="confirm-modal-btns">
                        <button class="btn btn-primary" id="confirm-yes" style="background: #ff3b30;">نعم، متأكد</button>
                        <button class="btn btn-outline" id="confirm-no" style="border-color: #e5e7eb; color: var(--dark-color);">إلغاء</button>
                    </div>
                </div>
            `;
            document.body.appendChild(overlay);

            overlay.querySelector('#confirm-yes').addEventListener('click', () => {
                overlay.remove();
                resolve(true);
            });
            overlay.querySelector('#confirm-no').addEventListener('click', () => {
                overlay.remove();
                resolve(false);
            });
        });
    };

    // 2. Cart Logic with LocalStorage
    const addButtons = document.querySelectorAll('.add-to-cart');
    const cartCountElements = document.querySelectorAll('.cart-count');
    
    // Initialize Cart
    let cart = JSON.parse(localStorage.getItem('miftah_saada_cart')) || [];
    
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElements.forEach(el => {
            el.textContent = totalItems;
            el.style.transform = 'scale(1.2)';
            setTimeout(() => { el.style.transform = 'scale(1)'; }, 200);
        });
    }
    
    // Initial count on page load
    updateCartCount();

    // 3. Dynamic Cart Page Rendering & Quantity Controls
    const cartContainer = document.querySelector('.cart-items');
    
    function renderCartPage() {
        if (!cartContainer) return; // Only run on cart.html
        
        if (cart.length === 0) {
            cartContainer.innerHTML = '<div style="text-align:center; padding:50px;"><h3 style="color:var(--gray); margin-bottom:20px;">السلة فارغة حالياً</h3><a href="shop.html" class="btn btn-primary">تصفح المتجر</a></div>';
            updateCartTotals();
            return;
        }

        let html = '';
        cart.forEach((item, index) => {
            html += `
                <div class="cart-item" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; padding: 20px; border-bottom: 1px solid var(--border-color); gap: 20px;" data-index="${index}">
                    <div style="display: flex; align-items: center; gap: 20px; flex: 1; min-width: 250px;">
                        <img src="${item.image || 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=200'}" alt="${item.name}" style="width: 100px; height: 100px; object-fit: contain; background: var(--light-color); border-radius: 15px; padding: 10px;">
                        <div>
                            <span class="category" style="color: var(--primary-color); font-size: 0.85rem; font-weight: bold; background: rgba(11, 111, 251, 0.1); padding: 3px 10px; border-radius: 10px;">${item.brand || 'منتج'}</span>
                            <h3 style="margin-top: 5px; font-size: 1.1rem; color: var(--dark-color);" dir="ltr" align="right">${item.name}</h3>
                        </div>
                    </div>
                    
                    <div class="item-price" style="font-weight: 800; font-size: 1.2rem; color: var(--dark-color);">
                        ${(item.price || 0).toLocaleString('en-US')} درهم
                    </div>
                    
                    <div class="qty-control" style="background: var(--light-color); border-radius: 12px; padding: 5px 10px; display: flex; align-items: center; border: 1px solid #e9ecef;">
                        <button class="qty-increase" style="background: transparent; border: none; font-size: 20px; cursor: pointer; color: var(--dark-color); padding: 5px 10px;">+</button>
                        <input type="number" value="${item.quantity}" min="1" readonly style="width: 40px; text-align: center; border: none; background: transparent; font-weight: bold; font-size: 16px;">
                        <button class="qty-decrease" style="background: transparent; border: none; font-size: 20px; cursor: pointer; color: var(--dark-color); padding: 5px 10px;">-</button>
                    </div>
                    
                    <div class="item-total" style="font-weight: 800; font-size: 1.2rem; color: var(--primary-color);">
                        ${((item.price || 0) * item.quantity).toLocaleString('en-US')} درهم
                    </div>
                    
                    <button class="btn btn-outline remove-item" style="border-color: #ff3b30; color: #ff3b30; padding: 10px 15px; border-radius: 10px;" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        
        cartContainer.innerHTML = html;
        updateCartTotals();
    }

    function updateCartTotals() {
        let grandTotal = 0;
        
        // Sum total from localStorage directly to be 100% accurate
        cart.forEach(item => {
            grandTotal += (item.price || 0) * item.quantity;
        });

        // Update DOM if it exists
        const summaryTotalEl = document.querySelector('.cart-summary .current');
        if(summaryTotalEl) {
             summaryTotalEl.textContent = grandTotal.toLocaleString('en-US') + ' درهم';
        }

        // Keep DOM item-totals in sync
        const cartItemsDOM = document.querySelectorAll('.cart-item');
        cartItemsDOM.forEach((itemNode, index) => {
            const itemObj = cart[index];
            const totalEl = itemNode.querySelector('.item-total');
            if (totalEl && itemObj) {
                totalEl.textContent = (itemObj.price * itemObj.quantity).toLocaleString('en-US') + ' درهم';
            }
        });
        
        updateCartCount(); // Reflect changes in header bubble
    }

    // Event Delegation for dynamically rendered buttons (Quantity / Trash)
    document.addEventListener('click', (e) => {
        // Decrease
        if (e.target.closest('.qty-decrease')) {
            const btn = e.target.closest('.qty-decrease');
            const input = btn.closest('.qty-control').querySelector('input');
            if (input && parseInt(input.value) > 1) {
                input.value = parseInt(input.value) - 1;
                
                // If in Cart Page, sync with cart array
                const cartItemNode = btn.closest('.cart-item');
                if (cartItemNode) {
                    const idx = cartItemNode.getAttribute('data-index');
                    cart[idx].quantity = parseInt(input.value);
                    localStorage.setItem('miftah_saada_cart', JSON.stringify(cart));
                }
                updateCartTotals();
            }
        }
        
        // Increase
        if (e.target.closest('.qty-increase')) {
            const btn = e.target.closest('.qty-increase');
            const input = btn.closest('.qty-control').querySelector('input');
            if (input) {
                input.value = parseInt(input.value) + 1;
                
                // If in Cart Page, sync with cart array
                const cartItemNode = btn.closest('.cart-item');
                if (cartItemNode) {
                    const idx = cartItemNode.getAttribute('data-index');
                    cart[idx].quantity = parseInt(input.value);
                    localStorage.setItem('miftah_saada_cart', JSON.stringify(cart));
                }
                updateCartTotals();
            }
        }

        // 3. Add to Cart (Event Delegation)
        if (e.target.closest('.add-to-cart')) {
            const btn = e.target.closest('.add-to-cart');
            
            // Prefer data attributes (new system) over DOM scraping (old systems/static pages)
            let productName = btn.getAttribute('data-name');
            let productPrice = parseInt(btn.getAttribute('data-price')) || 0;
            let productSrc = btn.getAttribute('data-img');
            let productBrand = "متنوع";

            const card = btn.closest('.product-card') || btn.closest('.product-details-container');
            
            if (!productName && card) {
                // Fallback for static elements or old pages
                const nameEl = card.querySelector('.product-info h3, .product-meta h1, h3 a, h1');
                if (nameEl) {
                    productName = nameEl.textContent.replace('مرر يميناً ويساراً للتنقل بين الصور', '').trim();
                }

                const brandEl = card.querySelector('.category');
                if (brandEl) productBrand = brandEl.textContent.trim();

                const priceEl = card.querySelector('.current');
                if (priceEl) productPrice = parseInt(priceEl.textContent.replace(/\D/g, ''));

                const imgEl = card.querySelector('img');
                if (imgEl) productSrc = imgEl.src;
            }

            if (!productName) return; // safety stop

            const existingItem = cart.find(item => item.name === productName);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({ 
                    name: productName, 
                    brand: productBrand, 
                    price: productPrice, 
                    image: productSrc || 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=200', 
                    quantity: 1 
                });
            }

            localStorage.setItem('miftah_saada_cart', JSON.stringify(cart));
            updateCartCount();
            if (window.showToast) {
                window.showToast(`تم إضافة "${productName}" إلى السلة بنجاح!`);
            }
        }

        // Trash
        if (e.target.closest('.remove-item')) {
            const cartItemNode = e.target.closest('.cart-item');
            if (cartItemNode) {
                const idx = cartItemNode.getAttribute('data-index');
                cart.splice(idx, 1);
                localStorage.setItem('miftah_saada_cart', JSON.stringify(cart));
                renderCartPage(); // Re-render to update indices
            }
        }

        // 6. Dynamic Product Page Injection
        // Intercept clicks on links going to product.html
        const productLink = e.target.closest('a[href="product.html"]');
        if (productLink && !window.location.href.includes('product.html')) {
            const card = productLink.closest('.product-card');
            if (card) {
                e.preventDefault();
                const nameEl = card.querySelector('.product-info h3, .product-meta h1, h3 a, h1');
                const brandEl = card.querySelector('.category');
                const priceEl = card.querySelector('.current');
                const imgEl = card.querySelector('img');
                const categoryType = card.getAttribute('data-category') || 'smartphone';

                const productData = {
                    name: nameEl ? nameEl.textContent.replace('مرر يميناً ويساراً للتنقل بين الصور', '').trim() : "منتج",
                    brand: brandEl ? brandEl.textContent.trim() : "ماركة",
                    price: priceEl ? parseInt(priceEl.textContent.replace(/\D/g, '')) : 0,
                    image: imgEl ? imgEl.src : "",
                    type: categoryType
                };
                
                // Override with custom details if it is a custom product
                const customProducts = JSON.parse(localStorage.getItem('miftah_custom_products')) || [];
                const exactCustomMatch = customProducts.find(p => p.name === productData.name);
                if(exactCustomMatch) {
                    productData.isCustom = true;
                    // Do NOT attach mediaUrls or big Base64 strings here to prevent QuotaExceededError!
                }

                try {
                    localStorage.setItem('miftah_saada_active_product', JSON.stringify(productData));
                } catch (err) {
                    // Fallback to minimal data if Quota Exceeded due to base64 image
                    productData.image = "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=800";
                    delete productData.mediaUrls;
                    localStorage.setItem('miftah_saada_active_product', JSON.stringify(productData));
                }
                
                window.location.href = 'product.html';
            }
        }
    });

    // Initial render call for cart.html
    renderCartPage();

    function renderActiveProductDetails() {
        if (!window.location.href.includes('product.html')) return;
        const savedData = localStorage.getItem('miftah_saada_active_product');
        if (!savedData) return; // if absent, keep the default mockup

        try {
            let product = JSON.parse(savedData);

            // Fetch rich details dynamically to avoid localStorage quota issues
            if (product.isCustom) {
                const customProducts = JSON.parse(localStorage.getItem('miftah_custom_products')) || [];
                const exactCustomMatch = customProducts.find(p => p.name === product.name);
                if (exactCustomMatch) {
                    product.customDesc = exactCustomMatch.desc;
                    product.customSpecs = exactCustomMatch.specs;
                    product.image = exactCustomMatch.imgUrl || product.image;
                    product.mediaUrls = exactCustomMatch.mediaUrls;
                    product.videoUrl = exactCustomMatch.videoUrl;
                    product.stock = exactCustomMatch.stock;
                    product.price = parseInt(exactCustomMatch.price) || product.price;
                }
            }
            
            const titleEl = document.querySelector('.product-meta h1');
            const categoryEl = document.querySelector('.product-meta .category');
            const priceEl = document.querySelector('.product-meta .current');
            const imageEl = document.querySelector('.product-gallery img');

            if(titleEl) {
                titleEl.textContent = product.name;
                document.title = "مفتاح السعادة | " + (product.name || "تفاصيل المنتج");
            }
            if(categoryEl) categoryEl.textContent = product.brand;
            if(priceEl) priceEl.textContent = (parseInt(product.price)||0).toLocaleString('en-US') + ' درهم';
            
            const galleryContainer = document.querySelector('.product-gallery');
            if(galleryContainer) {
                let media = [];
                if (product.mediaUrls && product.mediaUrls.length > 0) {
                    media = product.mediaUrls;
                } else if (product.imgUrl) {
                    media = [{type: 'image', url: product.imgUrl}];
                } else {
                    media = [{type: 'image', url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=800'}];
                }

                if (product.videoUrl && !media.find(m => m.url === product.videoUrl)) {
                    media.push({type: 'video', url: product.videoUrl});
                }

                let sliderHtml = `<div style="display: flex; flex-direction: column; width: 100%; position: relative;">`;
                
                const scrollerId = 'slider-' + Math.floor(Math.random() * 10000);

                if (media.length > 1) {
                    sliderHtml += `
                        <button onclick="document.getElementById('${scrollerId}').scrollBy({left: -350, behavior: 'smooth'})" style="position: absolute; left: 10px; top: 45%; transform: translateY(-50%); background: rgba(0,0,0,0.6); color: white; border: none; width: 45px; height: 45px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 10; font-size: 1.2rem; box-shadow: 0 4px 10px rgba(0,0,0,0.2); transition: 0.3s;" onmouseover="this.style.background='var(--primary-color, #0b6ffb)'" onmouseout="this.style.background='rgba(0,0,0,0.6)'"><i class="fas fa-chevron-left"></i></button>
                        <button onclick="document.getElementById('${scrollerId}').scrollBy({left: 350, behavior: 'smooth'})" style="position: absolute; right: 10px; top: 45%; transform: translateY(-50%); background: rgba(0,0,0,0.6); color: white; border: none; width: 45px; height: 45px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 10; font-size: 1.2rem; box-shadow: 0 4px 10px rgba(0,0,0,0.2); transition: 0.3s;" onmouseover="this.style.background='var(--primary-color, #0b6ffb)'" onmouseout="this.style.background='rgba(0,0,0,0.6)'"><i class="fas fa-chevron-right"></i></button>
                    `;
                }

                sliderHtml += `<div id="${scrollerId}" class="hide-scrollbar" style="display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 0; padding-bottom: 5px; width: 100%; align-items: center; -webkit-overflow-scrolling: touch; scroll-behavior: smooth;">`;
                
                media.forEach((m, idx) => {
                    sliderHtml += `<div style="scroll-snap-align: center; flex: 0 0 100%; display: flex; justify-content: center; width: 100%; padding: 10px;">`;
                    if (m.type === 'video') {
                        let embedUrl = m.url;
                        if(embedUrl.includes('youtube.com/watch?v=')) {
                            let vidParam = new URLSearchParams(embedUrl.substring(embedUrl.indexOf('?'))).get('v');
                            embedUrl = 'https://www.youtube.com/embed/' + vidParam;
                        } else if(embedUrl.includes('youtu.be/')) {
                            embedUrl = embedUrl.replace('youtu.be/', 'youtube.com/embed/');
                        }
                        sliderHtml += `<iframe src="${embedUrl}" style="width: 100%; aspect-ratio: 16/9; max-width: 500px; border-radius: 15px; border: none; box-shadow: 0 10px 30px rgba(0,0,0,0.08);" allowfullscreen></iframe>`;
                    } else {
                        sliderHtml += `<img src="${m.url}" alt="${product.name} - صورة ${idx+1}" style="max-height: 400px; width: 100%; max-width: 500px; object-fit: contain; filter: drop-shadow(0 15px 25px rgba(0,0,0,0.08)); border-radius: 15px;">`;
                    }
                    sliderHtml += `</div>`;
                });
                
                sliderHtml += `</div>`;
                
                if (media.length > 1) {
                    sliderHtml += `<div style="display: flex; justify-content: center; gap: 8px; margin-top: 10px;">`;
                    media.forEach((_, idx) => {
                        sliderHtml += `<span style="width: 10px; height: 10px; background: ${idx===0 ? 'var(--primary-color, #0b6ffb)' : '#e5e7eb'}; border-radius: 50%; display: inline-block; transition: 0.3s;"></span>`;
                    });
                    sliderHtml += `</div><p style="text-align:center; color:var(--gray); font-size:0.85rem; margin-top:8px;">مرر يميناً ويساراً للتنقل بين الصور <i class="fas fa-arrows-alt-h" style="margin-right:5px;"></i></p>`;
                }
                
                sliderHtml += `</div>`;
                // Inject custom style to hide scrollbar
                sliderHtml += `<style>.hide-scrollbar::-webkit-scrollbar { display: none; } .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }</style>`;
                
                galleryContainer.innerHTML = sliderHtml;
            }

            const inStockEl = document.querySelector('.product-meta .in-stock');
            if (inStockEl && product.stock !== undefined) {
                const stockNum = parseInt(product.stock);
                if (stockNum <= 0) {
                    inStockEl.style.color = '#dc2626';
                    inStockEl.style.background = 'rgba(220, 38, 38, 0.1)';
                    inStockEl.innerHTML = `<i class="fas fa-times-circle"></i> غير متوفر حالياً (نفدت الكمية)`;
                    
                    const addToCartBtn = document.querySelector('.add-to-cart');
                    if(addToCartBtn) {
                        addToCartBtn.disabled = true;
                        addToCartBtn.style.opacity = '0.5';
                        addToCartBtn.style.cursor = 'not-allowed';
                        addToCartBtn.innerHTML = '<i class="fas fa-ban" style="margin-left: 10px;"></i> نفدت الكمية';
                    }
                } else if (stockNum <= 5) {
                    inStockEl.style.color = '#f59e0b';
                    inStockEl.style.background = 'rgba(245, 158, 11, 0.1)';
                    inStockEl.innerHTML = `<i class="fas fa-exclamation-circle"></i> متوفر كمية محدودة (${stockNum} فقط)`;
                } else {
                    inStockEl.style.color = '#28a745';
                    inStockEl.style.background = 'rgba(40, 167, 69, 0.1)';
                    inStockEl.innerHTML = `<i class="fas fa-check-circle"></i> متوفر في المخزون`;
                }
            }

            // Generate Specs based on Category Type
            const descBox = document.querySelector('.description-box');
            const specsList = document.querySelector('.specs-list');

            if (descBox && specsList) {
                let descText = "";
                let specsHtml = "";

                if (product.type === 'smartwatch') {
                    descText = `اكتشف تقنيات المستقبل مع ساعة ${product.name}. مزودة بأحدث مستشعرات تتبع الصحة واللياقة البدنية، وتصميم أنيق يتناسب مع جميع إطلالاتك، لتصلك إشعاراتك الهامة مباشرة إلى معصمك.`;
                    specsHtml = `
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">الشاشة الحساسة</strong>
                            <span style="color: var(--gray);">دقة عالية OLED</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">مستشعرات الصحة</strong>
                            <span style="color: var(--gray);">نبضات القلب، الأكسجين، النوم</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">مقاومة الماء</strong>
                            <span style="color: var(--gray);">حتى 50 متراً (5ATM)</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; padding-bottom: 5px;">
                            <strong style="color: var(--dark-color);">عمر البطارية</strong>
                            <span style="color: var(--gray);">حتى 14 يوماً من الاستخدام</span>
                        </li>
                    `;
                } else if (product.type === 'headphone') {
                    descText = `استمتع بعزلة تامة وتجربة صوتية محيطية حقيقية مع ${product.name}. جودة صوت نقية وعزلة متقدمة للضوضاء تجعلك تعيش داخل المقطع الصوتي بكل راحة لعدة ساعات.`;
                    specsHtml = `
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">جودة الصوت</strong>
                            <span style="color: var(--gray);">صوت محيطي عالي الدقة</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">إلغاء الضوضاء</strong>
                            <span style="color: var(--gray);">نشط مدعوم بالذكاء الاصطناعي</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">نوع التوصيل</strong>
                            <span style="color: var(--gray);">بلوتوث 5.3 أحدث إصدار</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; padding-bottom: 5px;">
                            <strong style="color: var(--dark-color);">عمر البطارية</strong>
                            <span style="color: var(--gray);">حتى 30 ساعة مع العلبة</span>
                        </li>
                    `;
                } else if (product.type === 'accessory') {
                    descText = `أضف لمسة من الأناقة والاحترافية مع ${product.name}. صمم خصيصاً بمواد عالية الجودة ليضمن لك حماية مثالية واستخداماً مريحاً يزيد من عمر أجهزتك الأصلية بأداء ثابت.`;
                    specsHtml = `
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">نوع الملحق</strong>
                            <span style="color: var(--gray);">أصلي ومعتمد</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">مادة الصنع</strong>
                            <span style="color: var(--gray);">مواد ممتازة مضادة للتلف</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">التوافق</strong>
                            <span style="color: var(--gray);">متوافق مع أجهزة ${product.brand}</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; padding-bottom: 5px;">
                            <strong style="color: var(--dark-color);">الضمان</strong>
                            <span style="color: var(--gray);">ضمان لمدة سنة واحدة</span>
                        </li>
                    `;
                } else {
                    // smartphone fallback
                    descText = `اكتشف القوة الحقيقية المذهلة مع هاتف ${product.name}. تصميم عصري بشاشة احترافية وكاميرا قوية تلتقط أدق التفاصيل لتعيش تجربة مشاهدة وأداء لا مثيل لها أينما كنت.`;
                    specsHtml = `
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">الرام (RAM)</strong>
                            <span style="color: var(--gray);">تصل إلى 12 جيجابايت</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">الذاكرة الداخلية</strong>
                            <span style="color: var(--gray);">تبدأ من 256 جيجابايت</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                            <strong style="color: var(--dark-color);">دقة الكاميرا</strong>
                            <span style="color: var(--gray);">نظام تصوير عالي الدقة</span>
                        </li>
                        <li style="display: flex; justify-content: space-between; padding-bottom: 5px;">
                            <strong style="color: var(--dark-color);">سعة البطارية</strong>
                            <span style="color: var(--gray);">بطارية تدوم أكثر من يوم بامتياز</span>
                        </li>
                    `;
                }

                if (product.customDesc) {
                    descText = product.customDesc;
                }
                descBox.querySelector('p').textContent = descText;

                if (product.customSpecs) {
                    try {
                        let parsedSpecs = JSON.parse(product.customSpecs);
                        if (Array.isArray(parsedSpecs)) {
                            specsHtml = '';
                            parsedSpecs.forEach(spec => {
                                if(spec.key || spec.val) {
                                    specsHtml += `
                                    <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                                        <strong style="color: var(--dark-color);">${spec.key || ''}</strong>
                                        <span style="color: var(--gray);">${spec.val || ''}</span>
                                    </li>
                                    `;
                                }
                            });
                        }
                    } catch(e) {
                        // Fallback: Turn old custom specs (comma separated) into list items
                        let specsLines = product.customSpecs.split(',').filter(x => x.trim() !== '');
                        if(specsLines.length > 0) {
                            specsHtml = '';
                            specsLines.forEach(line => {
                                specsHtml += `
                                <li style="display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px dashed #ced4da; padding-bottom: 10px;">
                                    <span style="color: var(--dark-color); font-weight: bold; width: 100%;"><i class="fas fa-check" style="color: var(--primary); margin-left: 5px;"></i> ${line.trim()}</span>
                                </li>
                                `;
                            });
                        }
                    }
                }
                specsList.innerHTML = specsHtml;
            }

        } catch (err) {
            console.error("Error setting active product");
        }
    }
    renderActiveProductDetails();

    // 4. Form Submissions Logic (Checkout and Contact)
    const checkoutForm = document.querySelector('.checkout-form form, form.checkout-form');
    if (checkoutForm && window.location.href.includes('checkout.html')) {
        checkoutForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const nameEl = document.getElementById('name');
            const phoneEl = document.getElementById('phone');
            const addressEl = document.getElementById('address');
            
            let cart = JSON.parse(localStorage.getItem('miftah_saada_cart')) || [];
            if(cart.length === 0) {
                showToast("عفواً، سلة مشترياتك فارغة!", "warning");
                return;
            }
            
            let total = 0;
            cart.forEach(item => total += (item.price || 0) * item.quantity);
            
            const newOrder = {
                order_id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
                customer_name: nameEl ? nameEl.value : 'مجهول',
                customer_phone: phoneEl ? phoneEl.value : '',
                customer_address: addressEl ? addressEl.value : '',
                items: cart,
                total_amount: total,
                status: 'pending',
                customer_id: null // Will be filled if logged in
            };

            // Link to auth user if exists
            if (window.supabaseClient) {
                const { data: { user } } = await window.supabaseClient.auth.getUser();
                if (user) {
                    newOrder.customer_id = user.id;
                    // Optional: use user metadata if fields are empty
                    if (!newOrder.customer_name && user.user_metadata.full_name) {
                        newOrder.customer_name = user.user_metadata.full_name;
                    }
                }
            }
            
            // Save to Supabase
            if (window.supabaseClient) {
                const { error } = await window.supabaseClient.from('orders').insert([newOrder]);
                if (error) {
                    console.error("Error saving order:", error);
                    showToast("حدث خطأ أثناء حفظ الطلب، يرجى المحاولة لاحقاً.", "error");
                    return;
                }
            }
            
            showToast('شكراً لك! تم تسجيل طلبك بنجاح وقبوله.');
            
            // Generate WhatsApp Link
            sendOrderToWhatsApp({
                id: newOrder.order_id,
                name: newOrder.customer_name,
                phone: newOrder.customer_phone,
                address: newOrder.customer_address,
                cart: cart,
                total: total,
                date: new Date().toLocaleDateString('ar-MA')
            });

            localStorage.removeItem('miftah_saada_cart'); // Empty cart after checkout
            
            // Redirect to Home Page with success flag (Option 3)
            setTimeout(() => {
                window.location.href = 'index.html?order_success=true';
            }, 1000); // Shorter delay since we show toast on home page
        });
    }

    // Function to Send Order to WhatsApp
    function sendOrderToWhatsApp(order) {
        let message = `*طلب جديد من متجر مفتاح السعادة*%0A%0A`;
        message += `*رقم الطلب:* ${order.id}%0A`;
        message += `*الاسم:* ${order.name}%0A`;
        message += `*الهاتف:* ${order.phone}%0A`;
        message += `*العنوان:* ${order.address}%0A%0A`;
        message += `*المنتجات:*%0A`;
        
        order.cart.forEach(item => {
            message += `- ${item.name} (الكمية: ${item.quantity}) - ${item.price} درهم%0A`;
        });
        
        message += `%0A*الإجمالي:* ${order.total} درهم%0A`;
        message += `*التاريخ:* ${order.date}%0A%0A`;
        message += `_شكراً لتسوقكم من مفتاح السعادة!_`;

        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
        window.open(waUrl, '_blank');
    }

    const contactForm = document.querySelector('.contact-grid form');
    if (contactForm && window.location.href.includes('contact.html')) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const nameEl = document.getElementById('name');
            const emailEl = document.getElementById('email');
            const msgEl = document.getElementById('message');
            
            const newMsg = {
                sender_name: nameEl ? nameEl.value : 'مجهول',
                sender_email: emailEl ? emailEl.value : '',
                message_body: msgEl ? msgEl.value : '',
                status: 'unread'
            };
            
            // Save to Supabase
            if (window.supabaseClient) {
                const { error } = await window.supabaseClient.from('messages').insert([newMsg]);
                if (error) {
                    console.error("Error saving message:", error);
                    showToast("حدث خطأ أثناء إرسال الرسالة.", "error");
                    return;
                }
            }
            
            if (window.showToast) {
                window.showToast('تم إرسال رسالتك بنجاح! فريق الدعم سيتواصل معك قريباً.');
            }
            contactForm.reset();
        });
    }

    // 5. Render Products from Supabase
    async function renderGlobalProducts() {
        if (!window.supabaseClient) return;

        const productsGrids = document.querySelectorAll('.products-grid');
        if (productsGrids.length === 0) return;

        const { data: cloudProducts, error } = await window.supabaseClient.from('products').select('*');
        
        if (error) {
            console.error("Error fetching global products:", error);
            productsGrids.forEach(grid => grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; padding: 20px;">عذراً، فشل تحميل المنتجات.</p>');
            return;
        }

        if (cloudProducts && cloudProducts.length > 0) {
            // Clear spinners
            productsGrids.forEach(grid => grid.innerHTML = '');

            cloudProducts.reverse().forEach(prod => { // latest first
                const priceNum = parseInt(prod.price) || 0;
                
                // Read the main thumbnail
                let thumbUrl = prod.media_urls && prod.media_urls.length > 0 ? prod.media_urls[0].url : 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=400';

                const cardHTML = `
                    <div class="product-card" data-category="${prod.category || 'smartphone'}" data-brand="${prod.brand || 'other'}" data-price="${priceNum}">
                        <div class="badge new" style="z-index: 10; background: #10b981;">جديد!</div>
                        <div class="product-img">
                            <a href="product.html?id=${prod.id}"><img src="${thumbUrl}" alt="${prod.name}" style="object-fit: cover; aspect-ratio: 1/1;"></a>
                        </div>
                        <div class="product-info">
                            <span class="category">${prod.brand || 'منتج'}</span>
                            <h3><a href="product.html?id=${prod.id}">${prod.name}</a></h3>
                            <div class="price">
                                <span class="current" style="color: var(--dark-color); font-weight: 800;">${priceNum.toLocaleString('en-US')} درهم</span>
                            </div>
                            <button class="btn btn-outline w-100 add-to-cart" style="border-radius: 10px; padding: 12px;" 
                                data-id="${prod.id}" 
                                data-name="${prod.name}" 
                                data-price="${priceNum}" 
                                data-img="${thumbUrl}">
                                <i class="fas fa-shopping-cart" style="margin-left: 5px;"></i> أضف إلى السلة
                            </button>
                        </div>
                    </div>
                `;
                productsGrids.forEach(grid => grid.insertAdjacentHTML('afterbegin', cardHTML));
            });
            
            // Re-apply filters if on shop page
            if (typeof applyFilters === 'function') applyFilters();
        } else {
            productsGrids.forEach(grid => grid.innerHTML = '<p style="text-align:center; grid-column: 1/-1; padding: 50px; color: var(--gray);">لا توجد منتجات معروضة حالياً.</p>');
        }
    }
    renderGlobalProducts();

    // 6. Product Filtering Logic
    const categoryFilters = document.querySelectorAll('.filter-category');
    const brandFilters = document.querySelectorAll('.filter-brand');
    const priceSlider = document.getElementById('price-slider');
    const priceDisplay = document.getElementById('price-display');
    const shopSearch = document.getElementById('shop-search');
    const shopSort = document.getElementById('shop-sort');
    const resultsCountEl = document.querySelector('.results-count');

    function applyFilters() {
        const grid = document.querySelector('.products-grid');
        const productCards = Array.from(grid.querySelectorAll('.product-card'));
        if (productCards.length === 0) return;

        const activeCategories = Array.from(categoryFilters).filter(cb => cb.checked).map(cb => cb.value);
        const activeBrands = Array.from(brandFilters).filter(cb => cb.checked).map(cb => cb.value);
        const maxPrice = parseInt(priceSlider ? priceSlider.value : 999999);
        const searchText = shopSearch ? shopSearch.value.toLowerCase().trim() : '';
        const sortMode = shopSort ? shopSort.value : 'newest';

        let visibleCount = 0;
        productCards.forEach(card => {
            const category = card.getAttribute('data-category');
            const brand = card.getAttribute('data-brand');
            const price = parseInt(card.getAttribute('data-price') || 0);
            const name = card.querySelector('h3').textContent.toLowerCase();

            let categoryMatch = activeCategories.length === 0 || activeCategories.includes(category);
            let brandMatch = activeBrands.length === 0 || activeBrands.includes(brand);
            let priceMatch = price <= maxPrice;
            let searchMatch = name.includes(searchText);

            if (categoryMatch && brandMatch && priceMatch && searchMatch) {
                card.style.display = 'block';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Update results count
        if (resultsCountEl) {
            resultsCountEl.textContent = `إظهار ${visibleCount} نتيجة`;
            resultsCountEl.style.display = 'block';
        }

        // Sorting Logic
        const visibleCards = productCards.filter(card => card.style.display !== 'none');
        
        if (sortMode === 'price-asc') {
            visibleCards.sort((a, b) => parseInt(a.getAttribute('data-price')) - parseInt(b.getAttribute('data-price')));
        } else if (sortMode === 'price-desc') {
            visibleCards.sort((a, b) => parseInt(b.getAttribute('data-price')) - parseInt(a.getAttribute('data-price')));
        } else if (sortMode === 'newest') {
            // Newest is effectively the original order reverse (as they are inserted at top)
            // But since we are sorting nodes, if we want absolute newest first:
            // This depends on how they were rendered. 
            // For now, if we don't have a date attribute, we just leave them.
        }

        // Re-append sorted visible cards to the grid
        visibleCards.forEach(card => grid.appendChild(card));
    }

    // Attach listeners for live filtering
    if (categoryFilters.length > 0 || brandFilters.length > 0 || priceSlider || shopSearch || shopSort) {
        categoryFilters.forEach(cb => cb.addEventListener('change', applyFilters));
        brandFilters.forEach(cb => cb.addEventListener('change', applyFilters));
        
        if (priceSlider) {
            priceSlider.addEventListener('input', (e) => {
                if(priceDisplay) priceDisplay.textContent = `${e.target.value} درهم`;
                applyFilters();
            });
        }

        if (shopSearch) {
            shopSearch.addEventListener('input', applyFilters);
        }

        if (shopSort) {
            shopSort.addEventListener('change', applyFilters);
        }
        
        // Initial filter application
        applyFilters();
    }

    // Migration removed from main.js (Moved to admin.html for one-time initialization)
});
