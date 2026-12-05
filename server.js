const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeThisPassword123!';
const DATA = path.join(__dirname, 'data');
const UPLOADS = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(DATA, {recursive:true});
fs.mkdirSync(UPLOADS, {recursive:true});

app.use(express.json({limit:'1mb'}));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS));

const read = name => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'));
const write = (name, value) => fs.writeFileSync(path.join(DATA, name), JSON.stringify(value, null, 2));
const sessions = new Set();
const upload = multer({storage:multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOADS),
  filename: (_, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9._-]/g,'_'))
}), limits:{fileSize:5*1024*1024}, fileFilter:(_,file,cb)=>cb(null,/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype))});

function auth(req,res,next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/,'');
  if (!token || !sessions.has(token)) return res.status(401).json({error:'Admin login required'});
  next();
}
app.post('/api/admin/login',(req,res)=>{
  const {username,password} = req.body || {};
  if (username !== ADMIN_USER || password !== ADMIN_PASSWORD) return res.status(401).json({error:'Invalid username or password'});
  const token = crypto.randomBytes(32).toString('hex'); sessions.add(token);
  res.json({token});
});
app.post('/api/admin/logout',auth,(req,res)=>{
  sessions.delete((req.headers.authorization || '').replace(/^Bearer\s+/,''));
  res.json({ok:true});
});
app.get('/api/products',(req,res)=>res.json(read('products.json').filter(p=>p.active)));
app.get('/api/admin/products',auth,(req,res)=>res.json(read('products.json')));
app.post('/api/admin/products',auth,(req,res)=>{
  const all=read('products.json'); const p=req.body || {};
  if(!p.name || !p.price || !p.category) return res.status(400).json({error:'Name, category and price are required'});
  const item={id:Math.max(0,...all.map(x=>x.id))+1,name:String(p.name),category:String(p.category),price:Number(p.price),sizes:Array.isArray(p.sizes)?p.sizes:[],color:String(p.color||''),stock:Number(p.stock||0),description:String(p.description||''),image:String(p.image||'/assets/product-1.svg'),active:true};
  all.push(item); write('products.json',all); res.status(201).json(item);
});
app.put('/api/admin/products/:id',auth,(req,res)=>{
  const all=read('products.json'), id=Number(req.params.id), idx=all.findIndex(p=>p.id===id);
  if(idx<0) return res.status(404).json({error:'Product not found'});
  all[idx]={...all[idx],...req.body,id}; write('products.json',all); res.json(all[idx]);
});
app.delete('/api/admin/products/:id',auth,(req,res)=>{
  const all=read('products.json'), id=Number(req.params.id), p=all.find(x=>x.id===id);
  if(!p) return res.status(404).json({error:'Product not found'});
  p.active=false; write('products.json',all); res.json({ok:true});
});
app.post('/api/admin/upload',auth,upload.single('photo'),(req,res)=>{
  if(!req.file) return res.status(400).json({error:'Please upload a JPG, PNG, WEBP or GIF image (max 5 MB)'});
  res.json({url:'/uploads/'+req.file.filename});
});
app.post('/api/orders',(req,res)=>{
  const {customer,phone,address,items,paymentMethod,total}=req.body||{};
  if(!customer||!phone||!address||!Array.isArray(items)||!items.length) return res.status(400).json({error:'Please complete customer and cart details'});
  const orders=read('orders.json'), order={id:'TLS'+Date.now(),customer,phone,address,items,paymentMethod:paymentMethod||'COD',total:Number(total||0),status:'Received',createdAt:new Date().toISOString()};
  orders.unshift(order); write('orders.json',orders); res.status(201).json({message:'Demo order saved. No payment was collected.',orderId:order.id});
});
app.get('/api/admin/orders',auth,(req,res)=>res.json(read('orders.json')));
app.get('/api/health',(req,res)=>res.json({ok:true,mode:'starter-demo'}));
app.listen(PORT,()=>console.log(`The Lazy Store running at http://localhost:${PORT}`));
