// Bước 3b – Kiểm tra trang sản phẩm đang mở (localStorage.aff_chkX)
// Đọc "Đã bán" và HH Seller từ tiện ích, lưu aff_r[id]=[sold,hh,title,flag]. Không tự chuyển trang:
// dùng browser_batch [navigate, javascript(chkX), navigate, ...] để tránh lỗi "Couldn't determine which page".
// Tiện ích có giới hạn lượt: thấy "tạm hết lượt" thì trả RATELIMIT, không lưu, chờ vài phút rồi kiểm lại.
const sl=ms=>new Promise(r=>setTimeout(r,ms));await sl(3500);
const R=JSON.parse(localStorage.aff_r||'{}');
if(/verify|captcha/i.test(location.href))return 'CAPTCHA';
const id=location.pathname.split('/').pop();let sold='NA';
for(let n=0;n<16;n++){const m=document.body.innerText.match(/Đã Bán\s*([\d,.]+k?\+?)/);if(m){sold=m[1];break;}await sl(500);}
let s=null;
if(/^\d+$/.test(sold)&&+sold>=1&&+sold<=199){
 for(let n=0;n<24&&s===null;n++){
  const h=document.querySelector('#addlivetag-insights-inline');const t=h&&h.shadowRoot?h.shadowRoot.textContent:'';
  const m=t.match(/Seller\s*·\s*Shopee\s*([\d.]+)/);if(m){s=m[1];break;}
  const b=document.querySelector('#shopee-commission-badge');
  if(b&&n>=6){b.click();await sl(1500);s=(document.body.innerText.match(/Hoa hồng Seller:\s*([\d.]+)/)||[])[1]||null;b.click();if(s)break;}
  await sl(500);}}
{const h=document.querySelector('#addlivetag-insights-inline');const v=h&&h.shadowRoot&&h.shadowRoot.querySelector('.view');
 if(s===null&&v&&/tạm hết lượt/.test(v.innerText))return 'RATELIMIT '+id}
const T=document.body.innerText,cut=T.search(/CHI TIẾT SẢN PHẨM/i);
const fj=/fujihome/i.test(cut>0?T.slice(0,cut):document.title)?1:(/qu[àà] tặng|không bán|^gift\b|\[gift\]|phiếu bảo hành|thẻ bảo hành|pandora/i.test(document.title)?5:0);
R[id]=[sold,s,document.title.replace(' | Shopee Việt Nam','').slice(0,100),fj];localStorage.aff_r=JSON.stringify(R);
const ok=v=>/^\d+$/.test(v[0])&&+v[0]>=1&&+v[0]<=199&&v[1]&&+v[1].replace(/\./g,'')>35000&&!v[3];
return id+' b'+sold+' hh'+s+(fj?' F'+fj:'')+' | good '+Object.values(R).filter(ok).length
