function PdfPreview({ pdfUrl, visitTitle, onBack, onDownload }) {
  return (
    <div className="preview-card">
      <div className="preview-header">
        <div>
          <p className="eyebrow">Preview</p>
          <h2>{visitTitle}</h2>
        </div>
        <div className="preview-actions">
          <button type="button" className="secondary-btn" onClick={onBack}>
            Return to Form
          </button>
          <button type="button" className="primary-btn" onClick={onDownload}>
            Download PDF
          </button>
        </div>
      </div>

      <div className="preview-frame">
        {pdfUrl ? <iframe title="PDF preview" src={pdfUrl} /> : null}
      </div>
    </div>
  )
}

export default PdfPreview
