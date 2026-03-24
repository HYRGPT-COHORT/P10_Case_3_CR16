function OwnerProjectSummary({ ownerName, selectedProject, onDeleteProject, disableDelete }) {
  return (
    <div className="card card-dark owner-project-summary p-3 mb-3">
      <div className="row g-3 align-items-end">
        <div className="col-md-3">
          <div className="owner-summary-label">Owner</div>
          <div className="owner-summary-value">{ownerName || "-"}</div>
        </div>

        <div className="col-md-3">
          <div className="owner-summary-label">Start Date</div>
          <div className="owner-summary-value">{selectedProject?.startDate || "-"}</div>
        </div>

        <div className="col-md-3">
          <div className="owner-summary-label">End Date</div>
          <div className="owner-summary-value">{selectedProject?.endDate || "-"}</div>
        </div>

        <div className="col-md-3 d-flex justify-content-md-end">
          <button
            className="btn btn-danger flex-shrink-0"
            disabled={disableDelete}
            onClick={onDeleteProject}
            title="Delete selected project"
          >
            Delete Project
          </button>
        </div>
      </div>
    </div>
  );
}

export default OwnerProjectSummary;