import { jsPDF } from 'jspdf'

const GREEN = [46, 106, 72]
const DARK = [24, 48, 33]
const MUTED = [102, 120, 109]

function formatDate(dateString) {
  if (!dateString) return ''
  const [year, month, day] = dateString.split('-')
  return `${month}/${day}/${year}`
}

function formatTime(timeString) {
  if (!timeString) return ''

  const [hourString, minuteString] = timeString.split(':')
  const hour = Number.parseInt(hourString, 10)
  const minute = Number.parseInt(minuteString, 10) || 0
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12

  return `${hour12}:${minute.toString().padStart(2, '0')} ${suffix}`
}

function sanitizeFilename(value) {
  return value.replace(/[<>:"/\\|?*\u0000-\u001F]/g, '').trim() || 'patient'
}

function addSectionHeading(doc, title, y) {
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.text(title, 44, y)
  doc.setLineWidth(0.7)
  doc.setDrawColor(GREEN[0], GREEN[1], GREEN[2])
  doc.line(44, y + 6, 160, y + 6)
  return y + 24
}

export function createVisitPdf(formData) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 44
  const contentWidth = pageWidth - margin * 2
  let y = 48

  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('Medfolio', margin, y)

  doc.setFontSize(12)
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
  doc.text('Internal Visit Documentation', margin + 120, y)

  y += 28
  doc.setLineWidth(1.2)
  doc.setDrawColor(GREEN[0], GREEN[1], GREEN[2])
  doc.line(margin, y, pageWidth - margin, y)

  y += 24
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.text('Visit Information', margin, y)

  y += 20
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  const infoRows = [
    ['Patient Name', `${formData.patientFirstName} ${formData.patientLastName}`.trim()],
    ['Visit Date', formatDate(formData.currentDate)],
    ['Starting Time', formatTime(formData.startTime)],
    ['Leaving Time', formatTime(formData.leavingTime)],
  ]

  infoRows.forEach(([label, value]) => {
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
    doc.text(label, margin, y)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text(value || '—', margin + 120, y)
    y += 18
  })

  y += 10
  y = addSectionHeading(doc, 'Medication Adherence', y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.text(`Number of doses missed: ${formData.dosesMissed || '0'}`, margin, y)

  y += 28
  y = addSectionHeading(doc, 'Medications Needing Refills', y)

  const medicationRows = (formData.medications || []).filter(
    (row) => row.name || row.dosage || row.refills,
  )

  if (medicationRows.length === 0) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text('No medications requiring refills were documented.', margin, y)
  } else {
    const tableTop = y + 8
    const tableWidth = contentWidth
    const columnWidths = [tableWidth * 0.42, tableWidth * 0.32, tableWidth * 0.26]
    const rowHeight = 24
    const headerY = tableTop

    doc.setFillColor(245, 248, 244)
    doc.rect(margin, headerY - 8, tableWidth, 24, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text('Name of Med', margin + 8, headerY + 8)
    doc.text('Med Dosage', margin + columnWidths[0] + 8, headerY + 8)
    doc.text('Number of Refills', margin + columnWidths[0] + columnWidths[1] + 8, headerY + 8)

    doc.setDrawColor(223, 231, 223)
    doc.setLineWidth(0.6)
    doc.line(margin, headerY + 16, margin + tableWidth, headerY + 16)

    let currentY = headerY + 24
    medicationRows.forEach((row) => {
      if (currentY + rowHeight > 780) {
        doc.addPage()
        currentY = 48
      }

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(DARK[0], DARK[1], DARK[2])
      doc.text(row.name || '—', margin + 8, currentY + 8)
      doc.text(row.dosage || '—', margin + columnWidths[0] + 8, currentY + 8)
      doc.text(row.refills || '0', margin + columnWidths[0] + columnWidths[1] + 8, currentY + 8)

      doc.line(margin, currentY + 16, margin + tableWidth, currentY + 16)
      currentY += rowHeight
    })
  }

  y += 110
  y = addSectionHeading(doc, 'Follow-Up Visit', y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.text(`Date of next visit: ${formatDate(formData.nextVisit) || '—'}`, margin, y)

  return doc.output('blob')
}

export function buildVisitFileName(formData) {
  const patientName = `${formData.patientFirstName} ${formData.patientLastName}`.trim()
  const safeName = sanitizeFilename(patientName) || 'Patient'
  const safeDate = (formData.currentDate || '').replace(/-/g, '-')
  const datePart = safeDate ? safeDate.replace(/-/g, '-') : '0000-00-00'
  return `Visit Note - ${safeName} - ${datePart}.pdf`
}
