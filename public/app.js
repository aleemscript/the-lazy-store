const grid=document.getElementById('productGrid'), search=document.getElementById('search');
let products=[], filter='All', cart=[];
function money(n){return '₹'+Number(n).toLocaleString('en-IN')}
function render(){
 const q=(search?.value||'').toLowerCase();
 const list=products.filter(p=>(filter==='All'||p.category===filter||(filter==='Fashion'&&p.category.includes('Fashion')))&&(`${p.name} ${p.category}`.toLowerCase().includes(q)));
 grid.innerHTML=list.map(p=>`<article class="product"><img src="${p.image}" alt="${p.name}"><div class="meta">${p.category}</div><h3>${p.name}</h3><div class="meta">Sizes: ${(p.sizes||[]).join(', ')}</div><div class="price">${money(p.price)}</div><button data-add="${p.id}">Add to Cart</button></article>`).join('')||'<p>No products found.</p>';
}
fetch('/api/products').then(r=>r.json()).then(d=>{products=d;render()}).catch(()=>grid.innerHTML='<p>Could not load products. Start the local server first.</p>');
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;render()}));
search?.addEventListener('input',render);
grid.addEventListener('click',e=>{const id=e.target.dataset.add;if(!id)return;cart.push(Number(id));document.getElementById('cartCount').textContent=cart.length;const t=document.getElementById('toast');t.textContent='Added to demo cart';t.style.display='block';setTimeout(()=>t.style.display='none',1800)});
document.getElementById('searchToggle').addEventListener('click',()=>search?.focus());
document.getElementById('cartToggle').addEventListener('click',()=>{const t=document.getElementById('toast');t.textContent=`${cart.length} item(s) in demo cart. Checkout integration is not active.`;t.style.display='block';setTimeout(()=>t.style.display='none',2400)});
