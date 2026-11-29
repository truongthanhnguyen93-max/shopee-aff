// Bước 3 (cách mới, nhanh hơn) – Kiểm tra HH Seller ngay trên TRANG KẾT QUẢ TÌM KIẾM bằng nút "Chi tiết" của tiện ích.
// Không mở trang sản phẩm → ~4-6 giây/sp thay vì 10-12 giây, ít bị captcha hơn.
// Chạy ở tab kiểm tra (khác tab chạy 01_search.js). Lưu chuỗi này vào localStorage.aff_lc rồi chạy 1 lần để cài các hàm:
//   await (new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.aff_lc))()
// Sau đó với mỗi trang kết quả:
//   1) await __lcGo('<từ khóa>', 0)        → mở trang kết quả (pushState), trả danh sách chỉ số thẻ cần kiểm tra
//   2) với mỗi chỉ số i: const [x,y]=await __lcPrep(i)  → đóng bảng cũ, cuộn thẻ vào giữa, trả toạ độ nút "Chi tiết"
//   3) bấm chuột thật tại (x,y) bằng công cụ computer (nút nằm trong shadow DOM đóng, JS không bấm được)
//   4) await __lcRead(i)                    → chuyển bảng về tab "Hoa hồng", đọc Seller/Shopee, lưu vào aff_r
// Chỉ dùng link https://shopee.vn/product/<shopid>/<itemid>; KHÔNG bấm "Lấy link".
// Đừng chạm/cuộn màn hình khi đang chạy (toạ độ sẽ lệch).

const sl=ms=>new Promise(r=>setTimeout(r,ms));
const MINS=4,MAXS=299,TH=35000;
window.__lcCands=()=>{const C=JSON.parse(localStorage.aff_c9||'[]').concat(JSON.parse(localStorage.aff_c9b||'[]'));const M={};C.forEach(c=>M[String(c.i)]=c);return M};
window.__lcCards=()=>[...document.querySelectorAll('.lcb-host')].map((h,i)=>{const a=h.closest('a')||(h.closest('li')||h.parentElement.parentElement).querySelector('a[href*="-i."]');const m=a?(a.getAttribute('href').match(/-i\.(\d+)\.(\d+)/)||[]):[];return {i,s:m[1],id:m[2],h}});
window.__lcGo=async(kw,pg)=>{history.pushState({},'','/search?keyword='+encodeURIComponent(kw)+'&minPrice=300000&page='+(pg||0)+'&sortBy=ctime');dispatchEvent(new PopStateEvent('popstate',{state:{}}));
 for(let n=0;n<30;n++){await sl(500);if(document.querySelectorAll('.lcb-host').length>10)break}
 if(/verify|captcha/.test(location.href))return 'CAPTCHA';
 const M=__lcCands(),R=JSON.parse(localStorage.aff_r||'{}');
 return __lcCards().filter(c=>c.id&&M[c.id]&&!R[c.id]).map(c=>c.i)};
window.__lcPrep=async i=>{const host=document.querySelector('#addlivetag-product-panel-host');
 if(host&&host.shadowRoot){const x=[...host.shadowRoot.querySelectorAll('button,span,div')].find(e=>/^[×✕]$/.test((e.textContent||'').trim()));if(x)x.click()}
 const h=document.querySelectorAll('.lcb-host')[i];h.scrollIntoView({block:'center'});await sl(700);const r=h.getBoundingClientRect();
 return [Math.round(r.left+84),Math.round(r.top+r.height-10)]}; // nút "Chi tiết" cách mép trái thẻ ~84px, cách đáy ~10px
window.__lcRead=async i=>{await sl(1500);const R0=document.querySelector('#addlivetag-product-panel-host');if(!R0||!R0.shadowRoot)return 'NOPANEL';const S=R0.shadowRoot;
 const tab=[...S.querySelectorAll('button,div,span')].find(e=>(e.textContent||'').trim()==='Hoa hồng');if(tab)tab.click();await sl(800);
 const t=S.textContent;if(/tạm hết lượt/.test(t))return 'RATELIMIT';
 const m=t.match(/Seller · Shopee\s*([\d.]+)₫ · ([\d.]+)₫(?: \[([^\]]*)\])?/);
 const c=__lcCards()[i];const card=c.h.closest('li')||c.h.parentElement.parentElement;
 const sm=(card.innerText.match(/Đã bán\s*([\d.,]+k?\+?)/)||[]);const sold=sm[1]?sm[1].replace(/\./g,''):'0';
 const name=(card.innerText.split('\n').find(x=>x.length>15)||'').slice(0,100);
 const M=__lcCands(),cand=M[c.id]||{},days=cand.ct?Math.floor((Date.now()/1000-cand.ct)/86400):-1;
 const seller=m?m[1]:null;const fl=/fujihome/i.test(name)?1:(/quà tặng|hàng tặng|không bán|\[gift\]|phiếu bảo hành|thẻ bảo hành|pandora|hộp bí ẩn/i.test(name)?5:(days>60||days<0?4:0));
 const R=JSON.parse(localStorage.aff_r||'{}');R[c.id]=[sold,seller,name,fl];localStorage.aff_r=JSON.stringify(R);
 const ok=v=>/^\d+$/.test(v[0])&&+v[0]>=MINS&&+v[0]<=MAXS&&v[1]&&+v[1].replace(/\./g,'')>TH&&!v[3];
 return c.s+'/'+c.id+' b'+sold+' d'+days+' seller '+seller+(m&&m[3]?' ['+m[3]+']':'')+(fl?' F'+fl:'')+' | good '+Object.values(R).filter(ok).length};
return 'lc ready'
