import { useContext } from "react";
import { Pending } from "./Pending";
import { useAlerts } from "./Alerts";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Folder, FileText, Grid2X2, List, UploadCloud } from "lucide-react";
import "./media.css";

const api =
  (process.env.NEXT_PUBLIC_ADMIN_API || "http://localhost:5000/api/v1/admin") +
  "/media";
async function call(token, path = "", method = "GET", body) {
  const r = await fetch(api + path, {
    method,
    body,
    headers: { Authorization: "Bearer " + token },
    cache: "no-store",
  });
  if (!r.ok)
    throw Error(
      r.status === 401
        ? "Sign in again."
        : r.status === 409
          ? "This file is in use."
          : r.status === 400
            ? "Invalid file. Check the format and size."
            : "Storage request failed.",
    );
  return r.status === 204 ? null : r.json();
}
const validLink = (s) => /^(https?:\/\/|\/(?!\/))/.test(s) && !s.includes("\\");
const pdfFields = ["cvUrl", "pdf"];
const folders = {
  portrait: "profile",
  logo: "branding",
  background: "branding",
  cvUrl: "cv",
  pdf: "certificates",
  preview: "certifications/previews",
};
const size = (n) =>
  n < 1048576 ? Math.ceil(n / 1024) + " KB" : (n / 1048576).toFixed(2) + " MiB";
