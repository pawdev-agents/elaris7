/* Lazy-load below-fold images (PDP + collection) */
if (!window.__elarisLazyImg) {
  window.__elarisLazyImg = true;
  const applyLazyImages = () => {
    const skip = '.gallery-main-viewport img, .product-gallery .gallery-main-viewport img, .site-logo-img, .header-logo img';
    document.querySelectorAll('img:not([loading])').forEach((img) => {
      if (img.matches(skip)) return;
      if (img.closest('.gallery-main-viewport') || img.closest('.product-gallery .gallery-thumbs')) {
        if (!img.closest('.gallery-main-viewport')) img.loading = 'lazy';
        return;
      }
      img.loading = 'lazy';
      img.decoding = 'async';
    });
    const lcp = document.querySelector('.gallery-main-viewport img, .product-gallery img');
    if (lcp) {
      lcp.loading = 'eager';
      lcp.fetchPriority = 'high';
      lcp.decoding = 'sync';
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyLazyImages);
  } else {
    applyLazyImages();
  }
}

/* PDP meet-product carousel arrow — scroll on click (all product templates) */
if (!window.__elarisMeetCarouselInit) {
  window.__elarisMeetCarouselInit = true;

  const meetCarouselStyle = document.createElement('style');
  meetCarouselStyle.id = 'elaris-meet-carousel-fix';
  meetCarouselStyle.textContent =
    '.meet-product-section .carousel-arrow{pointer-events:auto !important;cursor:pointer;z-index:12;}' +
    '.meet-product-section .carousel-arrow:hover{background:rgba(255,255,255,0.92) !important;}';
  document.head.appendChild(meetCarouselStyle);

  document.addEventListener('click', (e) => {
    const arrow = e.target.closest('.meet-product-section .carousel-arrow');
    if (!arrow) return;

    const carousel = arrow.closest('.meet-carousel-wrapper')?.querySelector('.meet-carousel');
    if (!carousel) return;

    e.preventDefault();

    const slides = Array.from(carousel.querySelectorAll('img, .meet-carousel-slide'));
    if (!slides.length) return;

    const viewEnd = carousel.scrollLeft + carousel.clientWidth;
    let targetLeft = null;

    for (const slide of slides) {
      const slideEnd = slide.offsetLeft + slide.offsetWidth;
      if (slideEnd > viewEnd + 2) {
        targetLeft = slide.offsetLeft;
        break;
      }
    }

    if (targetLeft == null) {
      carousel.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      carousel.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  });
}

/* PDP FAQ accordion — single handler (do not duplicate in product templates) */
if (!window.__elarisFaqInit) {
  window.__elarisFaqInit = true;

  const faqFixStyle = document.createElement('style');
  faqFixStyle.id = 'elaris-faq-fix';
  faqFixStyle.textContent =
    '.faq-section .faq-item.active .faq-answer{display:block !important;}' +
    '.faq-section .faq-item.active .faq-icon{transform:none !important;}' +
    '.faq-section .faq-icon{transform:none !important;}';
  document.head.appendChild(faqFixStyle);

  document.addEventListener('click', (e) => {
    const item = e.target.closest('.faq-item');
    if (!item || !item.closest('.faq-section')) return;
    if (e.target.closest('.faq-answer')) return;

    const icon = item.querySelector('.faq-icon');
    const isActive = item.classList.toggle('active');
    if (icon) {
      icon.textContent = isActive ? '-' : '+';
      icon.style.transform = 'none';
      icon.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const scrollArea = document.getElementById('product-slider') || document.getElementById('product-collection-scroll') || document.querySelector('.product-collection');
  const header = document.querySelector('.site-header');

  // Removed early return to allow header function on all pages move move moved moves move move move move move move move move move move

  // Header Scroll Functionality (Rhode-style Reveal)
  let lastScrollY = window.scrollY;
  let scrollThreshold = 100;

  window.addEventListener('scroll', () => {
    let currentScrollY = window.scrollY;

    // Background toggle at top
    if (currentScrollY > 100) {
      header.classList.add('scrolled-bg');
    } else {
      header.classList.remove('scrolled-bg');
    }

    // Show/Hide logic
    if (currentScrollY > lastScrollY && currentScrollY > scrollThreshold) {
      // Scrolling DOWN
      header.classList.add('header-hidden');
    } else if (currentScrollY < lastScrollY) {
      // Scrolling UP
      header.classList.remove('header-hidden');
    }
    
    lastScrollY = currentScrollY;
  });

  // Mobile Menu Toggle
  const menuTrigger = document.getElementById('menu-open') || document.getElementById('menu-toggle');
  const menuClose = document.getElementById('menu-close') || document.getElementById('menu-close-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuTrigger && menuClose && mobileMenu) {
    menuTrigger.addEventListener('click', () => {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden'; // prevent scroll behind
    });

    menuClose.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  }

  // Horizontal Drag to Scroll functionality (with click protection)
  let isDown = false;
  let startX;
  let scrollLeft;
  let hasMoved = false;

  if (scrollArea) {
    scrollArea.addEventListener('mousedown', (e) => {
      isDown = true;
      hasMoved = false;
      scrollArea.classList.add('active');
      startX = e.pageX - scrollArea.offsetLeft;
      scrollLeft = scrollArea.scrollLeft;
    });

    scrollArea.addEventListener('mouseleave', () => {
      isDown = false;
      scrollArea.classList.remove('active');
    });

    scrollArea.addEventListener('mouseup', (e) => {
      isDown = false;
      scrollArea.classList.remove('active');
    });

    scrollArea.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const x = e.pageX - scrollArea.offsetLeft;
      const walk = (x - startX) * 2;
      
      // If we move more than 5px, it's a drag, not a click
      if (Math.abs(x - startX) > 5) {
        hasMoved = true;
        e.preventDefault(); // prevent link clicking during drag
      }
      
      scrollArea.scrollLeft = scrollLeft - walk;
    });

    // Prevent link click if we were dragging
    scrollArea.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', (e) => {
        if (hasMoved) {
          e.preventDefault();
        }
      });
    });
  }

  // Product Scroll Arrow Buttons
  const nextBtn = document.getElementById('scroll-next') || document.getElementById('scroll-next-btn');
  const prevBtn = document.getElementById('scroll-prev') || document.getElementById('scroll-prev-btn');

  if (nextBtn && prevBtn && scrollArea) {
    nextBtn.addEventListener('click', () => {
      const card = scrollArea.querySelector('.card-rhode');
      if (card) {
        const cardWidth = card.offsetWidth;
        scrollArea.scrollBy({ left: cardWidth + 12, behavior: 'smooth' });
      }
    });

    prevBtn.addEventListener('click', () => {
      const card = scrollArea.querySelector('.card-rhode');
      if (card) {
        const cardWidth = card.offsetWidth;
        scrollArea.scrollBy({ left: -(cardWidth + 12), behavior: 'smooth' });
      }
    });
  }


  // --- AJAX CART FUNCTIONALITY ---

  const cartButtons = document.querySelectorAll('.buy-button, .buy-button-hover');
  const cartCountElements = document.querySelectorAll('.cart-count, #cart-count, .cart-link-desktop');

  async function updateCartCount() {
    try {
      const response = await fetch('/cart.js');
      const cart = await response.json();
      cartCountElements.forEach(el => {
        el.textContent = `(${cart.item_count})`;
        // Also update any plain text if needed
        if (el.tagName === 'A' || el.classList.contains('cart-link-desktop')) {
           el.innerHTML = `CART (${cart.item_count})`;
        }
      });
    } catch (e) { console.error('Error updating cart count:', e); }
  }

  async function addItemsToCart(items) {
    console.log('Adding to cart:', items);
    
    // Using simple object for single item or FormData for multiple
    let bodyData;
    let headers = {};

    if (items.length === 1) {
      bodyData = JSON.stringify({
        id: items[0].id,
        quantity: items[0].quantity
      });
      headers['Content-Type'] = 'application/json';
    } else {
      bodyData = JSON.stringify({ items: items });
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await fetch('/cart/add.js', {
        method: 'POST',
        headers: headers,
        body: bodyData
      });
      const data = await response.json();
      
      if (response.ok) {
        await updateCartCount();
        window.location.href = '/cart';
      } else {
        const errorText = data.description || data.message || 'Could not add to cart';
        console.error('Shopify Cart Error Detailed:', data);
        alert(`Shopping Bag Error: ${errorText}\n\n(Status: ${data.status || response.status})`);
      }
    } catch (e) { 
      console.error('Cart add fetch error:', e);
      alert('Network error or checkout is currently unavailable. Please refresh and try again.');
    }
  }

  // Handle Global "BUY" clicks (from Grids/Carousels)
  document.addEventListener('click', async (e) => {
    const buyBtn = e.target.closest('.buy-button-hover');
    if (buyBtn) {
      e.preventDefault();
      e.stopPropagation();
      const handle = buyBtn.getAttribute('data-handle');
      if (!handle) return;

      buyBtn.textContent = 'ADDING...';
      try {
        const productRes = await fetch(`/products/${handle}.js`);
        const productData = await productRes.json();
        const variantId = productData.variants[0].id;
        await addItemsToCart([{ id: variantId, quantity: 1 }]);
      } catch (err) {
        console.error(err);
        buyBtn.textContent = 'ERROR';
      }
    }
  });

  // (Product Page "ADD TO BAG" logic is handled by inline scripts in each template for BOGO accuracy)


  // Handle "Quick Add" buttons (Split Promos / Grid Overlays)
  document.addEventListener('click', async (e) => {
    const quickBtn = e.target.closest('.quick-add-btn');
    if (quickBtn) {
      e.preventDefault();
      e.stopPropagation();
      const variantId = quickBtn.getAttribute('data-variant-id');
      if (!variantId) return;

      const originalText = quickBtn.innerHTML;
      quickBtn.innerHTML = 'ADDING...';
      
      try {
        await addItemsToCart([{ id: variantId, quantity: 1 }]);
      } catch (err) {
        console.error(err);
        quickBtn.innerHTML = 'ERROR';
        setTimeout(() => { quickBtn.innerHTML = originalText; }, 2000);
      }
    }
  });
  // --- MASTER FILTERING FUNCTION ---
  function applyFilter(targetCat, scrollReset = true) {
    if (!targetCat) return;
    const sanitize = (str) => str.toString().trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const cleanTarget = sanitize(targetCat);

    console.log('Applying filter for:', cleanTarget);

    // 1. Sync active state across all matching filters
    document.querySelectorAll('.cat-link, .mega-cat-item').forEach(l => {
        const lCat = sanitize(l.getAttribute('data-category') || l.textContent.trim());
        if (lCat === cleanTarget) {
            l.classList.add('active');
        } else {
            l.classList.remove('active');
        }
    });

    // 2. Filter Homepage Cards and Mobile Menu Rows
    const filterableItems = document.querySelectorAll('.card-rhode, .menu-product-row');
    const pathMatch = (window.location.pathname || '').match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?collections\/([^/?]+)/i);
    const collectionSlugFromUrl = pathMatch ? pathMatch[1] : '';
    const onKoreanGlassSkinCollection = collectionSlugFromUrl === 'korean-glass-skin';
    const onKoreanBrighteningCollection = collectionSlugFromUrl === 'korean-brightening';

    filterableItems.forEach(item => {
      const itemCatStr = (item.getAttribute('data-category') || '').toLowerCase();
      let matches = false;
      
      if (cleanTarget === 'featured') {
        const itemTitle = (item.querySelector('.card-name, .mini-title')?.textContent || '').toLowerCase();
        matches = !itemCatStr.includes('set') && !itemCatStr.includes('bundle') &&
                  !itemCatStr.includes('avyen') &&
                  !itemTitle.includes('avyen') &&
                  !itemTitle.includes('oil to foam') &&
                  !itemTitle.includes('skin refining') &&
                  !itemTitle.includes('hair regrow');
      } else if (cleanTarget === 'avyen') {
        const itemTitle = (item.querySelector('.card-name, .mini-title')?.textContent || '').toLowerCase();
        const itemHref = (item.querySelector('a')?.getAttribute('href') || item.getAttribute('href') || '').toLowerCase();
        matches = itemCatStr.includes('avyen') ||
          itemTitle.includes('avyen') ||
          itemTitle.includes('scalp cleanse') ||
          itemTitle.includes('conditioning') ||
          itemHref.includes('scalp-cleanse') ||
          itemHref.includes('conditioning-creme');
      } else if (cleanTarget === 'set' || cleanTarget === 'sets' || cleanTarget === 'bundles') {
        matches = itemCatStr.includes('set') || itemCatStr.includes('bundle');
      } else {
        const itemTitle = (item.querySelector('.card-name, .mini-title')?.textContent || '').toLowerCase();
        const tags = itemCatStr.split(/\s+/);
        
        // 1. Direct tag match
        matches = tags.some(tag => tag === cleanTarget || tag.includes(cleanTarget));

        // 2. Title-based Keyword matching (Highly Reliable)
        const isBundle = itemCatStr.includes('set') || itemCatStr.includes('bundle') || itemTitle.includes('bundle');

        if (cleanTarget.includes('glass')) {
           const itemHref = (item.querySelector('a')?.getAttribute('href') || item.getAttribute('href') || '').toLowerCase();
           const isBrighteningCleanser = itemTitle.includes('tone repairing') || itemHref.includes('renewal-cleanser');
           if (!isBundle && !isBrighteningCleanser && (itemTitle.includes('centella') || itemTitle.includes('night cream') || itemTitle.includes('sunscreen') || itemTitle.includes('cleanser') || itemTitle.includes('toner') || itemTitle.includes('moisturizer') || itemTitle.includes('face wash') || itemTitle.includes('oil to foam') || itemTitle.includes('skin refining') || itemTitle.includes('glow'))) {
              if (!itemTitle.includes('tranexamic') && !itemTitle.includes('gel') && !itemTitle.includes('renewal') && !itemTitle.includes('brightening') && !itemTitle.includes('tone repairing')) matches = true;
           }
        }
        if (cleanTarget.includes('brightening')) {
           const itemHref = (item.querySelector('a')?.getAttribute('href') || item.getAttribute('href') || '').toLowerCase();
           const isExcluded = itemTitle.includes('skin refining') || itemTitle.includes('anti frizz') || itemTitle.includes('centella') || itemTitle.includes('anti acne') || itemTitle.includes('oil to foam') || itemTitle.includes('glow') || isBundle;
           if (!isExcluded) {
              if (itemTitle.includes('tranexamic') || itemTitle.includes('glutathione') || itemTitle.includes('tone correcting') || itemTitle.includes('tone repairing') || itemTitle.includes('toner') || itemTitle.includes('serum') || itemTitle.includes('brightening') || itemTitle.includes('renewal') || itemTitle.includes('cleanser') || itemTitle.includes('correcting cream') || itemHref.includes('glutathione-cream') || itemHref.includes('renewal-cleanser') || itemHref.includes('tranexamic-serum')) {
                 matches = true;
              }
           }
        }
        if (cleanTarget.includes('acne')) {
           if (itemTitle.includes('acne')) matches = true;
        }
        if (cleanTarget.includes('hair')) {
           if (!isBundle && (itemTitle.includes('hair') || itemTitle.includes('keratin') || itemTitle.includes('mist'))) matches = true;
        }
      }

      // Korean Glass Skin collection URL: always show Glass Skin bundle (any card linking to that PDP)
      if (onKoreanGlassSkinCollection) {
        const directHref = item.getAttribute ? (item.getAttribute('href') || '') : '';
        const nestedBundleLink = item.querySelector
          ? item.querySelector('a[href*="elaris-7-korean-glass-skin-bundle"]')
          : null;
        if (
          (item.classList && item.classList.contains('glass-collection-bundle-card')) ||
          (directHref && directHref.includes('elaris-7-korean-glass-skin-bundle')) ||
          nestedBundleLink
        ) {
          matches = true;
        }
      }
      // Korean Brightening collection URL: always show Brightening bundle card
      if (onKoreanBrighteningCollection) {
        const directHref = item.getAttribute ? (item.getAttribute('href') || '') : '';
        const nestedBrightBundleLink = item.querySelector
          ? item.querySelector('a[href*="elaris-7-korean-brightening-bundle"]')
          : null;
        if (
          (directHref && directHref.includes('elaris-7-korean-brightening-bundle')) ||
          nestedBrightBundleLink
        ) {
          matches = true;
        }
      }

      if (matches) {
        item.style.setProperty('display', 'flex', 'important');
      } else {
        item.style.setProperty('display', 'none', 'important');
      }
    });

    // Hide bundle promo banners when AVYEN filter is active on homepage
    document.querySelectorAll('.split-category-wrapper').forEach((el) => {
      if (cleanTarget === 'avyen') {
        el.style.setProperty('display', 'none', 'important');
      } else {
        el.style.removeProperty('display');
      }
    });

    const avyenHomeSection = document.getElementById('avyen-home-cards');
    const mainProductScroll = document.querySelector('.product-scroll-section:not(.avyen-home-cards-section)');
    if (cleanTarget === 'avyen') {
      if (avyenHomeSection) {
        avyenHomeSection.classList.add('is-active');
        avyenHomeSection.style.setProperty('display', 'block', 'important');
      }
      if (mainProductScroll) {
        mainProductScroll.style.setProperty('display', 'none', 'important');
      }
    } else {
      if (avyenHomeSection) {
        avyenHomeSection.classList.remove('is-active');
        avyenHomeSection.style.setProperty('display', 'none', 'important');
      }
      if (mainProductScroll) {
        mainProductScroll.style.removeProperty('display');
      }
    }

    // 3. Optional Scroll Reset
    if (scrollReset) {
      if (scrollArea) scrollArea.scrollLeft = 0;
      const menuScroll = document.querySelector('.menu-scroll-area');
      if (menuScroll) menuScroll.scrollTop = 0;
      if (cleanTarget === 'avyen') {
        const productSection = avyenHomeSection || mainProductScroll;
        if (productSection) productSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    requestAnimationFrame(positionHomeSwipeBubble);
  }

  /** Mobile homepage carousel: swipe bubble on card gap (fixed = never clipped) */
  function positionHomeSwipeBubble() {
    const isMobile = window.matchMedia('(max-width: 850px)').matches;
    const track = document.getElementById('product-collection-scroll') || document.querySelector('.product-scroll-section .product-collection');
    if (!track) return;

    const card = Array.from(track.children).find((el) => {
      if (!el.classList || !el.classList.contains('card-rhode')) return false;
      return el.offsetWidth > 0 && el.offsetHeight > 0 && window.getComputedStyle(el).display !== 'none';
    });

    let bubble = document.getElementById('home-swipe-bubble')
      || (card && card.querySelector('.swipe-bubble'))
      || document.querySelector('.product-scroll-section .swipe-bubble');

    if (!bubble) return;

    document.querySelectorAll('.product-scroll-section .swipe-bubble').forEach((b) => {
      if (b !== bubble) b.style.setProperty('display', 'none', 'important');
    });

    if (!isMobile) {
      bubble.style.position = '';
      bubble.style.top = '';
      bubble.style.left = '';
      return;
    }

    const anchorCard = card || bubble.closest('.card-rhode');
    if (!anchorCard) return;

    const rect = anchorCard.getBoundingClientRect();
    const size = 56;
    const pad = 8;
    let left = rect.right + 6 - size / 2;
    left = Math.min(window.innerWidth - size - pad, Math.max(pad, left));

    bubble.style.setProperty('display', 'flex', 'important');
    bubble.style.position = 'fixed';
    bubble.style.zIndex = '100000';
    bubble.style.pointerEvents = 'none';
    bubble.style.width = size + 'px';
    bubble.style.height = size + 'px';
    bubble.style.visibility = 'visible';
    bubble.style.opacity = '1';
    bubble.style.top = (rect.top + rect.height * 0.42) + 'px';
    bubble.style.left = left + 'px';
    bubble.style.right = 'auto';
    bubble.style.transform = 'translateY(-50%)';
  }

  window.positionHomeSwipeBubble = positionHomeSwipeBubble;

  // Click Handler for Filters
  document.addEventListener('click', (e) => {
    const link = e.target.closest('.cat-link, .mega-cat-item');
    if (!link) return;

    const category = link.getAttribute('data-category') || link.textContent.trim().toLowerCase().replace(/\s+/g, '-');
    const href = link.getAttribute('href');
    const isHomePage = window.location.pathname === '/';

    // If on Homepage, ALWAYS use AJAX filtering (No Refresh)
    if (isHomePage) {
       e.preventDefault();
       applyFilter(category, true);
       return;
    }

    // If it's a dummy link, apply JS filter. Otherwise, let browser navigate.
    if (href === 'javascript:void(0)' || !href || href === '#') {
       e.preventDefault();
       applyFilter(category, true);
    }
  });

  // Initial Sync
  setTimeout(() => {
    const path = window.location.pathname;
    const slugPm = path.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?collections\/([^/?]+)/i);
    let initialCat = '';

    // 1. Prefer collection handle from URL (handles locales, trailing slashes, avoids wrong "featured" fallback)
    if (slugPm && slugPm[1] && slugPm[1] !== 'all' && slugPm[1] !== 'collections') {
      initialCat = slugPm[1];
    }

    // 2. Fallback to active tab if URL didn't provide a specific handle
    if (!initialCat) {
      const activeTab = document.querySelector('.cat-link.active, .mega-cat-item.active');
      if (activeTab) {
         initialCat = activeTab.getAttribute('data-category') || activeTab.textContent.trim();
      }
    }

    // 3. Final default
    if (!initialCat) initialCat = 'featured';

    applyFilter(initialCat, false);
    setTimeout(positionHomeSwipeBubble, 200);

    if (slugPm && slugPm[1] === 'korean-glass-skin') {
      document.querySelectorAll('.glass-collection-bundle-card').forEach((el) => {
        el.style.setProperty('display', 'flex', 'important');
      });
    }
  }, 150);

  // Korean Glass Skin mobile: hide upper hero, keep lower banner
  (() => {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const isGlassCollection = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?collections\/korean-glass-skin\/?$/i.test(window.location.pathname || '');
    if (!isMobile || !isGlassCollection) return;

    const heroSection = document.querySelector('.hero-block');
    if (!heroSection) return;
    heroSection.style.display = 'none';
  })();

  // Homepage mobile: keep top banner, hide lower hero banner
  (() => {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const isHome = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?$/.test(window.location.pathname || '');
    if (!isMobile || !isHome) return;
    const heroSection = document.querySelector('.hero-block');
    if (heroSection) heroSection.style.display = 'none';
  })();


  const homeProductTrack = document.getElementById('product-collection-scroll');
  if (homeProductTrack) {
    homeProductTrack.addEventListener('scroll', positionHomeSwipeBubble, { passive: true });
  }
  window.addEventListener('resize', positionHomeSwipeBubble);
  window.addEventListener('scroll', positionHomeSwipeBubble, { passive: true });
  setTimeout(positionHomeSwipeBubble, 400);

  // Force new transparent card images (bypass stale CDN jpeg/png names)
  (function fixGlassSkinCardImages() {
    const rules = [
      {
        selector: 'a[href*="/products/oil-to-foam-cleanser"] .product-main-img',
        file: 'oil-to-foam-card-v3.png',
        pattern: /oil-to-foam-main\.(jpe?g|png)/i
      },
      {
        selector: 'a[href*="/products/skin-refining-toner"] .product-main-img',
        file: 'skin-refining-toner-card-v3.png',
        pattern: /skin-refining-toner-main\.(jpe?g|png)/i
      }
    ];

    function apply() {
      rules.forEach(function(rule) {
        document.querySelectorAll(rule.selector).forEach(function(img) {
          if (!img.src) return;
          const nextSrc = img.src.replace(rule.pattern, rule.file).split('?')[0];
          if (nextSrc !== img.src.split('?')[0]) {
            img.src = nextSrc;
            img.classList.add('product-main-img--cutout');
            if (rule.file.indexOf('oil-to-foam') !== -1) {
              img.classList.add('product-main-img--oil-to-foam-card');
            }
            if (rule.file.indexOf('skin-refining-toner') !== -1) {
              img.classList.add('product-main-img--skin-refining-toner-card');
            }
          }
        });
      });
    }

    apply();
    document.addEventListener('shopify:section:load', apply);
    setTimeout(apply, 100);
    setTimeout(apply, 800);
  })();

  // --- BACK BUTTON RESET ---
  // Ensuring the "Add to Bag" button resets when navigating back
  window.addEventListener('pageshow', () => {
    const addBtns = document.querySelectorAll('.add-to-cart-btn');
    addBtns.forEach(btn => {
      if (btn.innerHTML.includes('ADDING') || btn.innerHTML.includes('Adding')) {
        window.location.reload();
      }
    });
  });

});
