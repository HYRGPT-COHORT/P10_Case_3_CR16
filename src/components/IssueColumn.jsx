import IssueCard from "./IssueCard";

function IssueColumn({ title, issues }) {
  return (
    <div className="card card-dark p-2">
      <div className="d-flex align-items-center justify-content-center gap-2">
        <h5 className="text-danger mb-0">{title}</h5>
        <span
          className="badge bg-danger"
          style={{ fontSize: "0.75rem", borderRadius: "9999px" }}
        >
          {issues.length}
        </span>
      </div>

      {issues.length === 0 ? (
        <p
          className="text-center text-secondary mb-0 mt-2"
          style={{ fontSize: "0.82rem", fontStyle: "italic" }}
        >
          No issues in this category
        </p>
      ) : (
        issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))
      )}
    </div>
  );
}

export default IssueColumn;