// Bước 3 – Kiểm tra HH Seller trên TRANG KẾT QUẢ TÌM KIẾM bằng nút "Chi tiết" của tiện ích.
// GHI CHÚ 30/11 lượt 2: cách này cần bấm chuột thật nên tab phải ở trước mặt (giành màn hình của người dùng)
// và mỗi lượt gọi chỉ được 1 sp (~10-12s). Khi người dùng đang dùng Chrome, ưu tiên scripts/07_page_check.js:
// mở trang sản phẩm ở tab nền, gộp 5 sp/lượt gọi (~12s/sp, không cần bấm), đọc cả Đã Bán + HH Seller.
// Không mở trang sản phẩm → ~5 giây/sp, ít bị captcha.
// Chạy ở tab kiểm tra. Lưu chuỗi này vào localStorage.aff_lc rồi chạy 1 lần để cài các hàm:
//   await (new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.aff_lc))()
// Vòng lặp (bản 30/11/2026):
//   1) await __next()  → mở trang kết quả của từ khóa còn ứng viên (pg 0 rồi pg 1), cuộn hết trang để thẻ nạp đủ,
//                         trả "kw pX nN NEXT [x,y]" = toạ độ nút "Chi tiết" của thẻ đầu tiên
//   2) bấm chuột thật tại (x,y) (computer left_click; nút nằm trong shadow DOM đóng)
//   3) await __step()   → đọc bảng, lưu aff_r, cuộn tới thẻ kế và trả toạ độ mới (hết trang thì tự gọi __next)
//   Lặp 2-3. Mỗi lượt browser_batch = [left_click, javascript __step()].
// Lưu ý rút ra 30/11:
//  - Thẻ chỉ có .lcb-host khi đã render: phải cuộn từ từ (400px/600ms) xuống cuối trang trước khi lấy danh sách.
//  - Danh sách thẻ đổi thứ tự khi trang nạp thêm → làm việc theo itemid, không theo chỉ số; kiểm tra tên trong bảng
//    khớp tên thẻ (MISMATCH thì cuộn lại và bấm lại).
//  - Số bán trên thẻ dạng "4 đã bán". Một số thẻ (kiểu "Mua để nhận quà", "Đánh giá shop") KHÔNG hiện số bán → ghi 'NA',
//    sau đó mở trang sản phẩm đọc "Đã Bán" (giữa "Chia sẻ:" và "Tố cáo") cho những sp NA có HH > 35k (aff_vs).
//  - "tạm hết lượt" thường chỉ áp cho 1 sp → ghi vào aff_rl, bỏ qua, làm sp kế.
// Chỉ dùng link https://shopee.vn/product/<shopid>/<itemid>; KHÔNG bấm "Lấy link". Đừng chạm/cuộn màn hình khi đang chạy.

const sl=ms=>new Promise(r=>setTimeout(r,ms));
const MINS=2,MAXS=299,TH=35000,MINP=500000;
window.__ok=v=>/^\d+$/.test(v[0])&&+v[0]>=MINS&&+v[0]<=MAXS&&v[1]&&+v[1].replace(/\./g,'')>TH&&!v[3];
window.__lcCands=()=>{const C=JSON.parse(localStorage.aff_c9||'[]').concat(JSON.parse(localStorage.aff_c9b||'[]'));const M={};C.forEach(c=>M[String(c.i)]=c);return M};
window.__lcCards=()=>[...document.querySelectorAll('.lcb-host')].map((h,i)=>{const a=h.closest('a')||(h.closest('li')||h.parentElement.parentElement).querySelector('a[href*="-i."]');const m=a?(a.getAttribute('href').match(/-i\.(\d+)\.(\d+)/)||[]):[];return {i,s:m[1],id:m[2],h}});
window.__byId=id=>__lcCards().find(c=>c.id===String(id));
window.__sold=card=>{const t=card.innerText;const m=t.match(/([\d.,]+k?\+?)\s*đã bán/i)||t.match(/Đã bán\s*([\d.,]+k?\+?)/i);return m?m[1].replace(/\./g,''):'NA'};
window.__shopGood=()=>{const M=__lcCands(),R=JSON.parse(localStorage.aff_r||'{}'),sc={};Object.entries(R).forEach(([i,v])=>{if(__ok(v)&&M[i])sc[M[i].s]=(sc[M[i].s]||0)+1});return sc};
window.__lcGo=async(kw,pg)=>{history.pushState({},'','/search?keyword='+encodeURIComponent(kw)+'&minPrice=300000&page='+(pg||0)+'&sortBy=ctime');dispatchEvent(new PopStateEvent('popstate',{state:{}}));
 for(let n=0;n<30;n++){await sl(500);if(document.querySelectorAll('.lcb-host').length>5)break}
 if(/verify|captcha/.test(location.href))return 'CAPTCHA';
 for(let y=0,n=0;n<20;y+=400,n++){scrollTo(0,y);await sl(600);if(y>document.body.scrollHeight)break}await sl(800);
 const M=__lcCands(),R=JSON.parse(localStorage.aff_r||'{}'),sc=__shopGood(),rl=JSON.parse(localStorage.aff_rl||'[]');
 return __lcCards().filter(c=>c.id&&M[c.id]&&!R[c.id]&&!rl.includes(c.id)&&M[c.id].price>=MINP&&(sc[c.s]||0)<3).map(c=>c.id)};
