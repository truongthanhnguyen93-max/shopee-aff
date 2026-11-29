// Bước 1 – Tìm ứng viên theo từ khóa / danh mục (chạy nền trong tab shopee.vn)
// Lưu chuỗi này vào localStorage.aff_srchA (tab A, dùng aff_kwlist/aff_c9/aff_s9log)
// Bản cho tab B: thay aff_kwlist→aff_kwlist2, aff_c9→aff_c9b, aff_s9log→aff_s9log2.
// Chạy: await (new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.aff_srchA))()
// Không tự fetch API search_items (bị chặn 90309999). Hook phản hồi của chính trang + đổi trang bằng pushState.

if(!window.__hooked){window.__hooked=1;window.__cap=[];
 const op=XMLHttpRequest.prototype.open,sd=XMLHttpRequest.prototype.send;
 XMLHttpRequest.prototype.open=function(m,u){this.__u=u;return op.apply(this,arguments)};
 XMLHttpRequest.prototype.send=function(){this.addEventListener('load',()=>{try{if(String(this.__u).includes('search_items')){const j=JSON.parse(this.responseText);window.__cap.push({u:String(this.__u),e:j.error||0,items:j.items||[]})}}catch(e){}});return sd.apply(this,arguments)};
 const of=window.fetch;window.fetch=async function(i,o){const r=await of.apply(this,arguments);try{const u=String(i&&i.url||i);if(u.includes('search_items'))r.clone().json().then(j=>window.__cap.push({u,e:j.error||0,items:j.items||[]}))}catch(e){}return r}}
if(window.__run)return 'already running';window.__run=1;

const DAYS=60; // số ngày đăng tối đa (người dùng có thể nói 70/80)
const K=JSON.parse(localStorage.aff_kwlist),log=';'+(localStorage.aff_s9log||''),todo=K.filter(k=>!log.includes(';'+k+':')),par=JSON.parse(localStorage.aff_catpar||'{}');
const P=v=>{try{const j=JSON.parse(v);if(Array.isArray(j))return j.map(String)}catch(e){}return (v||'').split(/[,\s]+/).filter(Boolean)};
const EX=new Set([...P(localStorage.aff_ex),...P(localStorage.aff_rej)]),lim=Date.now()/1000-DAYS*86400;
const bad=/fujihome|test|đừng mua|giá sỉ|không bán|quà tặng|hàng tặng|\bgift\b|phiếu bảo hành|thẻ bảo hành|thẻ tri ân|pandora box|hộp bí ẩn|sữa công thức/i;
// Phản hồi trong app thường có item_basic=null, dữ liệu nằm ở item_data
const norm=it=>{const d=it.item_data||{};return it.item_basic||(d.itemid?{itemid:d.itemid,shopid:d.shopid,ctime:d.ctime,label_ids:d.label_ids,historical_sold:(d.item_card_display_sold_count||{}).historical_sold_count,price:(d.item_card_display_price||{}).price,name:(it.item_card_displayed_asset||{}).name||''}:null)};
(async()=>{for(const kw of todo){const isCat=kw.startsWith('cat:'),id=kw.split(':')[1];let n=0,err='';
 for(const pg of (isCat?[0,1,2,3,4]:[0,1])){window.__cap=[];
  const url=isCat?'/x-cat.'+par[id]+'.'+id+'?minPrice=300000&page='+pg+'&sortBy=sales':'/search?keyword='+encodeURIComponent(kw)+'&minPrice=300000&page='+pg+'&sortBy=ctime';
  history.pushState({},'',url);dispatchEvent(new PopStateEvent('popstate',{state:{}}));
  let w=0;while(!window.__cap.length&&w<20){await new Promise(r=>setTimeout(r,500));w++}
  const cap=[...window.__cap].sort((a,b)=>b.items.length-a.items.length)[0];if(!cap){err='nocap';break}if(cap.e){err=String(cap.e);break}
  const C=JSON.parse(localStorage.aff_c9||'[]'),seen=new Set(C.map(x=>String(x.i)));
  for(const it of cap.items){const b=norm(it);if(!b||!b.itemid)continue;const iid=String(b.itemid);if(EX.has(iid)||seen.has(iid))continue;
   if(!(b.label_ids||[]).includes(1718087960))continue; // Hoa hồng Xtra
   if(b.ctime<lim)continue;const hs=b.historical_sold||0;if(hs<2||hs>299)continue;/* đã bán 2-299 */if(b.price/1e5<300000)continue;
   if(bad.test(b.name||'')||bad.test(b.brand||''))continue;
   seen.add(iid);C.push({s:b.shopid,i:b.itemid,name:(b.name||'').slice(0,80),price:Math.round(b.price/1e5),ct:b.ctime,kw});n++}
  localStorage.aff_c9=JSON.stringify(C);if(cap.items.length<60)break;await new Promise(r=>setTimeout(r,9000+Math.random()*5000))}
 localStorage.aff_s9log=(localStorage.aff_s9log||'')+kw+':'+n+(err?'('+err+')':'')+';';if(err&&err!=='nocap')break;await new Promise(r=>setTimeout(r,6000+Math.random()*4000))}
 window.__run=0;localStorage.aff_s9done='1'})();return 'started '+todo.length
