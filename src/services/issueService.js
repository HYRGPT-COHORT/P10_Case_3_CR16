import api from "./api";

export const getIssuesByProject = (projectId) => {
  return api.get(`/issues/project/${projectId}`);
};

export const getIssuesByAssignee = (assigneeId) => {
  return api.get(`/issues/assignee/${assigneeId}`);
};

export const getIssueById = (id) => {
  return api.get(`/issues/${id}`);
};

export const createIssue = (data) => {
  return api.post("/issues", data);
};

export const updateIssue = (id, data) => {
  return api.put(`/issues/${id}`, data);
};

export const deleteIssuesByProject = (projectId) => {
  return api.delete(`/issues/project/${projectId}`);
};