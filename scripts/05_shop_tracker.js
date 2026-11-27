// Theo dõi shop: đọc sản phẩm mới nhất của từng shop, phân loại tần suất ra hàng.
// Chạy trong tab shopee.vn. Đầu vào: localStorage.sw_map = {code:{shopid,name}} (đã giải link rút gọn).
// Giải link s.shopee.vn: iframe cùng origin → f.contentWindow.location.pathname
//   (/username → gọi get_shop_base_v2 qua pushState '/<username>' để lấy shopid).
// Kết quả: sw_res[shopid]={name,items:[{i,ct,s,p,n}]}, xếp lại theo ctime (KHÔNG tin itemid tăng dần).
// LƯU Ý: bản đóng gói lại từ cách làm ngày 27/11, cần chạy thử lần đầu.

if(!window.__h2){window.__h2=1;window.__c2=[];
 const op=XMLHttpRequest.prototype.open,sd=XMLHttpRequest.prototype.send;
 XMLHttpRequest.prototype.open=function(m,u){this.__u=u;return op.apply(this,arguments)};
 XMLHttpRequest.prototype.send=function(){this.addEventListener('load',()=>{try{const u=String(this.__u);if(/get_shop_base|search_items/.test(u))window.__c2.push({u,j:JSON.parse(this.responseText)})}catch(e){}});return sd.apply(this,arguments)};
 const of=window.fetch;window.fetch=async function(i,o){const r=await of.apply(this,arguments);try{const u=String(i&&i.url||i);if(/get_shop_base|search_items/.test(u))r.clone().json().then(j=>window.__c2.push({u,j}))}catch(e){}return r}}
if(window.__swrun)return 'running';window.__swrun=1;
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const MAP=JSON.parse(localStorage.sw_map||'{}'),RES=JSON.parse(localStorage.sw_res||'{}');
const shops=[...new Set(Object.values(MAP).map(m=>String(m.shopid)).filter(Boolean))].filter(s=>!RES[s]||!RES[s].done);
const norm=it=>{const d=it.item_data||{};const b=it.item_basic;if(b)return{i:b.itemid,ct:b.ctime,s:b.historical_sold,p:Math.round(b.price/1e5),n:b.name};
 return d.itemid?{i:d.itemid,ct:d.ctime,s:(d.item_card_display_sold_count||{}).historical_sold_count,p:Math.round(((d.item_card_display_price||{}).price||0)/1e5),n:((it.item_card_displayed_asset||{}).name||'').slice(0,80)}:null};
(async()=>{for(const sid of shops){const r=RES[sid]||{items:[]};
 for(const pg of [0,1]){window.__c2=[];
  history.pushState({},'','/search?page='+pg+'&shop='+sid+'&sortBy=ctime');dispatchEvent(new PopStateEvent('popstate',{state:{}}));
  let w=0;while(!window.__c2.some(x=>/search_items/.test(x.u))&&w<24){await sl(500);w++}
  const cap=window.__c2.filter(x=>/search_items/.test(x.u)).map(x=>x.j).sort((a,b)=>(b.items||[]).length-(a.items||[]).length)[0];
  if(!cap||cap.error){r.err=cap?String(cap.error):'nocap';break}
  const its=(cap.items||[]).map(norm).filter(Boolean);r.items=r.items.concat(its);
  // Trang 2 chỉ đọc khi toàn bộ trang 1 nằm trong cửa sổ theo dõi (21 ngày)
  const old=Date.now()/1000-21*86400;if(!its.length||its.some(x=>x.ct<old))break;
  await sl(8000+Math.random()*4000)}
 r.done=1;RES[sid]=r;localStorage.sw_res=JSON.stringify(RES);await sl(6000+Math.random()*4000)}
 window.__swrun=0;localStorage.sw_fin='1'})();return 'started '+shops.length

// Phân loại (chạy sau khi xong): với mỗi shop, items xếp theo ct giảm dần
//  - newest = ct lớn nhất; days = (now-newest)/86400
//  - n5 = số sp trong 5 ngày; n21 = trong 21 ngày; weeks = số tuần trong 4 tuần qua có sp mới
//  - HAY RA: weeks==4 (khá đều: 3) | LÂU KHÔNG RA: days>21 | loại hẳn: days>60
