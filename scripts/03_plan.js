// Bước 3a – Chọn N sản phẩm kế tiếp cần kiểm tra (localStorage.aff_plan, tham số N)
// Giới hạn: mỗi shop 3 sp đạt, bỏ shop có ≥2 sp không đạt. KHÔNG giới hạn số sp mỗi từ khóa (từ 29/11/2026).
// Trả về "shopid/itemid,..." – trả bằng JSON.stringify(x.split(',')) để không bị chặn dãy số dài.
const L=JSON.parse(localStorage.aff_q),KM=JSON.parse(localStorage.aff_kw),R=JSON.parse(localStorage.aff_r);
const ok=v=>/^\d+$/.test(v[0])&&+v[0]>=2&&+v[0]<=299&&v[1]&&+v[1].replace(/\./g,'')>35000&&!v[3];
const cnt={},sc={},bad={};
L.forEach(e=>{const[s,i]=e.split('/');const v=R[i];if(!v)return;if(ok(v)){cnt[KM[i]]=(cnt[KM[i]]||0)+1;sc[s]=(sc[s]||0)+1}else bad[s]=(bad[s]||0)+1});
const out=[];for(const e of L){const[s,i]=e.split('/');if(R[i])continue;const k=KM[i];
 if((sc[s]||0)>=3||(bad[s]||0)>=2)continue;
 out.push(e);if(out.length>=N)break}
return out.join(',')
