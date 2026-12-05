const grid = document.getElementById('productGrid');
const search = document.getElementById('search');
const cartCount = document.getElementById('cartCount');
let products = [], filter = 'All';
let cart = JSON.parse(localStorage.getItem('tls_cart') || '[]');
let selectedProduct = null;
let selectedSize = '';
let activeImage = '';

const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const imageList = p => (Array.isArray(p.images) && p.images.length ? p.images : [p.image]).filter(Boolean);
function saveCart(){ localStorage.setItem('tls_cart', JSON.stringify(cart)); updateCartCount(); }
function updateCartCount(){ cartCount.textContent = cart.reduce((n,x)=>n+x.qty,0); }
function toast(message){ const t=document.getElementById('toast'); t.textContent=message; t.style.display='block'; clearTimeout(toast.timer); toast.timer=setTimeout(()=>t.style.display='none',2100); }
function matches(p,q){ return `${p.name} ${p.category} ${p.color||''}`.toLowerCase().includes(q); }
function render(){
  if(!grid) return;
  const q=(search?.value||'').trim().toLowerCase();
  const list=products.filter(p=>(filter==='All'||p.category===filter||(filter==='Fashion'&&p.category.includes('Fashion')))&&matches(p,q));
  grid.innerHTML=list.map(p=>`<article class="product">
    <button class="product-open" data-view="${p.id}" aria-label="View ${safe(p.name)}"><img src="${safe(p.image)}" alt="${safe(p.name)}" loading="lazy"></button>
    <div class="meta">${safe(p.category)}</div><h3><button class="text-product-open" data-view="${p.id}">${safe(p.name)}</button></h3>
    <div class="meta">Sizes: ${safe((p.sizes||[]).join(', ')||'See details')}</div><div class="price">${money(p.price)}</div>
    <button data-add="${p.id}">Add to Cart</button></article>`).join('')||'<p>No products found.</p>';
}
function ensureLayer(){
  if(document.getElementById('shopLayer')) return;
  const layer=document.createElement('div'); layer.id='shopLayer'; layer.className='shop-layer'; layer.innerHTML='<div class="shop-backdrop" data-close></div><section class="shop-panel" role="dialog" aria-modal="true" aria-label="Shopping panel"><button class="shop-close" data-close aria-label="Close">×</button><div id="shopPanelContent"></div></section>';
  document.body.appendChild(layer);
  layer.addEventListener('click',e=>{if(e.target.hasAttribute('data-close')) closeLayer();});
  layer.addEventListener('click',e=>{
    const thumb=e.target.closest('[data-image]'); if(thumb){activeImage=thumb.dataset.image; renderProductDetail();}
    const qty=e.target.closest('[data-qty]'); if(qty){changeQty(Number(qty.dataset.id),qty.dataset.size,Number(qty.dataset.qty));}
    const remove=e.target.closest('[data-remove]'); if(remove){cart=cart.filter(x=>!(x.id===Number(remove.dataset.id)&&x.size===remove.dataset.size));saveCart();renderCart();}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeLayer();});
}
function openLayer(){ensureLayer();document.getElementById('shopLayer').classList.add('open');document.body.classList.add('no-scroll');}
function closeLayer(){const l=document.getElementById('shopLayer');if(l)l.classList.remove('open');document.body.classList.remove('no-scroll');}
function showProduct(id){
  selectedProduct=products.find(p=>p.id===Number(id)); if(!selectedProduct)return;
  const imgs=imageList(selectedProduct);activeImage=imgs[0]||'';selectedSize=(selectedProduct.sizes||[])[0]||'';
  openLayer();renderProductDetail();
}
function renderProductDetail(){
  const p=selectedProduct;if(!p)return;const imgs=imageList(p);
  document.getElementById('shopPanelContent').innerHTML=`<div class="detail-layout"><div class="detail-gallery"><img class="detail-main-image" src="${safe(activeImage||p.image)}" alt="${safe(p.name)}"><div class="detail-thumbs">${imgs.map(src=>`<button data-image="${safe(src)}" class="${src===activeImage?'selected':''}"><img src="${safe(src)}" alt="Product view"></button>`).join('')}</div></div><div class="detail-info"><p class="eyebrow">THE LAZY STORE</p><div class="meta">${safe(p.category)}</div><h2>${safe(p.name)}</h2><div class="detail-price">${money(p.price)}</div><p>${safe(p.description||'Everyday style from The Lazy Store.')}</p><p><b>Colour:</b> ${safe(p.color||'As shown')}</p><label for="detailSize"><b>Select Size</b></label><select id="detailSize">${(p.sizes||[]).map(s=>`<option value="${safe(s)}" ${s===selectedSize?'selected':''}>${safe(s)}</option>`).join('')||'<option value="Standard">Standard</option>'}</select><p class="meta">Availability: ${Number(p.stock)>0?'In stock':'Check availability'}</p><button class="detail-add" id="detailAdd" ${Number(p.stock)<=0?'disabled':''}>Add to Cart</button><p class="meta">Delivery: ₹60 on orders up to ₹1,999; free above ₹1,999.</p></div></div>`;
  document.getElementById('detailAdd').addEventListener('click',()=>{selectedSize=document.getElementById('detailSize').value;addToCart(p.id,selectedSize);});
}
function addToCart(id,size){
  const p=products.find(x=>x.id===Number(id));if(!p)return;
  if(Number(p.stock)<=0){toast('This product is currently out of stock');return;}
  const chosen=size||((p.sizes||[])[0]||'Standard');const item=cart.find(x=>x.id===p.id&&x.size===chosen);
  if(item)item.qty=Math.min(item.qty+1,Number(p.stock)||99);else cart.push({id:p.id,size:chosen,qty:1});
  saveCart();toast('Added to your cart');
}
function changeQty(id,size,delta){const item=cart.find(x=>x.id===id&&x.size===size);if(!item)return;const p=products.find(x=>x.id===id);item.qty=Math.min(Number(p?.stock)||99,item.qty+delta);if(item.qty<=0)cart=cart.filter(x=>x!==item);saveCart();renderCart();}
function renderCart(){
  openLayer();const lines=cart.map(item=>{const p=products.find(x=>x.id===item.id);if(!p)return '';return `<div class="cart-line"><img src="${safe(p.image)}" alt="${safe(p.name)}"><div class="cart-line-info"><b>${safe(p.name)}</b><span>Size: ${safe(item.size)} · ${money(p.price)}</span><div class="qty-control"><button data-qty="-1" data-id="${p.id}" data-size="${safe(item.size)}">−</button><b>${item.qty}</b><button data-qty="1" data-id="${p.id}" data-size="${safe(item.size)}">+</button><button class="remove-item" data-remove data-id="${p.id}" data-size="${safe(item.size)}">Remove</button></div></div><strong>${money(p.price*item.qty)}</strong></div>`;}).join('');
  const subtotal=cart.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.qty,0);const delivery=subtotal===0||subtotal>1999?0:60;const total=subtotal+delivery;
  document.getElementById('shopPanelContent').innerHTML=`<div class="cart-view"><p class="eyebrow">THE LAZY STORE</p><h2>Your Shopping Cart (${cart.reduce((n,x)=>n+x.qty,0)})</h2>${lines||'<p class="empty-cart">Your cart is empty. Explore our collection and add your favourites.</p>'}<div class="cart-summary"><div><span>Subtotal</span><b>${money(subtotal)}</b></div><div><span>Delivery</span><b>${subtotal===0?'—':delivery===0?'FREE':money(delivery)}</b></div><div class="cart-total"><span>Total</span><b>${money(total)}</b></div><p class="meta">${subtotal>1999?'You unlocked free delivery!':`Add ${money(Math.max(0,2000-subtotal))} more for free delivery.`}</p><button class="detail-add" id="continueShopping">Continue Shopping</button><p class="meta">Checkout and online payment are not enabled yet.</p></div></div>`;
  document.getElementById('continueShopping').addEventListener('click',closeLayer);
}
fetch('/api/products').then(r=>{if(!r.ok)throw new Error('Could not load products');return r.json();}).then(d=>{products=d;render();updateCartCount();}).catch(()=>{grid.innerHTML='<p>Could not load products. Please refresh the page.</p>';});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;render();}));
search?.addEventListener('input',render);
grid?.addEventListener('click',e=>{const view=e.target.closest('[data-view]');if(view){showProduct(view.dataset.view);return;}const add=e.target.closest('[data-add]');if(add)addToCart(add.dataset.add);});
document.getElementById('searchToggle')?.addEventListener('click',()=>search?.focus());
document.getElementById('cartToggle')?.addEventListener('click',renderCart);
updateCartCount();
