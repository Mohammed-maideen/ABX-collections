// Basic site scripts: mobile menu, nav handling, GSAP animations
(function(){
  // Mobile menu
  const hamburger = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileBackdrop = document.getElementById('mobile-menu-backdrop');
  function openMenu(){
    mobileMenu.classList.add('is-open');
    hamburger.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
  }
  function closeMenu(){
    mobileMenu.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }
  if(hamburger){
    hamburger.addEventListener('click', ()=>{
      const open = mobileMenu.classList.contains('is-open');
      open ? closeMenu() : openMenu();
    });
  }
  if(mobileBackdrop){ mobileBackdrop.addEventListener('click', closeMenu); }

  // Close mobile menu when a mobile nav link is clicked
  document.querySelectorAll('.mob-nav-link[data-close]').forEach(a=>{
    a.addEventListener('click', ()=> closeMenu());
  });

  // Product card click: navigate to product page (placeholder)
  document.querySelectorAll('.product-card.clickable').forEach((card, idx)=>{
    card.addEventListener('click', ()=>{
      const id = card.dataset.id || idx+1;
      location.href = `product.html?id=${id}`;
    });
  });

  // GSAP animations: register ScrollTrigger if available
  if(window.gsap && window.gsap.registerPlugin){
    try{ gsap.registerPlugin(ScrollTrigger); }catch(e){}

    // Parallax on hero image
    const heroImg = document.querySelector('.hero-image');
    if(heroImg){
      gsap.to(heroImg, {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: heroImg,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    }

    // Reveal product cards
    gsap.utils.toArray('.product-card').forEach(card=>{
      gsap.from(card, {
        y: 30, opacity: 0, duration: 0.6, ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 85%' }
      });
    });
  }

  // Collection page: read ?section and update heading if present
  const sectionEl = document.getElementById('collection-heading');
  if(sectionEl){
    const params = new URLSearchParams(location.search);
    const section = params.get('section') || 'Collection';
    sectionEl.textContent = decodeURIComponent(section).replace(/-/g,' ');
  }

  /* ===== Product page initialization ===== */
  function fmtPrice(p){ return String(p).trim(); }
  const mainImage = document.getElementById('main-image');
  const thumbsWrap = document.getElementById('gallery-thumbs');
  const nameEl = document.getElementById('product-name');
  const priceEl = document.getElementById('product-price');
  const oldPriceEl = document.getElementById('product-old-price');
  const totalEl = document.getElementById('total-price');
  const qtyInput = document.getElementById('qty-input');
  const qtyIncr = document.getElementById('qty-incr');
  const qtyDecr = document.getElementById('qty-decr');
  const alsoList = document.getElementById('also-list');

  function parsePriceValue(text){
    if(!text) return 0;
    const num = String(text).replace(/[^0-9\.\,]/g,'').replace(/,/g,'');
    return parseFloat(num) || 0;
  }

  function formatINR(n){ return '₹ ' + n.toLocaleString('en-IN', {maximumFractionDigits:2}); }

  if(nameEl && priceEl){
    const params = new URLSearchParams(location.search);
    const id = parseInt(params.get('id')||'1',10) - 1;
    fetch('data/products.json').then(r=>r.json()).then(data=>{
      const products = (data.sections && data.sections.grace) || [];
      const product = products[id] || products[0] || {name:'Product', price:'₹ 5,490.00', image: 'https://c.animaapp.com/mnykxdpko0umwb/img/rectangle-1.png'};

      // populate main
      nameEl.textContent = product.name || 'Product Name';
      priceEl.textContent = product.price || '₹ 5,490.00';
      if(product.old_price) oldPriceEl.textContent = product.old_price;
      else oldPriceEl.textContent = '';
      const baseVal = parsePriceValue(product.price || priceEl.textContent);
      totalEl.textContent = product.price || priceEl.textContent;

      // images: try product.image or fallbacks
      const imgs = [];
      if(product.image) imgs.push(product.image);
      else imgs.push('https://c.animaapp.com/mnykxdpko0umwb/img/rectangle-1.png');
      // add few thumbnails from other products
      products.slice(0,4).forEach(p=> imgs.push(p.image || 'https://c.animaapp.com/mnykxdpko0umwb/img/container.svg'));

      // render thumbnails
      if(thumbsWrap){
        thumbsWrap.innerHTML = '';
        imgs.forEach((src,i)=>{
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'thumb-btn';
          b.innerHTML = `<img src="${src}" alt="thumb-${i}"/>`;
          b.addEventListener('click', ()=>{
            if(mainImage) mainImage.src = src;
          });
          thumbsWrap.appendChild(b);
        });
      }

      // also-like
      if(alsoList){
        alsoList.innerHTML = '';
        products.slice(0,3).forEach((p, idx)=>{
          const node = document.createElement('a');
          node.className = 'also-card';
          node.href = `product.html?id=${idx+1}`;
          node.innerHTML = `<div class="also-thumb"><img src="${p.image||'https://c.animaapp.com/mnykxdpko0umwb/img/container.svg'}"/></div><div class="also-meta"><div class="also-title">${p.name}</div><div class="also-price">${p.price}</div></div>`;
          alsoList.appendChild(node);
        });
      }

      // qty handlers
      function updateTotal(){
        const q = Math.max(1, parseInt(qtyInput.value||1,10));
        const total = baseVal * q;
        totalEl.textContent = formatINR(total);
      }
      if(qtyIncr) qtyIncr.addEventListener('click', ()=>{ qtyInput.value = (parseInt(qtyInput.value||1,10)+1); updateTotal(); });
      if(qtyDecr) qtyDecr.addEventListener('click', ()=>{ qtyInput.value = Math.max(1, parseInt(qtyInput.value||1,10)-1); updateTotal(); });
      if(qtyInput) qtyInput.addEventListener('change', ()=>{ if(qtyInput.value<1) qtyInput.value=1; updateTotal(); });

    }).catch(e=>{ console.warn('Could not load products.json', e); });
  }
})();
