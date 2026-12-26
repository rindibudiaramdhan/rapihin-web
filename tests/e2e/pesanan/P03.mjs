import {regression} from './regression.mjs'
export default function(e){
 const {test,assert:a,loc:l,button:b,click:c,visible:v,has,login,goto,orders,snap,viewport,fit}=e
 const path='/customer/pesanan/baru',empty='?demo=kosong'
 const start=async(q='')=>{await login();await goto(path+q);await v('#amount')}
 const photo=async()=>{await b('Ambil foto demo');await b('Gunakan foto');await v('.photo-zone img')}
 const select=i=>l('[name=service]').nth(i).check()
 const amount=x=>l('#amount').fill(String(x))
 const total=async n=>a.equal(+((await l('.customer-quote strong').innerText()).replace(/\D/g,'')),n)
 const send=()=>c('.create-order button.main')
 const twice=async()=>{await l('.create-order button.main').evaluate(el=>{el.click();el.click()});await v('#pesanan-aktif')}
 const office=async()=>{await b('Ubah Alamat');await b('Kantor');await b('Gunakan alamat');await has('Kiki Contoh')}
 const file=(mimeType,buffer)=>l('[type=file]').setInputFiles({name:'contoh.'+mimeType.split('/')[1],mimeType,buffer})
 test('I03 U03',async id=>{
 await start('?gagal=lokasi')
 await total(45000);await select(1);await total(50000);await select(2);await amount(2);await total(40000);await select(0)
 for(const r of await l('[name=perfume]').all()){await r.check();a.equal(await l('[name=perfume]:checked').count(),1);await total(45000)}
 await snap('pilihan')
 if(id==='I03'){
 await office();await b('Gunakan Lokasi Saat Ini');await has('Lokasi tidak ditemukan')
 await file('image/jpeg',Buffer.from('bad'));await has('belum bisa dibaca');await send();a.equal((await orders()).length,0);await snap('gagal')
 await photo();await twice();a.equal((await orders()).filter(x=>x.id==='RPH-1049').length,1);await snap('tersimpan')
 await b('Pesan Lagi');await v('#amount');a.equal(await l('.photo-zone img,.rating').count(),0);await snap('ulang')
 e.page=await e.ctx.newPage();await login('mitra');await v('#task-RPH-1049');await snap('mitra')
 }
 return 'Reguler 45.000 → Hanger 50.000 → Sensitif 40.000 → Reguler 45.000, empat aroma tunggal.'+(id==='I03'?' Foto rusak dan lokasi gagal tanpa ID, klik ganda menghasilkan satu RPH-1049 di Mitra, draf ulang bersih.':'')
 })
 test('U01 U02',async id=>{
 await goto(path);await e.page.waitForURL('**/customer/login');await login();await c('.order-cta');await v('#amount')
 const size=await l('.intro').boundingBox()
 a.equal(size.width,1216);a.equal(size.x,32);a.equal((await l('header').boundingBox()).height,64)
 a.equal(Math.round((await l('.create-order section').nth(1).boundingBox()).y-size.y-size.height),24)
 await snap();await c('.account-trail a');await v('#pesanan-aktif')
 await goto('/customer'+empty);await b('Buat Pesanan');await v('#amount');a.ok(e.page.url().includes('demo=kosong'))
 await c('.customer-profile-trigger');await c('.profile-link');await v('.account-create');await c('.account-create');await v('#amount')
 await c('footer a');await v('#pesanan-aktif');await goto(path+empty);await c('.customer-nav a:last-child');await v('.help-page');a.equal((await orders(true)).length,0)
 return 'Tamu ke login, akses beranda, profil, mode kosong dan bantuan aktif. Header 64 px, lebar 1216, margin 32 dan sela 24. Nol pesanan.'
 })
 test('U04',async()=>{
 await start()
 for(const [n,ok] of [[0,false],[.5,true],[30.1,false],[1.5,false],[2,true]]){
 if(n===1.5)await select(2)
 await amount(n);a.equal(await l('#amount').evaluate(el=>el.checkValidity()),ok)
 if(ok){await total(n===2?40000:17000);await snap('nilai-'+n)}
 }
 return '0 dan 30,1 kg serta 1,5 pcs ditolak. 0,5 kg Rp17.000, 2 pcs Rp40.000.'
 })
 test('U05 U06',async id=>{
 await start()
 if(id==='U05'){await b('Ambil foto demo');await b('Ambil ulang');await b('Gunakan foto');await snap('contoh')}
 else for(const [type,data,msg] of [['image/png',1,'belum bisa'],['text/plain',2,'Pilih foto'],['image/png',5000001,'Pilih foto']]){
 await file(type,Buffer.alloc(data));await has(msg);await snap('tolak-'+data)
 }
 const type=id==='U05'?'image/jpeg':'image/png'
 const buf=Buffer.from(await e.page.evaluate(t=>{const cv=document.createElement('canvas');cv.width=960;return cv.toDataURL(t).split(',')[1]},type),'base64')
 await file(type,buf);await file(type,buf);await v('.photo-zone img')
 a.equal(await l('.photo-zone img').evaluate(el=>el.naturalWidth),480);await snap('valid');await b('Hapus foto');await send();await has('Tambahkan satu')
 if(id==='U05'){await goto(path+'?gagal=kamera');await b('Ambil foto demo');await has('Kamera simulasi tidak');await snap('kamera')}
 return type+' terakhir 480 px, hapus mewajibkan foto lagi. '+(id==='U05'?'Kamera gagal menampilkan opsi unggah.':'File rusak, format salah dan >5 MB ditolak.')
 })
 test('U07',async()=>{
 await start();await office();await b('Gunakan Lokasi Saat Ini');await has('Lokasi Demo');await snap('sukses')
 await goto(path+'?gagal=lokasi');await office();await b('Gunakan Lokasi Saat Ini');await has('Lokasi tidak');await has('Kiki Contoh');await snap('gagal')
 await b('Ubah Alamat');await l('dialog textarea').fill('Koreksi');await b('Gunakan alamat');await has('Koreksi');await e.page.reload();await has('Rani Contoh')
 return 'K1 → lokasi demo, gagal tetap K1, koreksi diterapkan, muat ulang kembali R1.'
 })
 test('U08',async()=>{
 await login();await e.page.clock.setFixedTime(new Date('2026-12-23T05:00Z'));await goto(path)
 const d=l('[type=date]'), slots=l('[name=slot]')
 await d.fill('2026-12-22');a.ok(await d.evaluate(el=>!el.checkValidity()))
 await d.fill('2026-12-23');a.ok(await slots.first().isDisabled());await slots.nth(1).check();await snap('siang')
 await d.fill('2026-12-24');for(const s of await slots.all())await s.check()
 await l('.create-order textarea').fill('Lipat');await has('Lipat');await snap('besok')
 return '12.00 WIB, kemarin dan pagi ditolak. Siang dan tiga slot besok aktif. Catatan Lipat.'
 })
 test('U09 U10 U11',async id=>{
 await start(empty+(id==='U10'?'&gagal=pesanan':''))
 if(id==='U11'){await amount(7);await e.page.reload();await v('#amount');a.equal(await l('#amount').inputValue(),'5')}
 await send();await has('Tambahkan satu');a.equal(await l('button:focus').innerText(),'Ambil foto demo')
 await photo();await l('[name=method]').last().check();await l('.create-order textarea').fill('Rapi')
 a.equal(await l('.facts dd').count(),6);a.match(await l('.facts').innerText(),/Transfer Bank[\s\S]*Rapi/);await snap('draf')
 if(id==='U10'){await send();await has('gagal dibuat');a.equal((await orders(true)).length,0);await snap('gagal')}
 await twice();await e.page.reload();await v('#pesanan-aktif')
 const data=await orders(true),o=data[0];a.deepEqual([data.length,o.status,o.method,o.activity.length],[1,'requested','',1]);await snap('sukses')
 if(id==='U11'){await e.page.evaluate(k=>localStorage.removeItem(k+'.empty'),e.key);await goto(path+empty);a.equal((await orders(true)).length,0);await photo();await twice();a.equal((await orders(true)).length,1)}
 if(id==='U10'){await goto(path+empty);await e.page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('kuota')}});await photo();await twice();await v('.customer-notice.warning');a.equal(await l('.active-order').count(),2);await snap('sementara')}
 return 'Tanpa foto fokus kembali. Enam baris, dua klik → satu requested, method kosong, satu aktivitas setelah refresh.'+(id==='U10'?' Gagal awal nol, ulang berhasil. Kuota diblokir dua baris dan peringatan.':id==='U11'?' Reset 0 → 1.':'')
 })
 test('U12 U13',async id=>{
 const pcs=id==='U12',buyer=e.page
 await start();if(pcs){await select(2);await l('[name=method]').last().check()}
 await amount(pcs?2:3);await total(pcs?40000:31000);await photo();await l('.create-order textarea').fill('Lipat rapi');await twice()
 e.page=await e.ctx.newPage();await login('mitra');const card=l('#task-RPH-1049')
 for(const t of ['Terima Pesanan','Mulai penjemputan','Detail'])await b(t,card)
 await has('Lipat rapi');await b(pcs?'Tiba di Lokasi & Catat Jumlah':'Tiba di Lokasi & Timbang Pakaian',l('.pickup'))
 await l('dialog[open] input').fill(pcs?'3':'4');await snap('mitra');await b(pcs?'Simpan jumlah':'Simpan berat')
 e.page=buyer;const row=l('[data-order=RPH-1049]');await b('Tinjau harga',row);await v('.price-review')
 if(pcs)a.doesNotMatch(await l('dialog[open]').innerText(),/\bkg\b/i)
 await snap('harga');await b('Setujui harga');await b('Bayar sekarang',row)
 const m=pcs?'Virtual Account':'QRIS';await has(m)
 await b('Simulasikan pembayaran gagal');a.equal((await orders())[0].status,'payment');await b('Ganti Metode dan Ulangi');await c('dialog[open] a');await b('Konfirmasi Pembayaran');await c('.success .back-orders');await v('#pesanan-aktif');await c('.history-toggle')
 const o=(await orders())[0];a.deepEqual([o.status,o.total,o.method],['paid',pcs?55000:38000,m])
 if(!pcs){await c('[data-order=RPH-1035] .order-link');await has('10.000');await snap('linen')}
 return m+' gagal tetap payment lalu paid Rp'+o.total+' dan catatan Mitra terbaca.'
 })
 test('U14',async()=>{
 await start()
 for(const dims of [[1023,768],[390,844],[320,667]]){
 await viewport(...dims);await b('Ubah Alamat');await e.page.keyboard.press('Tab');await e.page.keyboard.press('Shift+Tab');await e.page.keyboard.press('Escape')
 a.equal(await l('button:focus').innerText(),'Ubah Alamat');await b('Ubah Alamat');await l('dialog textarea').fill('X'.repeat(195));await b('Gunakan alamat')
 await l('[name=service]').first().focus();await e.page.keyboard.press('ArrowDown');await total(50000);await fit();await snap('layar')
 }
 return '1023, 390 dan 320 px muat, fokus kembali, panah radio memilih Hanger.'
 })
 test('U15',async()=>{await login();await c('.customer-profile-trigger');await c('.profile-link');await c('.account-create');await v('#amount');await snap();return regression(e.page,'^(AL-|E2E-)')})
}
