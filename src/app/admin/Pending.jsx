import { authorizeUpload } from "./session";
import { createContext, useEffect, useRef } from "react";

export const Pending = createContext(null);
export function usePending() {
  const files = useRef(new Map());
  useEffect(() => {
    const active = files.current;
    return () => {
      for (const url of active.keys()) URL.revokeObjectURL(url);
      active.clear();
    };
  }, []);
  function stage(file) {
    for (const [url, f] of files.current) if (f === file) return url;
    const url = URL.createObjectURL(file);
    files.current.set(url, file);
    return url;
  }
  function prepare(values) {
    const selected = [];
    function attach(src) {
      const file = files.current.get(src);
      if (!file) return src;
      selected.push(file);
      return "/__pending/" + (selected.length - 1);
    }
    // Only attach files still present in the submitted entry, in API field order.
    for (const k of [
      "portrait",
      "logo",
      "background",
      "cvUrl",
      "preview",
      "pdf",
      "image",
      "src",
    ])
      if (k in values) values[k] = attach(values[k]);
    for (const image of values.images || []) image.src = attach(image.src);
    if (!selected.length) return values;
    const body = new FormData();
    body.append("entry", JSON.stringify(values));
    for (const file of selected) body.append("files", file);
    return body;
  }
  return { stage, prepare, files: files.current };
}

export function sendEntry(url, method, form, notify, remove) {
  const count = form.getAll("files").length;
  const status = (p) =>
    notify(
      p === 100
        ? "Saving entry…"
        : count + " file" + (count === 1 ? "" : "s") + " · " + p + "%",
      "upload",
      { id: "entry-upload", progress: p, title: "Saving changes" },
    );
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    authorizeUpload(xhr);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) status(Math.floor((100 * e.loaded) / e.total));
    };
    xhr.onerror = () =>
      reject(
        Error("Connection lost. Refresh to check whether the entry was saved."),
      );
    xhr.onload = () =>
      xhr.status === 204
        ? resolve()
        : reject(
            Error(
              [400, 409].includes(xhr.status)
                ? xhr.responseText
                : "Save failed. Please try again.",
            ),
          );
    status(0);
    xhr.send(form);
  }).finally(() => remove("entry-upload"));
}
