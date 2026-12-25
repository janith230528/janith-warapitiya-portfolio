"use client";
import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  UserRound,
  GraduationCap,
  HandHeart,
  Sparkles,
  CodeXml,
  Award,
  FolderKanban,
  Newspaper,
  Layers,
  Images,
  Share2,
  Briefcase,
  ArrowUpRight,
  PanelLeft,
  LogOut,
  Plus,
  ChevronRight,
  Trash2,
  Pencil,
  Search,
  X,
  RefreshCw,
  LockKeyhole,
  ArrowRight,
  FileText,
} from "lucide-react";
import Image from "next/image";
import { api, studioFetch } from "./session";
import "./admin.css";

import VolunteerGallery from "./VolunteerGallery";
import { Pending, usePending, sendEntry } from "./Pending";
import { useAlerts } from "./Alerts";
import Library, { AssetField } from "./Library";
import Monitor from "./Monitor";
import { Activity } from "lucide-react";
const pages = {
  overview: ["Overview", LayoutDashboard],
  media: ["Media Library", Images],
  monitor: ["System Monitoring", Activity],
  profile: ["Personal profile", UserRound],
  role: ["Roles", Briefcase],
  socialLink: ["Social links", Share2],
  education: ["Education", GraduationCap],
  volunteer: ["Volunteering", HandHeart],
  interest: ["Interests & learning", Sparkles],
  skillCategory: ["Skill categories", Layers],
  skill: ["Skills", CodeXml],
  certification: ["Certifications", Award],
  project: ["Projects", FolderKanban],
  blogPost: ["Blog posts", Newspaper],
};
const stats = [
  "project",
  "certification",
  "skill",
  "blogPost",
  "volunteer",
  "education",
];
const colors = [
  "#59baff",
  "#f1ca78",
  "#51dec0",
  "#bb9aff",
  "#ff99ae",
  "#76ceff",
];
const names = {
  src: "Image path or URL",
  cvUrl: "CV path or URL",
  categoryId: "Category",
  href: "Link URL",
  kind: "Group",
  sortOrder: "Display order",
  date: "Date label",
  issuedAt: "Issue date",
  pdf: "PDF path or URL",
  publishedAt: "Publication date",
  published: "Published in database",
  current: "Currently studying",
};
const label = (k) =>
  names[k] ||
  k[0].toUpperCase() +
    k.slice(1).replace(/[A-Z]/g, (c) => " " + c.toLowerCase());
const title = (r) =>
  r.fullName || r.title || r.name || r.organization || r.caption || r.src;
const lists = ["languages", "workPreferences", "badges", "contactTags"];
const optional = [
  "availability",
  "portrait",
  "logo",
  "background",
  "cvUrl",
  "whatsapp",
  "color",
  "icon",
  "linkedin",
  "caption",
  "pdf",
  "credential",
  "issuedAt",
  "description",
  "url",
  "repository",
  "image",
  "excerpt",
  "publishedAt",
];
const safe = (s) =>
  typeof s === "string" &&
  /^(https?:\/\/|\/(?!\/))/.test(s) &&
  !s.includes("\\");

