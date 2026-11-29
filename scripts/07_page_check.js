// Bước 3 (cách chạy nền, 30/11/2026) – mở trang sản phẩm ở tab nền, đọc "Đã Bán" (giữa "Chia sẻ:" và "Tố cáo")
// và HH Seller từ tiện ích (#addlivetag-insights-inline). Không cần bấm chuột → không giành màn hình người dùng.
// Lưu chuỗi này vào localStorage.aff_pc. Mỗi lượt browser_batch gộp 5 sp:
//   [navigate https://shopee.vn/product/<shopid>/<itemid>, javascript: await (new (Object.getPrototypeOf(async function(){}).constructor)(localStorage.aff_pc))()] x5
// Hàng đợi: ứng viên giá ≥500k, xếp giá giảm dần, bỏ trùng giữa aff_c9 và aff_c9b.
// Chỉ đợi HH khi đã bán 2-299 và ≤60 ngày (đỡ tốn thời gian). Tên sp lấy từ ứng viên (document.title thường chưa nạp).
// Lượt 30/11: 70 sp, ~12s/sp, không gặp captcha.
const sl=ms=>new Promise(r=>setTimeout(r,ms));await sl(2500);
if(/verify|captcha/i.test(location.href))return 'CAPTCHA';
const id=location.pathname.split('/').pop();let sold='NA';
for(let n=0;n<20;n++){const T=document.body.innerText;const a=T.indexOf('Chia sẻ:'),b=T.indexOf('Tố cáo',a>0?a:0);if(a>0&&b>a){const m=T.slice(a,b).match(/Đã Bán\s*([\d,.]+k?\+?)/);sold=m?m[1].replace(/\./g,''):'0';break}await sl(500)}
const C=JSON.parse(localStorage.aff_c9||'[]').concat(JSON.parse(localStorage.aff_c9b||'[]'));const c=C.find(x=>String(x.i)===id);const days=c?Math.floor((Date.now()/1000-c.ct)/86400):-1;
let s=null;
if(/^\d+$/.test(sold)&&+sold>=2&&+sold<=299&&days>=0&&days<=60){
 for(let n=0;n<24&&s===null;n++){const h=document.querySelector('#addlivetag-insights-inline');const t=h&&h.shadowRoot?h.shadowRoot.textContent:'';
  const m=t.match(/Seller\s*·\s*Shopee\s*([\d.]+)/);if(m){s=m[1];break}
  if(/tạm hết lượt/.test(t))return 'RATELIMIT '+id;await sl(500)}}
const T=document.body.innerText,cut=T.search(/CHI TIẾT SẢN PHẨM/i);
const fj=/fujihome/i.test(cut>0?T.slice(0,cut):document.title)?1:(/quà tặng|hàng tặng|không bán|^gift\b|\[gift\]|phiếu bảo hành|thẻ bảo hành|pandora|hộp bí ẩn/i.test(document.title)?5:(days>60||days<0?4:0));
const R=JSON.parse(localStorage.aff_r||'{}');R[id]=[sold,s,document.title.replace(' | Shopee Việt Nam','').slice(0,100),fj];localStorage.aff_r=JSON.stringify(R);
const ok=v=>/^\d+$/.test(v[0])&&+v[0]>=2&&+v[0]<=299&&v[1]&&+v[1].replace(/\./g,'')>35000&&!v[3];
return id+' b'+sold+' d'+days+' hh'+s+(fj?' F'+fj:'')+' |good '+Object.values(R).filter(ok).length
