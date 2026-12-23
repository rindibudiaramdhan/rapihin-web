import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {readFileSync} from 'node:fs'
export async function pdf(e,total='38.000'){
 const {assert:a,loc:l,snap}=e
 const file=e.artifact('struk.pdf')
 await e.page.emulateMedia({media:'print'})
 await snap('cetak')
 await e.page.pdf({path:file,format:'A4',preferCSSPageSize:true,printBackground:false})
 await e.page.emulateMedia({media:'screen'})
 const doc=await getDocument({data:new Uint8Array(readFileSync(file)),useSystemFonts:true}).promise
 try{
 a.equal(doc.numPages,1)
 const pg=await doc.getPage(1)
 const content=(await pg.getTextContent()).items.map(x=>x.str).join(' ')
 a.ok(content.includes(total)&&content.includes(await l('.invoice h1+p').innerText()),content)
 a.match(content,/DEMO/);a.doesNotMatch(content,/WhatsApp|Pelanggan|Jl\.|Contoh|Beranda|Cetak Struk|Informasi Pelanggan|Profil|Kembali/)
 }finally{await doc.destroy()}
}