function Icon({ page }) {
  const Glyph = pages[page][1];
  return <Glyph size={18} aria-hidden />;
}
function Edit({ model, row, data, close, save, working, error }) {
  const ref = useRef(null);
  const dirty = useRef(false);
  const pending = usePending();
  const { ask, remove } = useAlerts();
  useEffect(() => () => remove("pending"), [remove]);
  const [images, setImages] = useState(row.images || []);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    function warn(e) {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      dialog.close();
    };
  }, []);
  function cancel() {
    if (working || uploading) return;
    if (!dirty.current) return close();
    ask({
      warning: true,
      title: "Discard unsaved changes?",
      message: "Your edits and pending files will be discarded.",
      cancel: "Keep editing",
      label: "Discard changes",
      action: close,
    });
  }
  const fields = data[model].fields.filter((k) => k !== "images");
  function submit(e) {
    e.preventDefault();
    if (uploading || working) return;
    const form = new FormData(e.currentTarget);
    const values = {};
    for (const k of fields) {
      const v = String(form.get(k) || "").trim();
      values[k] =
        k === "skills"
          ? form.getAll(k)
          : lists.includes(k)
            ? v
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : ["current", "published"].includes(k)
              ? form.has(k)
              : k === "sortOrder"
                ? Number(v)
                : v && k.endsWith("At")
                  ? row[k]?.slice(0, 10) === v
                    ? row[k]
                    : new Date(v).toISOString()
                  : v || null;
    }
    if (model === "volunteer")
      values.images = images.map(({ id, src, caption, published }) => ({
        id,
        src,
        caption: caption?.trim() || null,
        published,
      }));
    save(row, pending.prepare(values));
  }
  function control(k) {
    const value =
      row[k] ?? (k === "sortOrder" ? data[model].records.length : "");
    const required =
      !optional.includes(k) &&
      !lists.includes(k) &&
      !(k === "src" && model === "skill");
    if (
      [
        "portrait",
        "logo",
        "background",
        "cvUrl",
        "src",
        "preview",
        "pdf",
        "image",
      ].includes(k)
    )
      return (
        <AssetField
          key={k}
          name={k}
          model={model}
          value={value}
          label={label(k)}
          required={required}
          onUpdate={() => {
            dirty.current = true;
          }}
        />
      );
    const options = k === "categoryId" ? data.skillCategory.records : null;
    if (k === "skills")
      return (
        <fieldset key={k}>
          <legend>Technologies</legend>
          <div className="choices">
            {data.skill.records.map((s) => (
              <label key={s.id}>
                <input
                  type="checkbox"
                  name={k}
                  value={s.id}
                  defaultChecked={row.skills?.some((t) => s.id === t.id)}
                />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>
      );
    if (k === "published" || k === "current")
      return (
        <label className="toggle" key={k}>
          <input type="checkbox" name={k} defaultChecked={!!value} />
          {label(k)}
        </label>
      );
    return (
      <label key={k}>
        {label(k)}
        {required ? " *" : ""}
        {options ? (
          <select name={k} defaultValue={value} required>
            <option value="">Select an entry</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {title(o)}
              </option>
            ))}
          </select>
        ) : k === "kind" ? (
          <select name={k} defaultValue={value || "INTEREST"}>
            <option value="INTEREST">Area of interest</option>
            <option value="LEARNING">Currently learning</option>
            <option value="SOFT_SKILL">Soft skill</option>
          </select>
        ) : ["bio", "body", "description", "contactIntro", "excerpt"].includes(
            k,
          ) ? (
          <textarea
            name={k}
            defaultValue={value}
            rows={k === "body" ? 12 : 4}
            required={required}
          />
        ) : (
          <input
            name={k}
            required={required}
            min={k === "sortOrder" ? 0 : undefined}
            type={
              k === "sortOrder"
                ? "number"
                : k.endsWith("At")
                  ? "date"
                  : k === "email"
                    ? "email"
                    : [
                          "href",
                          "url",
                          "repository",
                          "credential",
                          "linkedin",
                        ].includes(k)
                      ? "url"
                      : "text"
            }
            defaultValue={
              lists.includes(k)
                ? (value || []).join(", ")
                : k.endsWith("At")
                  ? value.slice(0, 10)
                  : value
            }
            placeholder={
              lists.includes(k)
                ? "Separate with commas"
                : k === "color"
                  ? "#00A8FF"
                  : k === "slug"
                    ? "my-first-post"
                    : ""
            }
          />
        )}
        {lists.includes(k) && <small>Separate items with commas</small>}
      </label>
    );
  }
  return (
    <Pending.Provider value={pending}>
      <dialog
        ref={ref}
        aria-label={pages[model][0]}
        onCancel={(e) => {
          e.preventDefault();
          cancel();
        }}
      >
        <form onSubmit={submit} onChange={() => (dirty.current = true)}>
          <header>
            <div>
              <small>{row.id ? "EDIT" : "CREATE"}</small>
              <h2>{pages[model][0]}</h2>
            </div>
            <button type="button" aria-label="Close" onClick={cancel}>
              <X />
            </button>
          </header>
          <div className="fields" inert={working ? "" : undefined}>
            {fields
              .filter((k) => !["sortOrder", "published"].includes(k))
              .map(control)}
            {model === "volunteer" && (
              <VolunteerGallery
                images={images}
                setImages={setImages}
                uploading={uploading}
                onBusy={setUploading}
                dirty={dirty}
              />
            )}
            {fields.includes("published") && (
              <>
                {control("sortOrder")}
                {control("published")}
              </>
            )}
          </div>
          {error && <p role="alert">{error}</p>}
          <footer>
            <button type="button" onClick={cancel} disabled={working}>
              Cancel
            </button>
            <button className="primary" disabled={working || uploading}>
              {uploading ? "Uploading…" : working ? "Saving…" : "Save changes"}
            </button>
          </footer>
        </form>
      </dialog>
    </Pending.Provider>
  );
}

