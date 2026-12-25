export const api =
  process.env.NEXT_PUBLIC_ADMIN_API || "http://localhost:5000/api/v1/admin";

function checkSession(status) {
  if (status === 401) window.dispatchEvent(new Event("studio-expired"));
}

export async function studioFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: { ...options.headers, "X-Portfolio-Studio": "1" },
  });
  if (url !== api + "/session") checkSession(response.status);
  return response;
}

export function authorizeUpload(xhr) {
  xhr.withCredentials = true;
  xhr.setRequestHeader("X-Portfolio-Studio", "1");
  xhr.addEventListener("load", () => checkSession(xhr.status));
}
