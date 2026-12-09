import { jsPDF } from 'jspdf'
import { fmtDate } from './supabase'

let logoCache = null
async function loadLogo() {
  if (logoCache) return logoCache
  const res = await fetch('/logo-mara.jpg')
  const blob = await res.blob()
  logoCache = await new Promise((resolve) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result)
    r.readAsDataURL(blob)
  })
  return logoCache
}

/**
 * Jana e-sijil penghargaan (PDF) untuk pencapaian yang telah diluluskan.
 * @param {object} a pencapaian (dengan staff, unit)
 * @param {string} reviewerName nama ketua unit yang meluluskan
 * @param {{download?: boolean}} opts
 */
export async function generateCertificate(a, reviewerName, { download = true } = {}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = 297
  const H = 210
  const blue = [29, 95, 168]
  const red = [218, 37, 41]

  // bingkai
  doc.setDrawColor(...blue)
  doc.setLineWidth(3)
  doc.rect(8, 8, W - 16, H - 16)
  doc.setDrawColor(...red)
  doc.setLineWidth(0.8)
  doc.rect(13, 13, W - 26, H - 26)

  const logo = await loadLogo()
  doc.addImage(logo, 'JPEG', W / 2 - 18, 20, 36, 36)

  doc.setTextColor(...blue)
  doc.setFont('times', 'bold')
  doc.setFontSize(30)
  doc.text('SIJIL PENGHARGAAN', W / 2, 68, { align: 'center' })

  doc.setTextColor(...red)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text('MAJLIS AMANAH RAKYAT (MARA) NEGERI PULAU PINANG', W / 2, 77, { align: 'center' })

  doc.setTextColor(60, 60, 60)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(13)
  doc.text('Dengan ini disahkan bahawa', W / 2, 87, { align: 'center' })

  doc.setTextColor(0, 0, 0)
  doc.setFont('times', 'bold')
  doc.setFontSize(24)
  doc.text((a.staff?.full_name || '').toUpperCase(), W / 2, 100, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(12)
  doc.setTextColor(60, 60, 60)
  doc.text(a.unit?.name || '', W / 2, 108, { align: 'center' })

  doc.setFontSize(13)
  doc.text('telah dianugerahkan penghargaan atas pencapaian', W / 2, 121, { align: 'center' })

  doc.setTextColor(...red)
  doc.setFont('times', 'bolditalic')
  doc.setFontSize(18)
  const titleLines = doc.splitTextToSize(`"${a.title}"`, 230)
  doc.text(titleLines, W / 2, 132, { align: 'center' })

  doc.setTextColor(60, 60, 60)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  const y = 132 + titleLines.length * 8
  doc.text(`Kategori: ${a.category}   |   Tarikh pencapaian: ${fmtDate(a.achieved_on)}`, W / 2, y, {
    align: 'center',
  })

  // tandatangan
  doc.setDrawColor(0, 0, 0)
  doc.setLineWidth(0.3)
  doc.line(W / 2 - 40, 178, W / 2 + 40, 178)
  doc.setTextColor(0, 0, 0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text(reviewerName || 'Ketua Unit', W / 2, 184, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text(`Ketua ${a.unit?.name || 'Unit'}, MARA Negeri Pulau Pinang`, W / 2, 189, { align: 'center' })

  doc.setFontSize(9)
  doc.setTextColor(110, 110, 110)
  doc.text(`No. Sijil: ${a.cert_no}`, 20, 190)
  doc.text(`Tarikh dikeluarkan: ${fmtDate(a.reviewed_at)}`, W - 20, 190, { align: 'right' })
  doc.text('Sijil ini dijana secara elektronik dan tidak memerlukan tandatangan.', W / 2, 195, {
    align: 'center',
  })

  const fileName = `e-sijil-${a.cert_no.replaceAll('/', '-')}.pdf`
  if (download) doc.save(fileName)
  return doc
}
