export const SESSION_KEY = "study-share-session";

export const state = {
  bootstrapped: false,
  resources: [],
  users: [],
  subjects: [],
  departments: [],
  currentUser: null,
  filters: {
    query: "",
    subject: "all",
    type: "all",
    sort: "newest"
  },
  uploadType: "pdf",
  flash: null
};
