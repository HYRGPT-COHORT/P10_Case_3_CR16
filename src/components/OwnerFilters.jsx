function OwnerFilters({ filters, users, onFilterChange }) {
  const getUserId = (user) => user?.id ?? user?.userId;
  const assigneeUsers = users.filter((user) => user.role === "ASSIGNEE");

  return (
    <div className="card card-dark p-3 mb-3 owner-filters">
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label owner-filter-label">Filter by Assignee</label>
          <select
            className="form-control owner-select"
            value={filters.assignee}
            onChange={(e) => onFilterChange("assignee", e.target.value)}
          >
            <option value="">All Assignees</option>
            {assigneeUsers.map((user) => (
              <option key={getUserId(user)} value={String(getUserId(user))}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label owner-filter-label">Filter by Priority</label>
          <select
            className="form-control owner-select"
            value={filters.priority}
            onChange={(e) => onFilterChange("priority", e.target.value)}
          >
            <option value="">All Priority</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default OwnerFilters;