window.__lcPrep=async id=>{const host=document.querySelector('#addlivetag-product-panel-host');
 if(host&&host.shadowRoot){const x=[...host.shadowRoot.querySelectorAll('button,span,div')].find(e=>/^[×✕]$/.test((e.textContent||'').trim()));if(x)x.click()}
 let c=__byId(id);if(!c)return 'NOCARD';c.h.scrollIntoView({block:'center'});await sl(900);c=__byId(id);const r=c.h.getBoundingClientRect();
 return [Math.round(r.left+84),Math.round(r.top+r.height-10)]}; // nút "Chi tiết" cách mép trái thẻ ~84px, cách đáy ~10px
window.__lcRead=async id=>{await sl(1500);const R0=document.querySelector('#addlivetag-product-panel-host');if(!R0||!R0.shadowRoot)return 'NOPANEL';const S=R0.shadowRoot;
 const tab=[...S.querySelectorAll('button,div,span')].find(e=>(e.textContent||'').trim()==='Hoa hồng');if(tab)tab.click();await sl(800);
 const txt=[...S.children].filter(e=>e.tagName!=='STYLE').map(e=>e.innerText).join(' ').replace(/\s+/g,' ');
 const c=__byId(id);const card=c.h.closest('li')||c.h.parentElement.parentElement;const name=(card.innerText.split('\n').find(x=>x.length>15)||'').slice(0,100);
 const nz=s=>s.toLowerCase().replace(/[^a-z0-9à-ỹ]/g,'');if(!nz(txt).includes(nz(name).slice(0,25)))return 'MISMATCH';
 if(/tạm hết lượt/.test(txt))return 'RATELIMIT';
 const m=txt.match(/Seller · Shopee\s*([\d.]+)₫ · ([\d.]+)₫(?: \[([^\]]*)\])?/);const sold=__sold(card);
 const cand=__lcCands()[c.id]||{},days=cand.ct?Math.floor((Date.now()/1000-cand.ct)/86400):-1;
 const seller=m?m[1]:null;const fl=/fujihome/i.test(name)?1:(/quà tặng|hàng tặng|không bán|\[gift\]|phiếu bảo hành|thẻ bảo hành|pandora|hộp bí ẩn/i.test(name)?5:(days>60||days<0?4:0));
 const R=JSON.parse(localStorage.aff_r||'{}');R[c.id]=[sold,seller,name,fl];localStorage.aff_r=JSON.stringify(R);
 return c.id+' b'+sold+' d'+days+' s'+seller+(fl?' F'+fl:'')+' |good '+Object.values(R).filter(__ok).length};
window.__kwTodo=()=>{const M=__lcCands(),R=JSON.parse(localStorage.aff_r||'{}'),done=JSON.parse(localStorage.aff_lcdone||'[]'),cnt={};Object.values(M).forEach(c=>{if(!R[c.i]&&c.price>=MINP)cnt[c.kw]=(cnt[c.kw]||0)+1});return Object.entries(cnt).filter(([k])=>!done.includes(k)).sort((a,b)=>b[1]-a[1])};
window.__next=async()=>{const t0=Date.now(),log=[];while(Date.now()-t0<25000){const T=__kwTodo();if(!T.length)return 'NOKW';const kw=T[0][0];const st=JSON.parse(localStorage.aff_lcst||'{}');const pg=st[kw]||0;
 const L=await __lcGo(kw,pg);if(L==='CAPTCHA')return 'CAPTCHA';
 if(pg>=1){const d=JSON.parse(localStorage.aff_lcdone||'[]');d.push(kw);localStorage.aff_lcdone=JSON.stringify(d)}else{st[kw]=1;localStorage.aff_lcst=JSON.stringify(st)}
 if(L.length){window.__L=L;window.__k=0;return kw+' p'+pg+' n'+L.length+' NEXT '+JSON.stringify(await __lcPrep(L[0]))}log.push(kw+pg)}return 'TIME '+log.join(',')};
window.__step=async()=>{const id=__L[__k];let r=await __lcRead(id);
 if(r==='NOPANEL'||r==='MISMATCH')return r+' '+JSON.stringify(await __lcPrep(id));
 if(r==='RATELIMIT'){const rl=JSON.parse(localStorage.aff_rl||'[]');rl.push(id);localStorage.aff_rl=JSON.stringify(rl);r='RL '+id}
 __k++;return r+' >> '+(__k<__L.length?JSON.stringify(await __lcPrep(__L[__k])):await __next())};
// Đọc "Đã Bán" trên trang sản phẩm cho sp NA (browser_batch [navigate, javascript] ở tab còn lại):
localStorage.aff_vs="const sl=ms=>new Promise(r=>setTimeout(r,ms));await sl(2500);if(/verify|captcha/i.test(location.href))return 'CAPTCHA';const id=location.pathname.split('/').pop();let sold='NA2';for(let n=0;n<20;n++){const T=document.body.innerText;const a=T.indexOf('Chia sẻ:'),b=T.indexOf('Tố cáo',a>0?a:0);if(a>0&&b>a){const m=T.slice(a,b).match(/Đã Bán\\s*([\\d,.]+k?\\+?)/);sold=m?m[1].replace(/\\./g,''):'0';break}await sl(500)}const R=JSON.parse(localStorage.aff_r);if(R[id]&&sold!=='NA2')R[id][0]=sold;localStorage.aff_r=JSON.stringify(R);return id+':'+sold";
localStorage.aff_lcdone='[]';localStorage.aff_lcst='{}';
return 'lc ready'
