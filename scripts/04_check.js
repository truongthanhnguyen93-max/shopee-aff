// Bước 3b – Kiểm tra trang sản phẩm đang mở (localStorage.aff_chkX) – bản sửa 29/11/2026
// SỬA LỖI: trước đây tìm "Đã Bán" trên cả trang nên sp 0 lượt bán bắt nhầm số ở khu gợi ý.
// Giờ chỉ đọc "Đã Bán" trong khối đầu trang (giữa "Chia sẻ:" và "Tố cáo"); không có → sold = 0.
// Ngày đăng lấy ctime của ứng viên (aff_c9/aff_c9b; khớp với ctime trong API get_pc), loại > 60 ngày (flag 4).
// Dùng browser_batch [navigate, javascript(chkX)], giãn 4-5s giữa các sp.
// KHÔNG dùng pushState sang trang sản phẩm để đọc API get_pc: bị chặn 90309999 rất nhanh.
const sl=ms=>new Promise(r=>setTimeout(r,ms));await sl(3000);
const R=JSON.parse(localStorage.aff_r||'{}');
if(/verify|captcha/i.test(location.href))return 'CAPTCHA';
const id=location.pathname.split('/').pop();let sold='NA';
for(let n=0;n<20;n++){const T=document.body.innerText;const a=T.indexOf('Chia sẻ:'),b=T.indexOf('Tố cáo',a>0?a:0);if(a>0&&b>a){const seg=T.slice(a,b);const m=seg.match(/Đã Bán\s*([\d,.]+k?\+?)/);sold=m?m[1]:'0';break}await sl(500)}
const C=JSON.parse(localStorage.aff_c9||'[]').concat(JSON.parse(localStorage.aff_c9b||'[]'));const c=C.find(x=>String(x.i)===id);const days=c?Math.floor((Date.now()/1000-c.ct)/86400):-1;
let s=null;
if(/^\d+$/.test(sold)&&+sold>=4&&+sold<=299&&days>=0&&days<=60){
 for(let n=0;n<24&&s===null;n++){
  const h=document.querySelector('#addlivetag-insights-inline');const t=h&&h.shadowRoot?h.shadowRoot.textContent:'';
  const m=t.match(/Seller\s*·\s*Shopee\s*([\d.]+)/);if(m){s=m[1];break;}
  const v=h&&h.shadowRoot&&h.shadowRoot.querySelector('.view');if(v&&/tạm hết lượt/.test(v.innerText))return 'RATELIMIT '+id;
  await sl(500);}}
const T=document.body.innerText,cut=T.search(/CHI TIẾT SẢN PHẨM/i);
const fj=/fujihome/i.test(cut>0?T.slice(0,cut):document.title)?1:(/quà tặng|hàng tặng|không bán|^gift\b|\[gift\]|phiếu bảo hành|thẻ bảo hành|pandora|hộp bí ẩn/i.test(document.title)?5:(days>60||days<0?4:0));
R[id]=[sold,s,document.title.replace(' | Shopee Việt Nam','').slice(0,100),fj];localStorage.aff_r=JSON.stringify(R);
const ok=v=>/^\d+$/.test(v[0])&&+v[0]>=4&&+v[0]<=299&&v[1]&&+v[1].replace(/\./g,'')>35000&&!v[3];
return id+' b'+sold+' d'+days+' hh'+s+(fj?' F'+fj:'')+' | good '+Object.values(R).filter(ok).length
