// Bước 3a – Chọn N sản phẩm kế tiếp cần kiểm tra (localStorage.aff_plan, tham số N)
// Tôn trọng giới hạn: mỗi từ khóa aff_cap (2), mỗi shop 3 sp đạt, bỏ shop có ≥2 sp không đạt.
// Trả về "shopid/itemid,..." – trả bằng JSON.stringify(x.split(',')) để không bị chặn dãy số dài.
const L=JSON.parse(localStorage.aff_q),KM=JSON.parse(localStorage.aff_kw),R=JSON.parse(localStorage.aff_r);
const ok=v=>/^\d+$/.test(v[0])&&+v[0]>=1&&+v[0]<=199&&v[1]&&+v[1].replace(/\./g,'')>35000&&!v[3];
const cnt={},sc={},bad={};
L.forEach(e=>{const[s,i]=e.split('/');const v=R[i];if(!v)return;if(ok(v)){cnt[KM[i]]=(cnt[KM[i]]||0)+1;sc[s]=(sc[s]||0)+1}else bad[s]=(bad[s]||0)+1});
const out=[];for(const e of L){const[s,i]=e.split('/');if(R[i])continue;const k=KM[i];
 if((cnt[k]||0)>=+localStorage.aff_cap||(sc[s]||0)>=3||(bad[s]||0)>=2)continue;
 if(out.filter(x=>KM[x.split('/')[1]]===k).length+(cnt[k]||0)>=+localStorage.aff_cap)continue;
 out.push(e);if(out.length>=N)break}
return out.join(',')
