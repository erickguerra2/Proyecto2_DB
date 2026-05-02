import axios from "axios";

const api = axios.create({ baseURL: "/api" });

// ── Nodos ──────────────────────────────────────────────────────────────────
export const createNode          = (labels, properties) => api.post("/nodes", { labels, properties });
export const getNodes            = (params) => api.get("/nodes", { params });
export const getNodeById         = (id) => api.get(`/nodes/${id}`);
export const updateNodeProps     = (id, properties) => api.patch(`/nodes/${id}/properties`, { properties });
export const bulkUpdateNodes     = (body) => api.patch("/nodes/bulk/properties", body);
export const deleteNodeProps     = (id, propNames) => api.delete(`/nodes/${id}/properties`, { data: { propNames } });
export const bulkDeleteNodeProps = (body) => api.delete("/nodes/bulk/properties", { data: body });
export const deleteNode          = (id) => api.delete(`/nodes/${id}`);
export const bulkDeleteNodes     = (body) => api.delete("/nodes/bulk", { data: body });

// ── Relaciones ─────────────────────────────────────────────────────────────
export const createRelationship      = (body) => api.post("/relationships", body);
export const getRelationships        = (params) => api.get("/relationships", { params });
export const updateRelProps          = (id, properties) => api.patch(`/relationships/${id}/properties`, { properties });
export const bulkUpdateRelProps      = (body) => api.patch("/relationships/bulk/properties", body);
export const deleteRelProps          = (id, propNames) => api.delete(`/relationships/${id}/properties`, { data: { propNames } });
export const bulkDeleteRelProps      = (body) => api.delete("/relationships/bulk/properties", { data: body });
export const deleteRelationship      = (id) => api.delete(`/relationships/${id}`);
export const bulkDeleteRelationships = (body) => api.delete("/relationships/bulk", { data: body });

// ── Consultas & Stats ──────────────────────────────────────────────────────
export const getQueryList   = () => api.get("/queries");
export const runQuery       = (id, params) => api.get(`/queries/${id}`, { params });
export const getStats       = () => api.get("/stats");
export const getInfluence   = () => api.get("/stats/datasci");
export const getCommunities = () => api.get("/stats/communities");

// ── CSV ────────────────────────────────────────────────────────────────────
export const uploadCsv = (file, nodeType) => {
  const form = new FormData();
  form.append("file", file);
  form.append("nodeType", nodeType);
  return api.post("/csv/upload", form);
};

// ── Social ─────────────────────────────────────────────────────────────────
export const getFeed         = (limit = 20, skip = 0) => api.get("/social/feed", { params: { limit, skip } }).then(r => r.data);
export const getTrending     = () => api.get("/social/trending").then(r => r.data);
export const getSuggestions  = () => api.get("/social/suggestions").then(r => r.data);
export const getProfile      = (username) => api.get(`/social/profile/${username}`).then(r => r.data);
export const getGroups       = () => api.get("/social/groups").then(r => r.data);
export const getExploreUsers = () => api.get("/social/explore-users").then(r => r.data);
export const likePost        = (userId, postId) => api.post("/social/like", { userId, postId });
export const followUser      = (fromUserId, toUserId) => api.post("/social/follow", { fromUserId, toUserId });
