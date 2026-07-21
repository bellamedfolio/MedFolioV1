import { useMemo, useState } from 'react'
import './App.css'
import VisitForm from './components/VisitForm'
import PdfPreview from './components/PdfPreview'
import { buildVisitFileName, createVisitPdf } from './utils/visitPdf'
import { calculateVisitLength } from './utils/timeUtils'

const createEmptyMedication = () => ({ name: '', dosage: '', refills: '' })

const getInitialFormData = () => ({
  currentDate: new Date().toISOString().slice(0, 10),
  startTime: '',
  patientFirstName: '',
  patientLastName: '',
  dosesMissed: '',
  missedDoseNotes: '',
  medicationRegimenChanges: '',
  additionalRefillNotes: '',
  invoicingNotes: '',
  medications: [createEmptyMedication()],
  nextVisit: '',
  leavingTime: '',
})

function App() {
  const [formData, setFormData] = useState(getInitialFormData)
  const [errors, setErrors] = useState({})
  const [previewUrl, setPreviewUrl] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  const medicationCount = useMemo(() => {
    return (formData.medications || []).filter((item) => item.name || item.dosage || item.refills).length
  }, [formData.medications])

  const updateField = (field, value, index, nestedField) => {
    setFormData((current) => {
      if (field === 'medications') {
        const nextMedications = [...(current.medications || [])]
        nextMedications[index] = { ...nextMedications[index], [nestedField]: value }
        return { ...current, medications: nextMedications }
      }

      return { ...current, [field]: value }
    })
  }

  const addMedication = () => {
    setFormData((current) => ({
      ...current,
      medications: [...(current.medications || []), createEmptyMedication()],
    }))
  }

  const removeMedication = (index) => {
    setFormData((current) => {
      const nextMedications = [...(current.medications || [])]
      nextMedications.splice(index, 1)
      return {
        ...current,
        medications: nextMedications.length ? nextMedications : [createEmptyMedication()],
      }
    })
  }

  const clearForm = () => {
    const confirmed = window.confirm('Are you sure you want to clear the form?')
    if (!confirmed) {
      return
    }

    setFormData(getInitialFormData())
    setErrors({})
    setPreviewUrl('')
    setShowPreview(false)
  }

  const validateForm = () => {
    const nextErrors = {}

    const requiredFields = [
      ['currentDate', 'Current Date'],
      ['startTime', 'Starting Time'],
      ['patientFirstName', 'Patient First Name'],
      ['patientLastName', 'Patient Last Name'],
      ['dosesMissed', 'Number of Doses Missed'],
      ['nextVisit', 'Date of Next Visit'],
      ['leavingTime', 'Leaving Time'],
    ]

    requiredFields.forEach(([field, label]) => {
      if (!formData[field]) {
        nextErrors[field] = `${label} is required.`
      }
    })

    const doses = Number(formData.dosesMissed)
    if (formData.dosesMissed !== '' && (!Number.isInteger(doses) || doses < 0)) {
      nextErrors.dosesMissed = 'Number of Doses Missed must be a whole number greater than or equal to zero.'
    }

    if (Number.isInteger(doses) && doses > 0 && !formData.missedDoseNotes?.trim()) {
      nextErrors.missedDoseNotes = 'Missed Dose Notes are required when doses have been missed.'
    }

    const visitLength = calculateVisitLength(formData.startTime, formData.leavingTime)
    if (formData.startTime && formData.leavingTime) {
      if (visitLength === null) {
        nextErrors.leavingTime = 'Visits that span multiple calendar days are not currently supported.'
      }
    }

    const medicationErrors = []
    ;(formData.medications || []).forEach((row, index) => {
      const rowErrors = {}
      if (!row.name?.trim()) rowErrors.name = 'Medication name is required.'
      if (!row.dosage?.trim()) rowErrors.dosage = 'Medication dosage is required.'

      const refills = row.refills === '' ? '' : Number(row.refills)
      if (row.refills === '' || row.refills === null) {
        rowErrors.refills = 'Number of Refills is required.'
      } else if (!Number.isInteger(refills) || refills < 0) {
        rowErrors.refills = 'Refills must be a whole number greater than or equal to zero.'
      }

      if (Object.keys(rowErrors).length) {
        medicationErrors[index] = rowErrors
      }
    })

    if (medicationErrors.length) {
      nextErrors.medications = medicationErrors
    }

    const hasFilledMedication = (formData.medications || []).some((row) => row.name || row.dosage || row.refills)
    if (!hasFilledMedication) {
      nextErrors.medications = []
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!validateForm()) {
      return
    }

    const blob = createVisitPdf(formData)
    const url = URL.createObjectURL(blob)
    setPreviewUrl(url)
    setShowPreview(true)
  }

  const handleDownload = () => {
    const blob = createVisitPdf(formData)
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = buildVisitFileName(formData)
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            M
          </div>
          <div>
            <p className="eyebrow">Internal operations</p>
            <h1>MedFolio</h1>
          </div>
        </div>
        <div className="header-pill">{medicationCount} refill row{medicationCount === 1 ? '' : 's'}</div>
      </header>

      <main className="dashboard">
        {!showPreview ? (
          <VisitForm
            formData={formData}
            onChange={updateField}
            onAddMedication={addMedication}
            onRemoveMedication={removeMedication}
            errors={errors}
            onSubmit={handleSubmit}
            onClear={clearForm}
          />
        ) : (
          <PdfPreview
            pdfUrl={previewUrl}
            visitTitle={`${formData.patientFirstName} ${formData.patientLastName}`.trim() + ' Visit Note'}
            onBack={() => setShowPreview(false)}
            onDownload={handleDownload}
          />
        )}
      </main>
    </div>
  )
}

export default App
