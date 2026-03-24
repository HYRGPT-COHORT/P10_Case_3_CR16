import AssigneeIssueCard from "./AssigneeIssueCard";

function AssigneeIssueColumn({ title, issues, onStatusUpdate }) {
  return (
    <div className="card card-dark p-2">
      <h5 className="text-center text-danger">{title}</h5>

      {issues.length === 0 ? (
        <p
          className="text-center text-secondary mb-0 mt-2"
          style={{ fontSize: "0.82rem", fontStyle: "italic" }}
        >
          No tasks in this category
        </p>
      ) : (
        issues.map((issue) => (
          <AssigneeIssueCard
            key={issue.id}
            issue={issue}
            onStatusUpdate={onStatusUpdate}
          />
        ))
      )}
    </div>
  );
}

export default AssigneeIssueColumn;
