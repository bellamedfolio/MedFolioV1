import { useMemo } from 'react'

function VisitForm({ formData, onChange, onAddMedication, onRemoveMedication, errors, onSubmit, onClear }) {
  const medicationSummary = useMemo(() => {
    const medicationRows = formData.medications || []
    const nonEmpty = medicationRows.filter((row) => row.name || row.dosage || row.refills)
    return nonEmpty.length
  }, [formData.medications])

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <div className="form-header">
        <div>
          <h2>MedFolio Interval Visit Documentation</h2>
        </div>
        <div className="form-actions">
          <button type="submit" className="primary-btn">
            Preview Visit Note
          </button>
          <button type="button" className="secondary-btn" onClick={onClear}>
            Clear Form
          </button>
        </div>
      </div>

      <section className="section-card">
        <div className="section-heading">
          <h3>Visit Information</h3>
          <span className="section-caption">Core visit details</span>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Current Date</span>
            <input
              type="date"
              value={formData.currentDate}
              onChange={(event) => onChange('currentDate', event.target.value)}
            />
            {errors.currentDate && <small className="error-text">{errors.currentDate}</small>}
          </label>

          <label className="field">
            <span>Starting Time</span>
            <input
              type="time"
              value={formData.startTime}
              onChange={(event) => onChange('startTime', event.target.value)}
            />
            {errors.startTime && <small className="error-text">{errors.startTime}</small>}
          </label>

          <label className="field">
            <span>Patient First Name</span>
            <input
              type="text"
              value={formData.patientFirstName}
              onChange={(event) => onChange('patientFirstName', event.target.value)}
            />
            {errors.patientFirstName && <small className="error-text">{errors.patientFirstName}</small>}
          </label>

          <label className="field">
            <span>Patient Last Name</span>
            <input
              type="text"
              value={formData.patientLastName}
              onChange={(event) => onChange('patientLastName', event.target.value)}
            />
            {errors.patientLastName && <small className="error-text">{errors.patientLastName}</small>}
          </label>
        </div>
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h3>Medication Adherence</h3>
          <span className="section-caption">Operational adherence note</span>
        </div>

        <label className="field field-wide">
          <span>Number of Doses Missed</span>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={formData.dosesMissed}
            onChange={(event) => onChange('dosesMissed', event.target.value)}
          />
          {errors.dosesMissed && <small className="error-text">{errors.dosesMissed}</small>}
        </label>

        {Number(formData.dosesMissed) > 0 && (
          <label className="field field-wide">
            <span>Missed Dose Notes</span>
            <textarea
              value={formData.missedDoseNotes}
              onChange={(event) => onChange('missedDoseNotes', event.target.value)}
              placeholder="Explain which doses were missed"
            />
            {errors.missedDoseNotes && <small className="error-text">{errors.missedDoseNotes}</small>}
          </label>
        )}
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h3>Changes in Medication Regimen</h3>
          <span className="section-caption">Optional operational notes</span>
        </div>

        <label className="field field-wide">
          <span>Medication Regimen Changes</span>
          <textarea
            value={formData.medicationRegimenChanges}
            onChange={(event) => onChange('medicationRegimenChanges', event.target.value)}
            placeholder="Describe any changes in the medication regimen"
          />
        </label>
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h3>Medications Needing Refills</h3>
          <span className="section-caption">{medicationSummary} medication row{medicationSummary === 1 ? '' : 's'} included</span>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Name of Med</th>
                <th scope="col">Med Dosage</th>
                <th scope="col">Number of Refills</th>
                <th scope="col">Row Actions</th>
              </tr>
            </thead>
            <tbody>
              {(formData.medications || []).map((row, index) => (
                <tr key={index}>
                  <td>
                    <input
                      type="text"
                      value={row.name}
                      onChange={(event) => onChange('medications', event.target.value, index, 'name')}
                      placeholder="Medication name"
                    />
                    {errors.medications?.[index]?.name && (
                      <small className="error-text">{errors.medications[index].name}</small>
                    )}
                  </td>
                  <td>
                    <input
                      type="text"
                      value={row.dosage}
                      onChange={(event) => onChange('medications', event.target.value, index, 'dosage')}
                      placeholder="10 mg"
                    />
                    {errors.medications?.[index]?.dosage && (
                      <small className="error-text">{errors.medications[index].dosage}</small>
                    )}
                  </td>
                  <td>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      step="1"
                      value={row.refills}
                      onChange={(event) => onChange('medications', event.target.value, index, 'refills')}
                      placeholder="0"
                    />
                    {errors.medications?.[index]?.refills && (
                      <small className="error-text">{errors.medications[index].refills}</small>
                    )}
                  </td>
                  <td>
                    <button type="button" className="remove-btn" onClick={() => onRemoveMedication(index)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" className="secondary-btn add-btn" onClick={onAddMedication}>
          Add Medication
        </button>

        <label className="field field-wide" style={{ marginTop: '20px' }}>
          <span>Additional Refill Notes</span>
          <textarea
            value={formData.additionalRefillNotes}
            onChange={(event) => onChange('additionalRefillNotes', event.target.value)}
            placeholder="Optional notes for refill coordination"
          />
        </label>
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h3>Invoicing Notes</h3>
          <span className="section-caption">Optional billing or invoicing details</span>
        </div>

        <label className="field field-wide">
          <span>Invoicing Notes</span>
          <textarea
            value={formData.invoicingNotes}
            onChange={(event) => onChange('invoicingNotes', event.target.value)}
            placeholder="Notes for office staff about invoicing or billing"
          />
        </label>
      </section>

      <section className="section-card">
        <div className="section-heading">
          <h3>Visit Completion</h3>
          <span className="section-caption">Follow-up planning</span>
        </div>

        <div className="field-grid">
          <label className="field">
            <span>Date of Next Visit</span>
            <input
              type="date"
              value={formData.nextVisit}
              onChange={(event) => onChange('nextVisit', event.target.value)}
            />
            {errors.nextVisit && <small className="error-text">{errors.nextVisit}</small>}
          </label>

          <label className="field">
            <span>Leaving Time</span>
            <input
              type="time"
              value={formData.leavingTime}
              onChange={(event) => onChange('leavingTime', event.target.value)}
            />
            {errors.leavingTime && <small className="error-text">{errors.leavingTime}</small>}
          </label>
        </div>
      </section>
    </form>
  )
}

export default VisitForm