export function AssetField({
  name,
  model,
  value,
  label,
  required,
  token,
  onUpdate,
}) {
  const pending = useContext(Pending);
  const [link, set] = useState(value || ""),
    [picker, toggle] = useState(false);
  const local = pending?.files.get(link);
  const category =
    folders[name] ||
    {
      skill: "technologies",
      project: "projects",
      blogPost: "blogs",
    }[model];
  function choose(url) {
    set(url);
    toggle(false);
    onUpdate(url);
  }
  return (
    <fieldset className="assetField">
      <legend>
        {label}
        {required ? " *" : ""}
      </legend>
      {(local || validLink(link)) && (
        <a href={link} target="_blank" rel="noreferrer">
          {pdfFields.includes(name) ? (
            <FileText />
          ) : (
            <Image unoptimized src={link} alt="" width={62} height={50} />
          )}
          {local ? local.name + " · Pending save" : "Preview"}
        </a>
      )}
      <input
        name={name}
        aria-label={label}
        type={local ? "hidden" : "text"}
        value={link}
        required={required}
        placeholder="Choose an asset or enter a URL"
        onChange={(e) => {
          set(e.target.value);
          onUpdate(e.target.value);
        }}
      />
      <div>
        <button type="button" onClick={() => toggle(!picker)}>
          {picker ? "Close library" : link ? "Replace" : "Upload or choose"}
        </button>
        {link && (
          <button type="button" onClick={() => choose("")}>
            Remove
          </button>
        )}
      </div>
      {picker && <Library token={token} category={category} pick={choose} />}
    </fieldset>
  );
}
function sendFile(token, form, progress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", api);
    xhr.setRequestHeader("Authorization", "Bearer " + token);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) progress(Math.floor((e.loaded * 100) / e.total));
    };
    xhr.onerror = () => reject(Error("Upload connection failed."));
    xhr.onload = () => {
      if (xhr.status !== 200)
        return reject(
          Error(
            xhr.status === 400
              ? xhr.responseText
              : "Upload failed. Sign in again or retry.",
          ),
        );
      resolve(JSON.parse(xhr.responseText));
    };
    xhr.send(form);
  });
}
function Thumb({ asset, token }) {
  const ref = useRef(null);
  const initial =
    asset.thumbnail || (!asset.mimeType.includes("pdf") && asset.url);
  const [src, set] = useState(initial);
  useEffect(() => {
    if (initial) return;
    const ctrl = new AbortController();
    let blob;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      (async () => {
        const pdf = asset.mimeType === "application/pdf";
        const path = pdf
          ? api + "/" + asset.id + "/thumbnail"
          : (await call(token, "/" + asset.id + "/link")).url;
        const r = await fetch(path, {
          signal: ctrl.signal,
          cache: "no-store",
          headers: pdf ? { Authorization: "Bearer " + token } : {},
        });
        if (!r.ok) return;
        const data = await r.blob();
        if (ctrl.signal.aborted) return;
        blob = URL.createObjectURL(data);
        set(blob);
      })().catch(() => {});
    });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      ctrl.abort();
      if (blob) URL.revokeObjectURL(blob);
    };
  }, [asset.id, asset.mimeType, initial, token]);
  return (
    <div className="picture" ref={ref}>
      {src ? (
        <Image
          unoptimized
          src={src}
          width={210}
          height={110}
          alt={asset.fileName}
        />
      ) : (
        <FileText />
      )}
    </div>
  );
}
function Crop({ file, save, cancel, pending }) {
  const canvas = useRef(null);
  const [pic, set] = useState(null),
    [zoom, z] = useState(1),
    [x, left] = useState(50),
    [y, top] = useState(50),
    [ratio, shape] = useState("1"),
    [failed, fail] = useState(false);
  useEffect(() => {
    const img = new window.Image(),
      url = URL.createObjectURL(file);
    img.onload = () => set(img);
    img.onerror = () => fail(true);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    if (!pic) return;
    const c = canvas.current,
      w = pic.naturalWidth,
      h = pic.naturalHeight,
      r = Number(ratio) || w / h;
    const sw = Math.min(w, h * r) / zoom,
      sh = sw / r;
    const factor = Math.min(1, 2560 / Math.max(sw, sh));
    c.width = Math.max(1, Math.round(sw * factor));
    c.height = Math.max(1, Math.round(sh * factor));
    c.getContext("2d").drawImage(
      pic,
      ((w - sw) * x) / 100,
      ((h - sh) * y) / 100,
      sw,
      sh,
      0,
      0,
      c.width,
      c.height,
    );
  }, [pic, ratio, zoom, x, y]);
  return (
    <div className="cropBox">
      <h2>Crop a copy</h2>
      <canvas ref={canvas} />
      {failed && <p>Cannot read this image.</p>}
      <select
        aria-label="Crop ratio"
        value={ratio}
        onChange={(e) => shape(e.target.value)}
      >
        <option value="1">Square</option>
        <option value="1.7777778">Landscape · 16:9</option>
        <option value="0.8">Portrait · 4:5</option>
        <option value="0">Original proportions</option>
      </select>
      {[
        ["Zoom", zoom, z, 1, 5, 0.05],
        ["Horizontal position", x, left, 0, 100, 1],
        ["Vertical position", y, top, 0, 100, 1],
      ].map(([label, v, setValue, min, max, step]) => (
        <label key={label}>
          {label}
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={v}
            onChange={(e) => setValue(Number(e.target.value))}
          />
        </label>
      ))}
      <div className="libBar">
        <button type="button" onClick={cancel}>
          Cancel
        </button>
        <button
          type="button"
          className="primary"
          disabled={!pic}
          onClick={() =>
            canvas.current.toBlob(
              (blob) =>
                blob
                  ? save(
                      new File(
                        [blob],
                        file.name.replace(/\.[^.]+$/, "") + "-crop.webp",
                        { type: "image/webp" },
                      ),
                    )
                  : fail(true),
              "image/webp",
              0.94,
            )
          }
        >
          {pending ? "Use crop" : "Upload crop"}
        </button>
      </div>
    </div>
  );
}
function Inspector({ asset: a, close, token, crop, download }) {
  const dialog = useRef(null);
  useEffect(() => {
    const d = dialog.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className="inspector"
      ref={dialog}
      aria-label="File details"
      onCancel={close}
    >
      <header>
        <h2>File details</h2>
        <button type="button" onClick={close}>
          Close
        </button>
      </header>
      <div className="fields">
        <Thumb asset={a} token={token} />
        <h2>{a.fileName}</h2>
        {[
          ["Access", a.url ? "Public" : "Private"],
          [
            "Folder",
            a.bucket + "/" + a.storagePath.split("/").slice(0, -1).join("/"),
          ],
          ["Format", a.mimeType],
          ["Size", size(a.fileSize)],
          ["Dimensions", a.width ? a.width + " × " + a.height : null],
          ["Uploaded", new Date(a.createdAt).toLocaleString()],
          ["Recycled", a.trashedAt && new Date(a.trashedAt).toLocaleString()],
          ["Used by", a.usage?.join(" • ") || "No linked content fields"],
        ].map(([label, value]) =>
          value ? (
            <p key={label}>
              <small>{label}</small>
              {value}
            </p>
          ) : null,
        )}
        <div className="libBar">
          <button type="button" onClick={download}>
            Download
          </button>
          {!a.trashedAt && a.mimeType.startsWith("image") && (
            <button type="button" className="primary" onClick={crop}>
              Crop a copy
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
export default function Library({
  token,
  refresh,
  category,
  pick,
  multiple = false,
  onBusy,
}) {
  const pending = useContext(Pending);
  const { ask, notify, remove } = useAlerts();
  const [browse, setBrowse] = useState(false);
  const [data, load] = useState(null),
    [msg, tell] = useState(""),
    [q, search] = useState(""),
    [group, filter] = useState("all"),
    [path, navigate] = useState(""),
    [rows, list] = useState(false),
    [trash, bin] = useState(false),
    [selected, select] = useState([]),
    [info, inspect] = useState(null),
    [folder, destination] = useState(category || "private"),
    [crop, edit] = useState(null),
    [progress, setProgress] = useState(null),
    [busy, lock] = useState(false),
    [limit, budget] = useState("");
  useEffect(() => {
    let live = true;
    budget(localStorage.getItem("mediaBudgetMiB") || "");
    call(token)
      .then((d) => {
        if (live) load(d);
      })
      .catch((e) => {
        tell(e.message);
        notify(e.message, "error");
      });
    return () => {
      live = false;
    };
  }, [token, refresh, notify]);
  async function run(fn) {
    if (busy) return;
    lock(true);
    onBusy?.(true);
    tell("");
    try {
      await fn();
    } catch (e) {
      tell(e.message);
      notify(e.message, "error");
    } finally {
      lock(false);
      onBusy?.(false);
      setProgress(null);
      remove("library-upload");
    }
  }
  function reset(next = "", recycle = false) {
    navigate(next);
    bin(recycle);
    select([]);
    search("");
    filter("all");
  }
  function upload(files, target = folder) {
    const batch = Array.from(files);
    if (!batch.length) return;
    if (pick) {
      if (!pending) return;
      for (const file of batch) {
        if (file.size > 10485760 || !accept.split(",").includes(file.type)) {
          notify(
            "Choose a supported " +
              (isPdf ? "PDF" : "image") +
              " up to 10 MiB.",
            "warning",
          );
          return;
        }
      }
      for (const file of batch) pick(pending.stage(file));
      notify(
        batch.length === 1
          ? "File ready. Save this entry to upload it."
          : batch.length + " files ready. Save this entry to upload them.",
        "info",
        { id: "pending" },
      );
      return;
    }
    run(async () => {
      let duplicates = 0;
      for (const [i, file] of batch.entries()) {
        if (file.size > 10485760)
          throw Error("Maximum size is 10 MiB per file.");
        const update = (p) => {
          notify(
            file.name + " · " + (p === 100 ? "Processing…" : p + "%"),
            "upload",
            {
              id: "library-upload",
              progress: p,
              title: "Uploading " + (i + 1) + " of " + batch.length,
            },
          );
          setProgress({
            name: file.name,
            index: i + 1,
            count: batch.length,
            p,
          });
        };
        update(0);
        const body = new FormData();
        body.append("category", target);
        body.append("file", file);
        const item = await sendFile(token, body, update);

        if (item.reused) duplicates++;
        else
          load((d) => ({
            ...d,
            items: [{ ...item, usage: [], used: false }, ...d.items],
          }));
      }
      reset();
      notify(
        duplicates
          ? duplicates + " existing file(s) reused. No duplicate copies added."
          : "Upload complete.",
      );
    });
  }
  if (!data) return <p role="status">{msg || "Loading media…"}</p>;
  const isPdf = ["cv", "certificates"].includes(folder),
    accept =
      folder === "private"
        ? "image/png,image/jpeg,image/webp,application/pdf"
        : isPdf
          ? "application/pdf"
          : "image/png,image/jpeg,image/webp";
  const total = data.items.reduce((n, a) => n + a.fileSize, 0);
  const all = data.items.filter(
    (a) =>
      !!a.trashedAt === trash &&
      (!pick || (a.url && accept.includes(a.mimeType))),
  );
  const scoped = all.filter((a) =>
    (a.bucket + "/" + a.storagePath).startsWith(path ? path + "/" : ""),
  );
  const dirs = new Map();
  for (const a of scoped) {
    const parts = (a.bucket + "/" + a.storagePath)
      .slice(path ? path.length + 1 : 0)
      .split("/");
    if (parts.length > 1) dirs.set(parts[0], (dirs.get(parts[0]) || 0) + 1);
  }
  const items = scoped.filter(
    (a) =>
      (group === "all" ||
        (group === "unused" && !a.used) ||
        a.mimeType.startsWith(group)) &&
      [a.fileName, a.storagePath, a.category, ...a.usage]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const candidates = items.filter((a) => trash || !a.used);
  async function getLink(a) {
    return a.url || (await call(token, "/" + a.id + "/link")).url;
  }
  async function getBlob(a) {
    const r = await fetch(await getLink(a), { cache: "no-store" });
    if (!r.ok) throw Error("Download unavailable");
    return r.blob();
  }
  function download(a) {
    run(async () => {
      const blob = await getBlob(a),
        url = URL.createObjectURL(blob);
      const el = document.createElement("a");
      el.href = url;
      el.download =
        a.mimeType === "image/webp"
          ? a.fileName.replace(/\.[^.]+$/, "") + ".webp"
          : a.mimeType === "image/png"
            ? a.fileName.replace(/\.svg$/i, ".png")
            : a.fileName;
      el.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    });
  }
  function move(ids, restore = trash, confirmed = false) {
    if (!restore && !confirmed)
      return ask({
        title: "Move to recycle bin?",
        warning: true,
        message:
          ids.length +
          " file(s) selected. Public links will still work until permanent deletion.",
        label: "Move to bin",
        action: () => move(ids, false, true),
      });
    return run(async () => {
      await call(
        token,
        "",
        "PATCH",
        new Blob(
          [JSON.stringify({ ids, action: restore ? "restore" : "trash" })],
          { type: "application/json" },
        ),
      );
      load((d) => ({
        ...d,
        items: d.items.map((a) =>
          ids.includes(a.id)
            ? { ...a, trashedAt: restore ? null : new Date().toISOString() }
            : a,
        ),
      }));
      select([]);
      if (restore) notify("Files restored.");
      else
        notify("Moved to recycle bin.", "success", {
          undo: () => move(ids, true),
        });
    });
  }
  function purge(a) {
    return ask({
      title: "Delete permanently?",
      message: a.fileName + "\nThis cannot be undone.",
      label: "Delete forever",
      action: () =>
        run(async () => {
          await call(token, "/" + a.id + "?confirm=permanent", "DELETE");
          load((d) => ({ ...d, items: d.items.filter((i) => i.id !== a.id) }));
          select([]);
          notify("Permanently deleted.");
        }),
    });
  }
  const percent = limit > 0 ? (100 * total) / (limit * 1048576) : 0;
  const crumbs = path ? path.split("/") : [];
  return (
    <div className="library">
      {!pick && (
        <>
          <div className="panel capacity">
            <div>
              <small>Managed storage · Includes recycle bin</small>
              <h2>
                {size(total)} · {data.items.length} files
              </h2>
            </div>
            <label>
              Storage budget (MiB)
              <input
                type="number"
                min="1"
                placeholder="Set your limit"
                value={limit}
                onChange={(e) => {
                  budget(e.target.value);
                  localStorage.setItem("mediaBudgetMiB", e.target.value);
                }}
              />
            </label>
            {limit > 0 && (
              <div className="bar">
                <progress value={Math.min(100, percent)} max={100} />
                <small>
                  {percent.toFixed(1)}% of your device’s saved budget ·{" "}
                  {percent > 100
                    ? "Over budget"
                    : size(limit * 1048576 - total) + " left"}
                </small>
              </div>
            )}
          </div>
          <div className="libBar">
            <button type="button" aria-pressed={!trash} onClick={() => reset()}>
              All files
            </button>
            <button
              type="button"
              aria-pressed={trash}
              onClick={() => reset("", true)}
            >
              Recycle bin ({data.items.filter((a) => a.trashedAt).length})
            </button>
            {!trash && (
              <select
                aria-label="Upload destination"
                disabled={busy || !!crop}
                value={folder}
                onChange={(e) => destination(e.target.value)}
              >
                {data.folders.map((f) => (
                  <option key={f} value={f}>
                    {f === "private" ? "Private files" : "Public / " + f}
                  </option>
                ))}
              </select>
            )}
          </div>
        </>
      )}
      {!trash && !crop && (
        <>
          <label
            className="drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              upload(
                Array.from(e.dataTransfer.files).slice(
                  0,
                  pick && !multiple ? 1 : undefined,
                ),
              );
            }}
          >
            <UploadCloud size={23} />
            Drop files or browse · 10 MiB each
            <small>
              {pick
                ? "Local preview · Uploads only on Save changes · " +
                  (isPdf ? "PDF" : "PNG, JPEG or WebP")
                : folder === "private"
                  ? "Private · Images and PDFs"
                  : "Public immediately · " +
                    folder +
                    " · " +
                    (isPdf ? "PDF" : "PNG, JPEG or WebP")}
            </small>
            <input
              className="sr-only"
              type="file"
              multiple={multiple || !pick}
              accept={accept}
              disabled={busy || (!pick && !data.configured)}
              onChange={(e) => {
                upload(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          {!isPdf && (
            <label className="cropPick">
              Crop before upload
              <input
                className="sr-only"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={(e) => {
                  const f = e.target.files[0];
                  if (f) {
                    if (f.size > 10485760)
                      notify("Maximum file size is 10 MiB.", "warning");
                    else edit(f);
                  }
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </>
      )}
      {crop && (
        <Crop
          pending={!!pick}
          file={crop}
          save={(file) => {
            edit(null);
            upload([file]);
          }}
          cancel={() => edit(null)}
        />
      )}
      {progress && (
        <div className="bar" role="status">
          {progress.name} · {progress.index}/{progress.count} ·{" "}
          {progress.p === 100 ? "Saving to storage…" : progress.p + "%"}
          <progress value={progress.p} max={100} />
        </div>
      )}
      {msg && <p role="status">{msg}</p>}
      {trash && (
        <p>
          Recycled files still use storage. Public links remain accessible until
          permanent deletion.
        </p>
      )}
      {!pick && (
        <>
          <div className="libBar crumbs">
            <button type="button" onClick={() => reset("", trash)}>
              Library
            </button>
            {crumbs.map((f, i) => (
              <button
                key={i}
                type="button"
                onClick={() => reset(crumbs.slice(0, i + 1).join("/"), trash)}
              >
                › {f}
              </button>
            ))}
          </div>
          <div className="folders">
            {Array.from(dirs, ([name, count]) => (
              <button
                key={name}
                type="button"
                onClick={() => reset(path ? path + "/" + name : name, trash)}
              >
                <Folder size={17} />
                {name}
                <small>{count}</small>
              </button>
            ))}
          </div>
        </>
      )}
      {multiple && (
        <button
          type="button"
          aria-expanded={browse}
          onClick={() => setBrowse(!browse)}
        >
          {browse ? "Hide Media Library" : "Choose from Media Library"}
        </button>
      )}
      <section className="mediaResults" hidden={multiple && !browse}>
        <div className="libBar">
          <input
            type="search"
            aria-label="Search media"
            placeholder="Search files or usage"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              select([]);
            }}
          />
          {!pick && (
            <>
              <select
                value={group}
                aria-label="Filter by type"
                onChange={(e) => {
                  filter(e.target.value);
                  select([]);
                }}
              >
                <option value="all">All types</option>
                <option value="image">Images</option>
                <option value="application">PDFs</option>
                <option value="unused">Unused</option>
              </select>
              <button
                type="button"
                aria-label="Change view"
                onClick={() => list(!rows)}
              >
                {rows ? <Grid2X2 /> : <List />}
              </button>
            </>
          )}
        </div>
        {!pick && (
          <div className="libBar">
            <small>{items.length} files</small>
            <button
              type="button"
              disabled={!candidates.length}
              onClick={() =>
                select(selected.length ? [] : candidates.map((a) => a.id))
              }
            >
              {selected.length
                ? "Clear selection"
                : trash
                  ? "Select all"
                  : "Select unused"}
            </button>
            {selected.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => move(selected)}
              >
                {trash ? "Restore" : "Recycle"} selected ({selected.length})
              </button>
            )}
          </div>
        )}
        <div className={rows ? "files rows" : "files"}>
          {items.map((a) => (
            <article key={a.id}>
              <Thumb asset={a} token={token} />
              <div>
                <b title={a.fileName}>{a.fileName}</b>
                <small>
                  {a.category} · {size(a.fileSize)} ·{" "}
                  {a.used ? "In use" : "Unused"}
                </small>
              </div>
              <div className="fileActions">
                {pick ? (
                  <button type="button" onClick={() => pick(a.url)}>
                    Choose
                  </button>
                ) : (
                  <>
                    {(trash || !a.used) && (
                      <input
                        type="checkbox"
                        aria-label={"Select " + a.fileName}
                        checked={selected.includes(a.id)}
                        onChange={(e) =>
                          select(
                            e.target.checked
                              ? [...selected, a.id]
                              : selected.filter((id) => id !== a.id),
                          )
                        }
                      />
                    )}
                    <button type="button" onClick={() => inspect(a)}>
                      Details
                    </button>
                    {a.url ? (
                      <>
                        <a href={a.url} target="_blank" rel="noreferrer">
                          View
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            run(async () => {
                              await navigator.clipboard.writeText(a.url);
                              notify("URL copied.");
                            })
                          }
                        >
                          Copy URL
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          run(async () => {
                            const el = document.createElement("a");
                            el.href = await getLink(a);
                            el.target = "_blank";
                            el.rel = "noreferrer";
                            el.click();
                          })
                        }
                      >
                        View private
                      </button>
                    )}
                    <button type="button" onClick={() => download(a)}>
                      Download
                    </button>
                    <button
                      type="button"
                      disabled={busy || (!trash && a.used)}
                      onClick={() => move([a.id])}
                    >
                      {trash ? "Restore" : "Recycle"}
                    </button>
                    {trash && (
                      <button
                        type="button"
                        disabled={busy || a.used}
                        className="danger"
                        onClick={() => purge(a)}
                      >
                        Delete forever
                      </button>
                    )}
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
        {!items.length && <p>No matching files.</p>}
      </section>
      {info && (
        <Inspector
          asset={info}
          token={token}
          close={() => inspect(null)}
          download={() => download(info)}
          crop={() => {
            const a = info;
            inspect(null);
            run(async () => {
              const blob = await getBlob(a);
              destination(a.category);
              edit(new File([blob], a.fileName, { type: a.mimeType }));
              window.scrollTo(0, 0);
            });
          }}
        />
      )}
    </div>
  );
}
