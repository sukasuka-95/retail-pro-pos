const DB='retail-pro-pos-v1';
const defaults=[
{id:'p1',name:'Air Mineral 600ml',sku:'8990001',price:4000,cost:2200,stock:30,category:'Minuman',unit:'botol',minStock:8,expiryDate:''},
{id:'p2',name:'Mi Instan',sku:'8990002',price:3500,cost:2500,stock:40,category:'Makanan',unit:'pcs',minStock:10,expiryDate:''},
{id:'p3',name:'Roti Cokelat',sku:'8990003',price:6000,cost:3800,stock:18,category:'Roti & Kue',unit:'pcs',minStock:6,expiryDate:''},
{id:'p4',name:'Susu UHT 250ml',sku:'8990004',price:6500,cost:4500,stock:20,category:'Minuman',unit:'kotak',minStock:6,expiryDate:''}
];
let state={products:[],sales:[],settings:{storeName:'Toko Saya',cashierName:'Kasir',currency:'IDR'},cart:[],held:[],movements:[]};
const $=id=>document.getElementById(id);
const money=n=>'Rp'+Math.round(Number(n)||0).toLocaleString('id-ID');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2400)}
function save(){localStorage.setItem(DB,JSON.stringify({products:state.products,sales:state.sales,settings:state.settings,held:state.held||[],movements:state.movements||[]}))}
function recordMovement(product,type,delta,balance,note=''){
 state.movements=state.movements||[];
 state.movements.unshift({id:'MOV-'+Date.now()+'-'+Math.random().toString(36).slice(2,6),date:new Date().toISOString(),productId:product.id,productName:product.name,type,delta,balance,note});
}
function load(){try{const d=JSON.parse(localStorage.getItem(DB)||'null');if(d){state={...state,...d,held:Array.isArray(d.held)?d.held:[],movements:Array.isArray(d.movements)?d.movements:[],cart:[]};state.products=state.products.map(p=>({...p,category:p.category||'Umum',unit:p.unit||'pcs',minStock:Number.isFinite(Number(p.minStock))?Number(p.minStock):5,expiryDate:p.expiryDate||''}))}else state.products=defaults.map(x=>({...x}));}catch(e){state.products=defaults.map(x=>({...x}))}save()}
function nav(page){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+page));document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.page===page));renderAll()}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>nav(b.dataset.page));
function filteredProducts(){const q=$('productSearch').value.toLowerCase();return state.products.filter(p=>(p.name+' '+p.sku).toLowerCase().includes(q))}
function renderProducts(){const list=filteredProducts();$('productGrid').innerHTML=list.map(p=>`<button class="product-card" data-add="${esc(p.id)}" ${p.stock<=0?'disabled':''}><b>${esc(p.name)}</b><span>${money(p.price)}</span><small>Stok: ${p.stock}</small></button>`).join('')||'<p class="muted">Produk tidak ditemukan.</p>';document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addCart(b.dataset.add))}
function addCart(id){const p=state.products.find(x=>x.id===id);if(!p)return;let c=state.cart.find(x=>x.id===id);if((c?.qty||0)>=p.stock)return toast('Stok tidak mencukupi.');if(c)c.qty++;else state.cart.push({id,qty:1});renderCart()}
function renderCart(){const items=state.cart.map(c=>({...c,p:state.products.find(p=>p.id===c.id)})).filter(c=>c.p);$('cartItems').innerHTML=items.length?items.map(c=>`<div class="cart-line"><div><b>${esc(c.p.name)}</b><small>${money(c.p.price)} × ${c.qty}</small></div><div class="qty"><button data-dec="${c.id}">−</button><b>${c.qty}</b><button data-inc="${c.id}">+</button></div></div>`).join(''):'<p class="muted">Belum ada produk.</p>';document.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>changeQty(b.dataset.dec,-1));document.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>changeQty(b.dataset.inc,1));const sub=items.reduce((s,c)=>s+c.p.price*c.qty,0),disc=Math.min(sub,Math.max(0,Number($('discount').value)||0));$('subtotal').textContent=money(sub);$('total').textContent=money(sub-disc);return {sub,disc,total:sub-disc,items}}
function changeQty(id,d){const c=state.cart.find(x=>x.id===id),p=state.products.find(x=>x.id===id);if(!c)return;if(d>0&&c.qty>=p.stock)return toast('Stok tidak mencukupi.');c.qty+=d;if(c.qty<=0)state.cart=state.cart.filter(x=>x.id!==id);renderCart()}
$('productSearch').oninput=renderProducts;
$('productSearch').addEventListener('keydown',e=>{
 if(e.key!=='Enter')return;
 const code=$('productSearch').value.trim();
 if(!code)return;
 const p=state.products.find(x=>String(x.sku||'').trim().toLowerCase()===code.toLowerCase());
 if(p){e.preventDefault();addCart(p.id);$('productSearch').value='';renderProducts();toast('Barcode dikenali: '+p.name)}
 else toast('Barcode tidak ditemukan. Periksa SKU/barcode produk.');
});
$('discount').oninput=renderCart;$('clearCart').onclick=()=>{state.cart=[];$('discount').value=0;$('cashReceived').value='';renderCart()};
function renderHeld(){
 const n=(state.held||[]).length;
 $('heldCount').textContent=n+' transaksi tertahan';
 $('resumeSale').disabled=!n;
}
$('holdSale').onclick=()=>{
 const t=renderCart();
 if(!t.items.length)return toast('Keranjang kosong, tidak ada transaksi untuk ditahan.');
 state.held=state.held||[];
 state.held.unshift({id:'HOLD-'+Date.now(),date:new Date().toISOString(),items:state.cart.map(x=>({...x})),discount:Number($('discount').value)||0});
 state.cart=[];$('discount').value=0;$('cashReceived').value='';
 save();renderAll();toast('Transaksi ditahan. Bisa dilanjutkan nanti.');
};
$('resumeSale').onclick=()=>{
 if(!(state.held||[]).length)return toast('Tidak ada transaksi tertahan.');
 if(state.cart.length&&!confirm('Keranjang saat ini akan diganti. Lanjutkan transaksi tertahan?'))return;
 const h=state.held.shift();state.cart=h.items.map(x=>({...x}));
 $('discount').value=h.discount||0;$('cashReceived').value='';
 save();renderAll();toast('Transaksi '+h.id+' dilanjutkan.');
};
$('checkout').onclick=()=>{const t=renderCart();if(!t.items.length)return toast('Keranjang masih kosong.');const received=Number($('cashReceived').value)||0,payment=$('payment').value;if(payment==='Tunai'&&received<t.total)return toast('Uang diterima kurang dari total.');for(const c of t.items){const p=state.products.find(x=>x.id===c.id);if(!p||p.stock<c.qty)return toast('Stok berubah. Periksa kembali.')}const sale={id:'TRX-'+Date.now(),date:new Date().toISOString(),items:t.items.map(c=>({id:c.id,name:c.p.name,qty:c.qty,price:c.p.price,cost:c.p.cost})),subtotal:t.sub,discount:t.disc,total:t.total,payment,cashReceived:received,change:payment==='Tunai'?received-t.total:0,cashier:state.settings.cashierName};sale.items.forEach(c=>{const p=state.products.find(p=>p.id===c.id);p.stock-=c.qty;recordMovement(p,'Penjualan',-c.qty,p.stock,sale.id)});state.sales.unshift(sale);state.cart=[];$('discount').value=0;$('cashReceived').value='';save();renderAll();toast('Transaksi berhasil: '+sale.id);if(confirm('Transaksi tersimpan. Cetak / tampilkan struk?'))printReceipt(sale)};
function printReceipt(s){const w=window.open('','_blank','width=360,height=640');if(!w)return toast('Izinkan pop-up untuk mencetak struk.');w.document.write(`<html><head><title>Struk ${s.id}</title><style>body{font:14px monospace;padding:16px}center{margin-bottom:12px}hr{border:0;border-top:1px dashed}</style></head><body><center><b>${esc(state.settings.storeName)}</b><br>STRUK PEMBELIAN<br>${new Date(s.date).toLocaleString('id-ID')}<br>${s.id}</center><hr>${s.items.map(i=>`${esc(i.name)}<br>${i.qty} x ${money(i.price)} = ${money(i.qty*i.price)}<br>`).join('')}<hr>Subtotal: ${money(s.subtotal)}<br>Diskon: ${money(s.discount)}<br><b>Total: ${money(s.total)}</b><br>Bayar: ${esc(s.payment)}<br>${s.payment==='Tunai'?'Uang diterima: '+money(s.cashReceived)+'<br>Kembali: '+money(s.change):'Status: Menunggu verifikasi penyedia pembayaran'}<hr><center>Terima kasih</center><script>window.print()<\/script></body></html>`);w.document.close()}
function renderInventory(){
 const q=$('inventorySearch').value.toLowerCase(),cat=$('categoryFilter').value;
 const list=state.products.filter(p=>(p.name+' '+p.sku+' '+(p.category||'')).toLowerCase().includes(q)&&(!cat||p.category===cat));
 $('inventoryRows').innerHTML=list.map(p=>`<tr><td>${esc(p.name)}<small class="table-sub">${esc(p.unit||'pcs')}</small></td><td>${esc(p.sku)}</td><td>${esc(p.category||'Umum')}</td><td>${money(p.price)}</td><td><b class="${p.stock<=0?'stock-zero':p.stock<=p.minStock?'stock-low':''}">${p.stock}</b></td><td>${p.minStock??5}</td><td>${p.expiryDate||'—'}</td><td><button class="action" data-edit="${esc(p.id)}">Edit</button><button class="action" data-stock="${esc(p.id)}">Stok</button><button class="action" data-del="${esc(p.id)}">Hapus</button></td></tr>`).join('')||'<tr><td colspan="8">Produk tidak ditemukan.</td></tr>';
 const cats=[...new Set(state.products.map(p=>p.category||'Umum'))].sort(),old=$('categoryFilter').value;
 $('categoryFilter').innerHTML='<option value="">Semua kategori</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');$('categoryFilter').value=cats.includes(old)?old:'';
 $('invProductCount').textContent=state.products.length;$('lowStockCount').textContent=state.products.filter(p=>p.stock>0&&p.stock<=p.minStock).length;$('outStockCount').textContent=state.products.filter(p=>p.stock<=0).length;$('stockValue').textContent=money(state.products.reduce((n,p)=>n+(p.cost||0)*p.stock,0));
 $('movementRows').innerHTML=(state.movements||[]).slice(0,100).map(m=>`<tr><td>${new Date(m.date).toLocaleString('id-ID')}</td><td>${esc(m.productName)}</td><td>${esc(m.type)}</td><td>${m.delta>0?'+':''}${m.delta}</td><td>${m.balance}</td><td>${esc(m.note||'—')}</td></tr>`).join('')||'<tr><td colspan="6">Belum ada pergerakan stok.</td></tr>';
}
$('inventorySearch').oninput=renderInventory;$('categoryFilter').onchange=renderInventory;$('stockMovementTab').onclick=()=>$('movementRows').scrollIntoView({behavior:'smooth',block:'center'});
function openProduct(p){$('productForm').reset();$('editId').value=p?.id||'';$('formTitle').textContent=p?'Edit Produk':'Tambah Produk';$('pName').value=p?.name||'';$('pSku').value=p?.sku||'';$('pPrice').value=p?.price??'';$('pCost').value=p?.cost??0;$('pStock').value=p?.stock??0;$('pCategory').value=p?.category||'Umum';$('pUnit').value=p?.unit||'pcs';$('pMinStock').value=p?.minStock??5;$('pExpiry').value=p?.expiryDate||'';$('productDialog').showModal()}
$('addProduct').onclick=()=>openProduct();
function openStock(p){$('stockForm').reset();$('stockProductId').value=p.id;$('stockProductName').value=p.name;$('stockQty').value='';$('stockType').value='in';$('stockPreview').textContent='Stok saat ini: '+p.stock+' '+(p.unit||'pcs');$('stockDialog').showModal()}
$('inventoryRows').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const p=state.products.find(x=>x.id===b.dataset.edit||x.id===b.dataset.stock||x.id===b.dataset.del);if(!p)return;
 if(b.dataset.edit)openProduct(p);
 if(b.dataset.stock)openStock(p);
 if(b.dataset.del&&confirm('Hapus '+p.name+'?')){state.products=state.products.filter(x=>x.id!==p.id);save();renderAll()}
};
$('productForm').onsubmit=e=>{
 e.preventDefault();
 const p={id:$('editId').value||'p'+Date.now(),name:$('pName').value.trim(),sku:$('pSku').value.trim(),category:$('pCategory').value.trim()||'Umum',unit:$('pUnit').value,price:Number($('pPrice').value),cost:Number($('pCost').value)||0,stock:Number($('pStock').value),minStock:Number($('pMinStock').value)||0,expiryDate:$('pExpiry').value};
 if(!p.name||p.price<0||p.stock<0||p.minStock<0)return toast('Periksa data produk.');
 const ix=state.products.findIndex(x=>x.id===p.id);
 if(ix>=0){const old=state.products[ix];if(old.stock!==p.stock)recordMovement(p,'Penyesuaian saat edit',p.stock-old.stock,p.stock,'Perubahan stok dari formulir produk');state.products[ix]=p}
 else {state.products.push(p);if(p.stock>0)recordMovement(p,'Stok awal',p.stock,p.stock,'Stok awal produk baru')}
 save();$('productDialog').close();renderAll();toast('Produk disimpan.')
};
$('stockForm').onsubmit=e=>{
 e.preventDefault();const p=state.products.find(x=>x.id===$('stockProductId').value);if(!p)return;
 const type=$('stockType').value,n=Number($('stockQty').value),old=p.stock;
 if(!Number.isFinite(n)||n<0||!Number.isInteger(n))return toast('Jumlah harus bilangan bulat non-negatif.');
 let delta=type==='in'?n:type==='out'?-n:n-old;
 if(type==='out'&&n>old)return toast('Stok keluar melebihi stok tersedia.');
 if(type==='count'&&n<0)return toast('Jumlah fisik tidak valid.');
 p.stock=old+delta;
 const label=type==='in'?'Stok masuk':type==='out'?'Stok keluar':'Stok opname';
 recordMovement(p,label,delta,p.stock,$('stockNote').value.trim());
 save();$('stockDialog').close();renderAll();toast(label+' berhasil dicatat.')
};
function renderSales(){$('salesRows').innerHTML=state.sales.map(s=>`<tr><td>${new Date(s.date).toLocaleString('id-ID')}</td><td>${esc(s.id)}</td><td>${s.items.reduce((a,x)=>a+x.qty,0)}</td><td>${esc(s.payment)}</td><td>${money(s.total)}</td></tr>`).join('')||'<tr><td colspan="5">Belum ada transaksi.</td></tr>'}
function renderReports(){const day=new Date().toLocaleDateString('en-CA');const today=state.sales.filter(s=>new Date(s.date).toLocaleDateString('en-CA')===day);$('todayRevenue').textContent=money(today.reduce((a,s)=>a+s.total,0));$('todayCount').textContent=today.length;$('todayProfit').textContent=money(today.reduce((a,s)=>a+s.items.reduce((v,i)=>v+(i.price-i.cost)*i.qty,0)-s.discount,0));$('productCount').textContent=state.products.length}
function renderSettings(){$('storeName').value=state.settings.storeName||'';$('cashierName').value=state.settings.cashierName||'';$('currency').value='IDR'}
$('saveSettings').onclick=()=>{state.settings={storeName:$('storeName').value.trim()||'Toko Saya',cashierName:$('cashierName').value.trim()||'Kasir',currency:'IDR'};save();toast('Pengaturan disimpan.')};
function renderAll(){renderProducts();renderCart();renderInventory();renderSales();renderReports();renderSettings();renderHeld()}
function csvDownload(name,rows){const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
$('exportSales').onclick=()=>csvDownload('retail-pro-transaksi.csv',[['Tanggal','ID','Produk','Qty','Pembayaran','Total'],...state.sales.flatMap(s=>s.items.map(i=>[s.date,s.id,i.name,i.qty,s.payment,s.total]))]);
$('backup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({products:state.products,sales:state.sales,settings:state.settings,held:state.held||[],movements:state.movements||[]},null,2)],{type:'application/json'}));a.download='retail-pro-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('restore').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.products)||!Array.isArray(d.sales))throw Error();state.products=d.products;state.sales=d.sales;state.settings=d.settings||state.settings;state.held=Array.isArray(d.held)?d.held:[];state.movements=Array.isArray(d.movements)?d.movements:[];save();renderAll();toast('Backup berhasil dipulihkan.')}catch(_){toast('File backup tidak valid.')}e.target.value=''};
$('scanHelp').onclick=()=>toast('Gunakan pemindai barcode Bluetooth/USB yang berfungsi sebagai keyboard, lalu arahkan kursor ke kolom pencarian.');
function updateNet(){const on=navigator.onLine;$('netDot').style.background=on?'#36d399':'#e5ad4c';$('netText').textContent=on?'Online • data lokal':'Offline • data lokal'}
window.addEventListener('online',updateNet);window.addEventListener('offline',updateNet);
setInterval(()=>$('clock').textContent=new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),1000);
load();renderAll();updateNet();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));