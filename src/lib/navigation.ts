let leaving = false;

export const goToLogin = (reason: "expired" | "signed-out") => {
  if (leaving) return;
  leaving = true;
  const params = new URLSearchParams({ reason });
  const here = window.location.pathname + window.location.search;
  if (reason === "expired" && here !== "/") params.set("next", here);
  window.location.assign(`/login?${params}`);
};

export const goToApp = (path: string) => {
  window.location.assign(path);
};
