// js/api.js
import { CONFIG } from "./config.js";

const TOKEN_KEY = CONFIG.STORAGE_KEYS.TOKEN;
export const getToken = () => localStorage.getItem(TOKEN_KEY);

function buildQuery(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

async function req(path, { method = "GET", body, auth = false, query } = {}) {
  const url = `${CONFIG.API_URL}${path}${query ? buildQuery(query) : ""}`;
  const headers = { "Content-Type": "application/json" };
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const res = await fetch(url, {
    method, headers,
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    err.body = await res.text().catch(() => "");
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  get:  (p, query, o = {}) => req(p, { ...o, query }),
  post: (p, body, o = {}) => req(p, { ...o, method: "POST", body }),
  patch:(p, body, o = {}) => req(p, { ...o, method: "PATCH", body }),
  put:  (p, body, o = {}) => req(p, { ...o, method: "PUT", body }),
  del:  (p, o = {})       => req(p, { ...o, method: "DELETE" }),

  // ---- PUBLIC ----
  publicHome:        ()      => api.get("/leagues"),
  publicAbout:       ()      => api.get("/leagues"),
  competitions:      (q)     => api.get("/leagues", q),
  competition:       (id)    => api.get(`/leagues/${id}`),
  competitionTeams:  (id)    => api.get(`/leagues/${id}/teams`),
  competitionFixtures:(id)   => api.get(`/leagues/${id}/fixtures`),
  competitionResults:(id)    => api.get(`/leagues/${id}/results`),
  competitionStandings:(id)  => api.get(`/leagues/${id}/standings`),
  competitionScorers:(id)    => api.get(`/tournaments/${id}/statistics/players`).catch(() => ({ items: [] })),
  competitionOfficials:(id)  => api.get(`/tournaments/${id}/registrations`).catch(() => ({ items: [] })),
  featuredCompetitions:()    => api.get("/leagues"),

  matches:           (q)     => api.get("/matches", q),
  match:             (id)    => api.get(`/matches/${id}`),
  matchEvents:       (id)    => api.get(`/matches/${id}/events`),
  matchStatistics:   (id)    => api.get(`/matches/${id}/statistics`),
  matchOfficials:    (id)    => api.get(`/matches/${id}/officials`),
  upcomingMatches:   ()      => api.get("/matches/upcoming"),
  recentMatches:     ()      => api.get("/matches/recent"),

  featuredStandings: ()      => api.get("/standings/featured"),

  clubs:             (q)     => api.get("/teams", q),
  club:              (id)    => api.get(`/teams/${id}`),
  clubTeams:         (id)    => api.get(`/teams/${id}/members`),
  clubPlayers:       (id)    => api.get(`/teams/${id}/players`),
  clubStatistics:    (id)    => api.get(`/teams/${id}/statistics`),
  clubMatches:       (id)    => api.get(`/teams/${id}/matches`),
  featuredClubs:     ()      => api.get("/teams"),

  players:           (q)     => api.get("/players", q),
  player:            (id)    => api.get(`/players/${id}`),
  playerStatistics:  (id)    => api.get(`/players/${id}/statistics`),
  playerMatches:     (id)    => api.get(`/players/${id}/matches`),
  playerCompetitions:(id)    => api.get(`/players/${id}/competitions`),
  featuredPlayers:   ()      => api.get("/players/featured"),

  officials:         (q)     => api.get("/officials", q),
  rules:             ()      => api.get("/rules"),

  products:          (q)     => api.get("/products", q),
  product:           (id)    => api.get(`/products/${id}`),
  featuredProducts:  ()      => api.get("/products", { featured: true }),
  productCategories: ()      => api.get("/products/categories"),
  vendors:           (q)     => api.get("/vendors", q),

  partners:          ()      => api.get("/partners"),
  partnerPackages:   ()      => api.get("/partners/packages"),
  featuredPartners:  ()      => api.get("/partners/featured"),
  partnershipInquiry:(body)  => api.post("/partnership-inquiries", body),

  contact:           (body)  => api.post("/contact", body),

  // ---- AUTH ----
  auth: {
    login:         (email, password) => api.post("/auth/login", { email, password }),
    register:      (body)  => api.post("/auth/register", body),
    forgotPassword:(email) => api.post("/auth/forgot-password", { email }),
    resetPassword: (body)  => api.post("/auth/reset-password", body),
    verifyEmail:   (token) => api.post("/auth/verify-email", { token }),
    refresh:       ()      => api.post("/auth/refresh"),
    logout:        ()      => api.post("/auth/logout", null, { auth: true }),
    me:            ()      => api.get("/auth/me", null, { auth: true })
  },

  // ---- SHARED ----
  notifications:     ()      => api.get("/notifications", null, { auth: true }),
  markNotification:  (id)    => api.patch(`/notifications/${id}/read`, null, { auth: true }),
  uploads:           (body)  => api.post("/uploads", body, { auth: true }),
  search:            (q)     => api.get("/search", { q }),
  regions:           ()      => api.get("/regions"),
  myProfile:         ()      => api.get("/users/me", null, { auth: true }),
  updateMyProfile:   (body)  => api.patch("/users/me", body, { auth: true }),

  // ---- PLAYER DASHBOARD ----
  playerMe:          ()      => api.get("/players/me", null, { auth: true }),
  updatePlayerMe:    (body)  => api.patch("/players/me", body, { auth: true }),
  playerMeStats:     ()      => api.get("/players/me/statistics", null, { auth: true }),
  playerMeMatches:   ()      => api.get("/players/me/matches", null, { auth: true }),
  playerMeCompetitions:()    => api.get("/players/me/competitions", null, { auth: true }),
  playerMeClub:      ()      => api.get("/players/me/club", null, { auth: true }),

  // ---- CLUB DASHBOARD ----
  clubMe:            ()      => api.get("/clubs/me", null, { auth: true }),
  updateClubMe:      (body)  => api.patch("/clubs/me", body, { auth: true }),
  clubMeTeams:       ()      => api.get("/clubs/me/teams", null, { auth: true }),
  createClubTeam:    (body)  => api.post("/clubs/me/teams", body, { auth: true }),
  updateTeam:        (id, b) => api.patch(`/teams/${id}`, b, { auth: true }),
  deleteTeam:        (id)    => api.del(`/teams/${id}`, { auth: true }),
  clubMePlayers:     ()      => api.get("/clubs/me/players", null, { auth: true }),
  addClubPlayer:     (body)  => api.post("/clubs/me/players", body, { auth: true }),
  updatePlayer:      (id, b) => api.patch(`/players/${id}`, b, { auth: true }),
  removeClubPlayer:  (id)    => api.del(`/clubs/me/players/${id}`, { auth: true }),
  clubMeCompetitions:()      => api.get("/clubs/me/competitions", null, { auth: true }),
  registerCompetition:(body) => api.post("/clubs/me/competition-registrations", body, { auth: true }),
  clubMeMatches:     ()      => api.get("/clubs/me/matches", null, { auth: true }),
  clubMeStatistics:  ()      => api.get("/clubs/me/statistics", null, { auth: true }),
  clubMeComplaints:  ()      => api.get("/clubs/me/complaints", null, { auth: true }),
  createComplaint:   (body)  => api.post("/clubs/me/complaints", body, { auth: true }),

  // ---- VENDOR DASHBOARD ----
  vendorMe:          ()      => api.get("/vendors/me", null, { auth: true }),
  updateVendorMe:    (body)  => api.patch("/vendors/me", body, { auth: true }),
  vendorProducts:    ()      => api.get("/vendors/me/products", null, { auth: true }),
  createVendorProduct:(body) => api.post("/vendors/me/products", body, { auth: true }),
  updateVendorProduct:(id, b)=> api.patch(`/vendors/me/products/${id}`, b, { auth: true }),
  deleteVendorProduct:(id)   => api.del(`/vendors/me/products/${id}`, { auth: true }),
  vendorOrders:      ()      => api.get("/vendors/me/orders", null, { auth: true }),
  vendorOrder:       (id)    => api.get(`/vendors/me/orders/${id}`, null, { auth: true }),
  updateVendorOrder: (id, b) => api.patch(`/vendors/me/orders/${id}`, b, { auth: true }),
  vendorInventory:   ()      => api.get("/vendors/me/inventory", null, { auth: true }),
  updateVendorStock: (id, b) => api.patch(`/vendors/me/inventory/${id}`, b, { auth: true }),
  vendorSales:       ()      => api.get("/vendors/me/sales", null, { auth: true }),
  vendorCommissions: ()      => api.get("/vendors/me/commissions", null, { auth: true }),

  // ---- OFFICIAL DASHBOARD ----
  officialMe:        ()      => api.get("/officials/me", null, { auth: true }),
  updateOfficialMe:  (body)  => api.patch("/officials/me", body, { auth: true }),
  officialAssignments:()     => api.get("/officials/me/assignments", null, { auth: true }),
  officialAvailability:()    => api.get("/officials/me/availability", null, { auth: true }),
  setOfficialAvailability:(b)=> api.put("/officials/me/availability", b, { auth: true }),
  officialMatch:     (id)    => api.get(`/officials/me/matches/${id}`, null, { auth: true }),
  submitMatchReport: (id, b) => api.post(`/matches/${id}/reports`, b, { auth: true }),
  officialReports:   ()      => api.get("/officials/me/reports", null, { auth: true }),

  // ---- ADMIN ----
  admin: {
    dashboard:    ()      => api.get("/admin/dashboard", null, { auth: true }),
    analytics:    ()      => api.get("/admin/analytics", null, { auth: true }),
    activity:     ()      => api.get("/admin/activity", null, { auth: true }),
    activityLogs: ()      => api.get("/admin/activity-logs", null, { auth: true }),

    users:        (q)     => api.get("/admin/users", q, { auth: true }),
    user:         (id)    => api.get(`/admin/users/${id}`, null, { auth: true }),
    updateUser:   (id, b) => api.patch(`/admin/users/${id}`, b, { auth: true }),
    deleteUser:   (id)    => api.del(`/admin/users/${id}`, { auth: true }),
    setUserRole:  (id, r) => api.patch(`/admin/users/${id}/role`, { role: r }, { auth: true }),

    clubs:        (q)     => api.get("/admin/clubs", q, { auth: true }),
    createClub:   (b)     => api.post("/admin/clubs", b, { auth: true }),
    club:         (id)    => api.get(`/admin/clubs/${id}`, null, { auth: true }),
    updateClub:   (id, b) => api.patch(`/admin/clubs/${id}`, b, { auth: true }),
    deleteClub:   (id)    => api.del(`/admin/clubs/${id}`, { auth: true }),

    players:      (q)     => api.get("/admin/players", q, { auth: true }),
    createPlayer: (b)     => api.post("/admin/players", b, { auth: true }),
    player:       (id)    => api.get(`/admin/players/${id}`, null, { auth: true }),
    updatePlayer: (id, b) => api.patch(`/admin/players/${id}`, b, { auth: true }),
    deletePlayer: (id)    => api.del(`/admin/players/${id}`, { auth: true }),

    competitions: (q)     => api.get("/admin/competitions", q, { auth: true }),
    createCompetition:(b) => api.post("/admin/competitions", b, { auth: true }),
    competition:  (id)    => api.get(`/admin/competitions/${id}`, null, { auth: true }),
    updateCompetition:(id,b)=> api.patch(`/admin/competitions/${id}`, b, { auth: true }),
    deleteCompetition:(id)=> api.del(`/admin/competitions/${id}`, { auth: true }),
    addCompTeam:  (id, b) => api.post(`/admin/competitions/${id}/teams`, b, { auth: true }),
    removeCompTeam:(id,t) => api.del(`/admin/competitions/${id}/teams/${t}`, { auth: true }),

    matches:      (q)     => api.get("/admin/matches", q, { auth: true }),
    createMatch:  (b)     => api.post("/admin/matches", b, { auth: true }),
    updateMatch:  (id, b) => api.patch(`/admin/matches/${id}`, b, { auth: true }),
    deleteMatch:  (id)    => api.del(`/admin/matches/${id}`, { auth: true }),
    generateFixtures:(cid)=> api.post(`/admin/competitions/${cid}/fixtures/generate`, { auth: true }),
    updateResult: (id, b) => api.patch(`/admin/matches/${id}/result`, b, { auth: true }),
    addMatchEvent:(id, b) => api.post(`/admin/matches/${id}/events`, b, { auth: true }),
    assignOfficials:(id,b)=> api.post(`/admin/matches/${id}/officials`, b, { auth: true }),

    standings:    (cid)   => api.get(`/admin/competitions/${cid}/standings`, null, { auth: true }),
    recalcStandings:(cid) => api.post(`/admin/competitions/${cid}/standings/recalculate`, { auth: true }),
    statistics:   ()      => api.get("/admin/statistics", null, { auth: true }),

    officials:    (q)     => api.get("/admin/officials", q, { auth: true }),
    createOfficial:(b)    => api.post("/admin/officials", b, { auth: true }),
    updateOfficial:(id,b) => api.patch(`/admin/officials/${id}`, b, { auth: true }),
    deleteOfficial:(id)   => api.del(`/admin/officials/${id}`, { auth: true }),
    assignments:  ()      => api.get("/admin/assignments", null, { auth: true }),

    products:     (q)     => api.get("/admin/products", q, { auth: true }),
    createProduct:(b)     => api.post("/admin/products", b, { auth: true }),
    updateProduct:(id, b) => api.patch(`/admin/products/${id}`, b, { auth: true }),
    deleteProduct:(id)    => api.del(`/admin/products/${id}`, { auth: true }),
    vendors:      (q)     => api.get("/admin/vendors", q, { auth: true }),
    updateVendor: (id, b) => api.patch(`/admin/vendors/${id}`, b, { auth: true }),
    orders:       (q)     => api.get("/admin/orders", q, { auth: true }),
    commissions:  ()      => api.get("/admin/commissions", null, { auth: true }),

    partners:     ()      => api.get("/admin/partners", null, { auth: true }),
    createPartner:(b)     => api.post("/admin/partners", b, { auth: true }),
    updatePartner:(id, b) => api.patch(`/admin/partners/${id}`, b, { auth: true }),
    deletePartner:(id)    => api.del(`/admin/partners/${id}`, { auth: true }),
    packages:     ()      => api.get("/admin/sponsorship-packages", null, { auth: true }),
    createPackage:(b)     => api.post("/admin/sponsorship-packages", b, { auth: true }),
    updatePackage:(id, b) => api.patch(`/admin/sponsorship-packages/${id}`, b, { auth: true }),
    inquiries:    ()      => api.get("/admin/partnership-inquiries", null, { auth: true }),
    updateInquiry:(id, b) => api.patch(`/admin/partnership-inquiries/${id}`, b, { auth: true }),

    complaints:   ()      => api.get("/admin/complaints", null, { auth: true }),
    complaint:    (id)    => api.get(`/admin/complaints/${id}`, null, { auth: true }),
    updateComplaint:(id,b)=> api.patch(`/admin/complaints/${id}`, b, { auth: true }),
    contactMessages:()    => api.get("/admin/contact-messages", null, { auth: true }),
    updateMessage:(id, b) => api.patch(`/admin/contact-messages/${id}`, b, { auth: true }),

    content:      ()      => api.get("/admin/content", null, { auth: true }),
    updateContent:(id, b) => api.patch(`/admin/content/${id}`, b, { auth: true }),
    settings:     ()      => api.get("/admin/settings", null, { auth: true }),
    updateSettings:(b)    => api.patch("/admin/settings", b, { auth: true })
  }
};

export default api;