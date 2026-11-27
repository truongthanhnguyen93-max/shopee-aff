// Bước 2 – Xếp hàng đợi kiểm tra (localStorage.aff_qbuild)
// Gộp ứng viên 2 tab (aff_c9 + aff_c9b), bỏ ngành loại trừ, bỏ giá < 700k (hiếm khi HH > 35k),
// bỏ shop đã có ≥2 sản phẩm không đạt, nối vào cuối aff_q.
const __R=JSON.parse(localStorage.aff_r||'{}'),__b={};
JSON.parse(localStorage.aff_q||'[]').forEach(e=>{const[s,it]=e.split('/');const v=__R[it];if(v&&!(v[1]&&+v[1].replace(/\./g,'')>35000))__b[s]=(__b[s]||0)+1});
const C=JSON.parse(localStorage.aff_c9||'[]').concat(JSON.parse(localStorage.aff_c9b||'[]')),R=__R;
const KM={};C.forEach(c=>KM[c.i]=c.kw);localStorage.aff_kw=JSON.stringify(KM);
const FX=/nước hoa|perfume|parfum|\bedp\b|\bedt\b|(^|[\s\[\]\-|,(])(áo|quần|váy|đầm|giày|dép|túi xách|ví nữ|ví nam|balo|vali|nhẫn|bông tai|dây chuyền|vòng tay)(\s|$|,)/i;
const L=JSON.parse(localStorage.aff_q||'[]');const inq=new Set(L.map(e=>e.split('/')[1]));
const add=C.filter(c=>!R[c.i]&&!inq.has(String(c.i))&&+c.price>=700000&&(__b[String(c.s)]||0)<2&&!FX.test(c.name)).map(c=>c.s+'/'+c.i);
const L2=L.concat(add);localStorage.aff_q=JSON.stringify(L2);
return [C.length,add.length,L2.length]
