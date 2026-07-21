import { jsPDF } from 'jspdf'
import { calculateVisitLength } from './timeUtils'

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

export function createVisitPdf(formData) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 44
  const topMargin = 48
  const bottomMargin = 48
  const contentWidth = pageWidth - margin * 2
  const lineHeight = 14
  const sectionSpacing = 18
  const TABLE_TOP_GAP = 8
  const TABLE_BOTTOM_GAP = 36
  const tableRowHeight = 24
  const tableHeaderHeight = 24

  let y = topMargin

  const ensurePageSpace = (requiredHeight) => {
    if (y + requiredHeight > pageHeight - bottomMargin) {
      doc.addPage()
      y = topMargin
    }
  }

  const drawTextLine = (label, value) => {
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
    doc.text(label, margin, y)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text(value || '—', margin + 120, y)
    y += 18
  }

  const drawSectionHeading = (title, requiredHeight = 0) => {
    ensurePageSpace(tableHeaderHeight + requiredHeight)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text(title, margin, y)
    doc.setLineWidth(0.7)
    doc.setDrawColor(GREEN[0], GREEN[1], GREEN[2])
    doc.line(margin, y + 6, pageWidth - margin - 84, y + 6)
    y += 24
  }

  const drawWrappedText = (text) => {
    const lines = doc.splitTextToSize(text, contentWidth)
    const requiredHeight = lines.length * lineHeight
    ensurePageSpace(requiredHeight)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text(lines, margin, y)
    y += requiredHeight
  }

  const drawMedicationTable = (rows) => {
    const tableWidth = contentWidth
    const columnWidths = [tableWidth * 0.42, tableWidth * 0.32, tableWidth * 0.26]
    const drawTableHeader = () => {
      ensurePageSpace(tableHeaderHeight)
      doc.setFillColor(245, 248, 244)
      doc.rect(margin, y, tableWidth, tableHeaderHeight, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.setTextColor(DARK[0], DARK[1], DARK[2])
      doc.text('Name of Med', margin + 8, y + 16)
      doc.text('Med Dosage', margin + columnWidths[0] + 8, y + 16)
      doc.text('Number of Refills', margin + columnWidths[0] + columnWidths[1] + 8, y + 16)
      doc.setDrawColor(223, 231, 223)
      doc.setLineWidth(0.5)
      doc.line(margin, y + tableHeaderHeight + 1, margin + tableWidth, y + tableHeaderHeight + 1)
      y += tableHeaderHeight
    }

    drawTableHeader()

    rows.forEach((row) => {
      if (y + tableRowHeight > pageHeight - bottomMargin) {
        doc.addPage()
        y = topMargin
        drawTableHeader()
      }

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10)
      doc.setTextColor(DARK[0], DARK[1], DARK[2])
      doc.text(row.name || '—', margin + 8, y + 16)
      doc.text(row.dosage || '—', margin + columnWidths[0] + 8, y + 16)
      doc.text(row.refills || '0', margin + columnWidths[0] + columnWidths[1] + 8, y + 16)
      doc.line(margin, y + 20, margin + tableWidth, y + 20)
      y += tableRowHeight
    })

    return y
  }

  const drawConditionalSection = (title, fieldValue) => {
    const text = fieldValue?.trim()
    if (!text) return false
    drawSectionHeading(title)
    drawWrappedText(text)
    return true
  }

  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('MedFolio', margin, y)

  doc.setFontSize(12)
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2])
  doc.text('Internal Visit Documentation', margin + 120, y)

  y += 28
  doc.setLineWidth(1.2)
  doc.setDrawColor(GREEN[0], GREEN[1], GREEN[2])
  doc.line(margin, y, pageWidth - margin, y)

  y += 24
  drawSectionHeading('Visit Information')

  drawTextLine('Patient Name', `${formData.patientFirstName} ${formData.patientLastName}`.trim())
  drawTextLine('Visit Date', formatDate(formData.currentDate))
  drawTextLine('Starting Time', formatTime(formData.startTime))
  drawTextLine('Leaving Time', formatTime(formData.leavingTime))

  const visitLength = calculateVisitLength(formData.startTime, formData.leavingTime)
  if (visitLength !== null) {
    drawTextLine('Visit Length', `${visitLength.toFixed(2)} hr`)
  }

  y += sectionSpacing
  drawSectionHeading('Medication Adherence')
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(11)
  doc.setTextColor(DARK[0], DARK[1], DARK[2])
  doc.text(`Number of doses missed: ${formData.dosesMissed || '0'}`, margin, y)
  y += 18

  if (Number(formData.dosesMissed) > 0 && formData.missedDoseNotes?.trim()) {
    doc.setFont('helvetica', 'bold')
    doc.text('Missed Dose Notes', margin, y)
    y += 16
    drawWrappedText(formData.missedDoseNotes.trim())
  }

  y += sectionSpacing
  drawSectionHeading('Changes in Medication Regimen')
  drawWrappedText((formData.medicationRegimenChanges || '').trim() || 'NONE')

  y += sectionSpacing
  drawSectionHeading('Medications Needing Refills')

  const medicationRows = (formData.medications || []).filter(
    (row) => row.name || row.dosage || row.refills,
  )

  if (medicationRows.length === 0) {
    ensurePageSpace(lineHeight)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.setTextColor(DARK[0], DARK[1], DARK[2])
    doc.text('No medications requiring refills were documented.', margin, y)
    y += lineHeight
  } else {
    y += TABLE_TOP_GAP
    y = drawMedicationTable(medicationRows)
    y += TABLE_BOTTOM_GAP
  }

  const additionalRendered = drawConditionalSection('Additional Refill Notes', formData.additionalRefillNotes)
  if (additionalRendered) {
    y += sectionSpacing
  }
  const invoicingRendered = drawConditionalSection('Invoicing Notes', formData.invoicingNotes)
  if (invoicingRendered) {
    y += sectionSpacing
  }

  if (formData.additionalRefillNotes?.trim() || formData.invoicingNotes?.trim()) {
    ensurePageSpace(tableHeaderHeight + lineHeight)
  }
  drawSectionHeading('Follow-Up Visit')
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
