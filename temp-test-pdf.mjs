import { createVisitPdf } from './src/utils/visitPdf.js'

const baseForm = {
  currentDate: '2026-07-16',
  startTime: '08:30',
  leavingTime: '09:15',
  patientFirstName: 'Test',
  patientLastName: 'Patient',
  dosesMissed: '0',
  missedDoseNotes: '',
  medicationRegimenChanges: 'No changes at this time.',
  additionalRefillNotes: '',
  invoicingNotes: '',
  medications: [{ name: '', dosage: '', refills: '' }],
  nextVisit: '2026-07-23',
}

const tests = [
  { label: '0 rows', rows: 0, notes: false },
  { label: '1 row', rows: 1, notes: false },
  { label: '4 rows', rows: 4, notes: false },
  { label: '12 rows', rows: 12, notes: false },
  { label: 'long notes', rows: 2, notes: true },
]

for (const test of tests) {
  const formData = { ...baseForm }
  formData.medications = Array.from({ length: test.rows }, (_, index) => ({
    name: `Medicine ${index + 1}`,
    dosage: `${(index + 1) * 10} mg`,
    refills: `${index + 1}`,
  }))
  if (test.notes) {
    formData.additionalRefillNotes = 'This is a long additional refill note. '.repeat(12)
    formData.invoicingNotes = 'This is a long invoicing note. '.repeat(10)
    formData.medicationRegimenChanges = 'Regimen changes: '.repeat(8)
    formData.dosesMissed = '2'
    formData.missedDoseNotes = 'Missed dose note line. '.repeat(10)
  }

  try {
    const blob = createVisitPdf(formData)
    const outputType = blob instanceof Blob ? 'blob' : typeof blob
    console.log(`${test.label}: success, output type=${outputType}`)
  } catch (error) {
    console.error(`${test.label}: error`, error)
  }
}