export default function Admin({ brand }) {
  const [checking, setChecking] = useState(true);
  const { ask, notify, remove, clear } = useAlerts();
  const [refresh, tick] = useState(0);
  const [data, setData] = useState(null),
    [page, setPage] = useState("overview"),
    [editing, edit] = useState(null);
  const [working, busy] = useState(false),
    [error, setError] = useState("");
  function fail(message) {
    setError(message);
    if (message) notify(message, "error");
  }
  const [query, search] = useState(""),
    [status, filter] = useState("all"),
    [limit, show] = useState(10);
  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(20000),
    ]);
    function expired() {
      setData(null);
      edit(null);
      setPage("overview");
      setError("Session expired. Please sign in again.");
    }
    async function restore() {
      try {
        const response = await studioFetch(api + "/session", { signal });
        if (!response.ok) throw Error("Session check unavailable.");
        if ((await response.json()).authenticated) {
          const result = await studioFetch(api, { signal });
          if (!result.ok) throw Error("Unable to restore dashboard.");
          const records = await result.json();
          if (!controller.signal.aborted) setData(records);
        }
      } catch {
        if (!controller.signal.aborted)
          setError(
            "Could not restore your session. Check the local API and try again.",
          );
      } finally {
        if (!controller.signal.aborted) setChecking(false);
      }
    }
    window.addEventListener("studio-expired", expired);
    restore();
    return () => {
      controller.abort();
      window.removeEventListener("studio-expired", expired);
    };
  }, []);
  const [compact, collapse] = useState(false),
    [mobile, menu] = useState(false);

  async function request(path = "", method = "GET", body) {
    if (body instanceof FormData)
      return sendEntry(api + path, method, body, notify, remove);
    const r = await studioFetch(api + path, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!r.ok)
      throw Error(
        {
          401: "Session expired. Please sign in again.",
          403: "Local admin access is disabled.",
          429: "Too many requests. Try again later.",
        }[r.status] ||
          ([400, 409].includes(r.status)
            ? await r.text()
            : "Could not load portfolio data."),
      );
    if (method === "GET") return r.json();
  }
  async function run(action) {
    if (working) return;
    busy(true);
    fail("");
    try {
      await action();
    } catch (e) {
      fail(
        e instanceof TypeError
          ? "Cannot reach the local portfolio API. Check the backend server."
          : e.message,
      );
    } finally {
      busy(false);
    }
  }
  const reload = async () => setData(await request());
  function go(p) {
    setPage(p);
    menu(false);
    search("");
    filter("all");
    show(10);
    fail("");
    window.scrollTo(0, 0);
  }
  function change(row, body, confirmed = false) {
    if (!body && !confirmed)
      return ask({
        title: "Delete entry?",
        message:
          title(row) +
          (page === "volunteer"
            ? "\nGallery files stay in the Media Library."
            : "") +
          "\nThis cannot be undone.",
        label: "Delete entry",
        action: () => change(row, null, true),
      });
    return run(async () => {
      await request(
        "/" +
          page +
          (row.id
            ? "?" + new URLSearchParams({ id: row.id, version: row.updatedAt })
            : ""),
        !body ? "DELETE" : row.id ? "PUT" : "POST",
        body,
      );
      edit(null);
      notify(body ? "Changes saved to database" : "Entry deleted");
      try {
        await reload();
      } catch {
        fail("Saved. Refresh to load the latest records.");
      }
    });
  }
  if (!data)
    return (
      <div
        className="studio login"
        style={{
          "--brand-image": brand?.background
            ? "url(" + JSON.stringify(brand.background) + ")"
            : "none",
        }}
      >
        <form
          method="post"
          className="panel relative"
          onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.access;
            run(async () => {
              const response = await studioFetch(api + "/session", {
                method: "POST",
                headers: { Authorization: "Bearer " + input.value.trim() },
              });
              input.value = "";
              if (!response.ok) {
                throw Error(
                  {
                    401: "Incorrect admin key.",
                    403: "Local admin access is disabled.",
                    429: "Too many requests. Try again later.",
                  }[response.status] || "Could not sign in.",
                );
              }
              await reload();
              notify("Signed in successfully.");
            });
          }}
        >
          <Image
            unoptimized
            width={180}
            height={90}
            src={brand?.logo || "/favicon.png"}
            alt="Janith Warapitiya"
          />
          <small>PORTFOLIO STUDIO</small>
          {checking && (
            <p role="status" className="absolute inset-x-0 top-1/2">
              Checking session...
            </p>
          )}
          <div
            style={{
              display: "contents",
              visibility: checking ? "hidden" : "visible",
            }}
          >
            <h1>Welcome back</h1>
            <p>Sign in to manage your portfolio.</p>
            <label>
              Local admin key
              <input
                name="access"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Enter your private key"
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={working}>
              <LockKeyhole size={16} />
              {working ? "Opening studio…" : "Sign in"}
              <ArrowRight size={16} />
            </button>
            <a href="/">Return to portfolio</a>
          </div>
        </form>
      </div>
    );
  const profile = data.profile.records[0];
  const rows = data[page]?.records || [];
  const matches = rows.filter(
    (r) =>
      (status === "all" || r.published === (status === "published")) &&
      JSON.stringify(r).toLowerCase().includes(query.toLowerCase()),
  );
  const recent = Object.entries(data)
    .flatMap(([p, d]) => d.records.map((r) => ({ p, r })))
    .sort((a, b) => b.r.updatedAt.localeCompare(a.r.updatedAt))
    .slice(0, 5);
  function item(p, r, overview = false) {
    const image =
      r.preview || r.image || r.src || r.portrait || r.images?.[0]?.src;
    const detail =
      r.issuer ||
      r.institution ||
      (r.images ? r.role + " · " + r.images.length + " images" : r.role) ||
      r.href ||
      r.email ||
      r.kind?.replaceAll("_", " ") ||
      data.skillCategory.records.find((c) => c.id === r.categoryId)?.title;
    return (
      <div className="line" key={p + r.id}>
        <button
          className="record"
          onClick={() => {
            go(p);
            edit(r);
          }}
        >
          <span className="thumb">
            {safe(image) ? (
              <Image unoptimized width={180} height={90} src={image} alt="" />
            ) : (
              <Icon page={p} />
            )}
          </span>
          <span>
            <b>{title(r)}</b>
            <small>{overview ? pages[p][0] : detail || pages[p][0]}</small>
          </span>
        </button>
        {overview ? (
          <>
            <time>
              {new Date(r.updatedAt).toLocaleDateString("en", {
                month: "short",
                day: "numeric",
              })}
            </time>
            <ChevronRight size={15} />
          </>
        ) : (
          <>
            {r.pdf && safe(r.pdf) && (
              <a
                href={r.pdf}
                target="_blank"
                rel="noreferrer"
                aria-label="Preview PDF"
              >
                <FileText size={17} />
              </a>
            )}
            {p !== "profile" && (
              <span className={r.published ? "live" : "draft"}>
                {r.published ? "Published" : "Draft"}
              </span>
            )}
            <button aria-label={"Edit " + title(r)} onClick={() => edit(r)}>
              <Pencil size={16} />
            </button>
            {p !== "profile" && (
              <button
                className="danger"
                aria-label={"Delete " + title(r)}
                disabled={working}
                onClick={() => change(r)}
              >
                <Trash2 size={16} />
              </button>
            )}
          </>
        )}
      </div>
    );
  }
  return (
    <div
      className={
        "studio " + (compact ? "compact " : "") + (mobile ? "open" : "")
      }
    >
      {mobile && (
        <button
          className="shade"
          aria-label="Dismiss navigation"
          onClick={() => menu(false)}
        />
      )}
      <aside>
        <div className="brand">
          <Image
            unoptimized
            width={180}
            height={90}
            src={profile.logo || "/favicon.png"}
            alt="JW"
          />
          <small>STUDIO</small>
        </div>
        <nav>
          {Object.entries(pages).map(([p, [name]]) => (
            <div key={p}>
              {["overview", "profile", "skillCategory"].includes(p) && (
                <small>
                  {p === "overview"
                    ? "WORKSPACE"
                    : p === "profile"
                      ? "ABOUT ME"
                      : "PORTFOLIO"}
                </small>
              )}
              <button
                title={name}
                aria-current={page === p ? "page" : undefined}
                onClick={() => go(p)}
              >
                <Icon page={p} />
                <span>{name}</span>
              </button>
            </div>
          ))}
        </nav>
        <button
          disabled={working}
          onClick={() =>
            run(async () => {
              const response = await studioFetch(api + "/session", {
                method: "DELETE",
              });
              if (!response.ok)
                throw Error("Could not sign out. Please try again.");
              clear();
              notify("Signed out.", "info");
              setData(null);
              go("overview");
            })
          }
          title="Sign out"
        >
          <LogOut size={18} />
          <span>Sign out</span>
        </button>
      </aside>
      <section className="workspace">
        <header>
          <button
            aria-label="Toggle navigation"
            onClick={() =>
              window.innerWidth <= 800 ? menu(!mobile) : collapse(!compact)
            }
          >
            <PanelLeft size={19} />
          </button>
          <b>{pages[page][0]}</b>
          <div />
          <button
            disabled={working}
            onClick={() => {
              tick((n) => n + 1);
              if (page !== "monitor") run(reload);
            }}
            aria-label="Refresh"
          >
            <RefreshCw size={16} />
          </button>
          <a href="/" target="_blank" rel="noreferrer">
            Portfolio <ArrowUpRight size={16} />
          </a>
          <button
            className="avatar"
            aria-label="Personal profile"
            onClick={() => go("profile")}
          >
            {safe(profile.portrait) ? (
              <Image
                unoptimized
                width={180}
                height={90}
                src={profile.portrait}
                alt=""
              />
            ) : (
              "JW"
            )}
          </button>
        </header>
        <div className="canvas">
          <small>LOCAL WORKSPACE</small>
          <div className="headline">
            <h1>
              {page === "overview" ? (
                <>
                  Welcome back, <em>{profile.firstName}</em>
                </>
              ) : (
                pages[page][0]
              )}
            </h1>
            {page !== "overview" && page !== "monitor" && page !== "media" && (
              <button
                className="primary"
                onClick={() => edit(page === "profile" ? profile : {})}
              >
                {page === "profile" ? <Pencil size={16} /> : <Plus size={16} />}
                {page === "profile" ? "Edit profile" : "Add entry"}
              </button>
            )}
          </div>
          {page !== "monitor" && page !== "media" && (
            <p>Published changes appear on the next portfolio reload.</p>
          )}
          {error && !editing && <p role="alert">{error}</p>}
          {page === "media" ? (
            <Library refresh={refresh} />
          ) : page === "monitor" ? (
            <Monitor url={api} refresh={refresh} />
          ) : page === "overview" ? (
            <>
              {" "}
              <Monitor
                summary
                url={api}
                refresh={refresh}
                open={() => go("monitor")}
              />
              <div className="stats">
                {stats.map((p, i) => (
                  <button
                    className="panel"
                    key={p}
                    style={{ "--accent": colors[i] }}
                    onClick={() => go(p)}
                  >
                    <span className="tile">
                      <Icon page={p} />
                    </span>
                    <ArrowUpRight size={16} />
                    <strong>{data[p].records.length}</strong>
                    {pages[p][0]}
                  </button>
                ))}
              </div>
              <div className="split">
                <div className="panel">
                  <h2>Recently updated</h2>
                  {recent.map(({ p, r }) => item(p, r, true))}
                </div>
                <div className="panel actions">
                  <h2>Quick actions</h2>
                  {[
                    ["project", "Add project"],
                    ["certification", "Add certificate"],
                    ["blogPost", "Write a post"],
                    ["skill", "Add skill"],
                    ["profile", "Edit profile & CV"],
                  ].map(([p, t]) => (
                    <button
                      key={p}
                      onClick={() => {
                        go(p);
                        edit(p === "profile" ? profile : {});
                      }}
                    >
                      <Icon page={p} />
                      {t}
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="panel collection">
              {page !== "profile" && (
                <div className="tools">
                  <label>
                    <Search size={17} />
                    <input
                      aria-label="Search"
                      placeholder="Search entries"
                      value={query}
                      onChange={(e) => search(e.target.value)}
                    />
                  </label>
                  <select
                    aria-label="Publication status"
                    value={status}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="all">All statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              )}
              {matches.slice(0, limit).map((r) => item(page, r))}
              {!matches.length && (
                <p className="empty">
                  {rows.length
                    ? "No matching entries."
                    : "No entries yet. Add your first one above."}
                </p>
              )}
              {limit < matches.length && (
                <button className="more" onClick={() => show(limit + 10)}>
                  Show more · {matches.length - limit} remaining
                </button>
              )}
            </div>
          )}
        </div>
      </section>
      {editing && (
        <Edit
          model={page}
          row={editing}
          data={data}
          close={() => {
            edit(null);
            fail("");
          }}
          save={change}
          working={working}
          error={error}
        />
      )}
    </div>
  );
}
