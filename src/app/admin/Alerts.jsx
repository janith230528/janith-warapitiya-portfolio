"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  CheckCircle2,
  TriangleAlert,
  Info,
  CircleX,
  X,
  Trash2,
  LoaderCircle,
  UploadCloud,
} from "lucide-react";
import "./alerts.css";

const Context = createContext(null);
export const useAlerts = () => useContext(Context);
const types = {
  success: [CheckCircle2, "Success", 3000],
  error: [CircleX, "Something went wrong", 5000],
  warning: [TriangleAlert, "Attention", 4000],
  info: [Info, "Notice", 3000],
  upload: [UploadCloud, "Uploading", 0],
};

function Toast({ item, remove }) {
  const [Icon, title, duration] = types[item.kind];
  const ms = item.sticky ? 0 : item.undo ? 8000 : duration;
  const [leaving, exit] = useState(false);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => remove(item.id), 250);
    return () => clearTimeout(timer);
  }, [leaving, item.id, remove]);
  return (
    <div
      className={"flash " + item.kind + (leaving ? " leaving" : "")}
      role={item.kind === "error" ? "alert" : "status"}
    >
      <Icon size={21} />
      <div>
        <b>{item.title || title}</b>
        <p>{item.message}</p>
        {item.undo && (
          <button
            type="button"
            onClick={() => {
              remove(item.id);
              item.undo();
            }}
          >
            Undo
          </button>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => exit(true)}
      >
        <X size={16} />
      </button>
      {ms > 0 && (
        <i
          style={{ animationDuration: ms + "ms" }}
          onAnimationEnd={() => exit(true)}
        />
      )}
      {item.kind === "upload" && <progress value={item.progress} max={100} />}
    </div>
  );
}
function Prompt({ options, close }) {
  const ref = useRef(null),
    [working, busy] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const Icon = options.warning ? TriangleAlert : Trash2;
  return (
    <dialog
      ref={ref}
      className={"studioPrompt " + (options.warning ? "warning" : "error")}
      role="alertdialog"
      aria-labelledby="prompt-title"
      aria-describedby="prompt-copy"
      onCancel={(e) => {
        e.preventDefault();
        if (!working) close();
      }}
    >
      <button
        type="button"
        className="dismiss"
        aria-label="Close confirmation"
        disabled={working}
        onClick={close}
      >
        <X size={18} />
      </button>
      <div className="symbol">
        <Icon />
      </div>
      <h2 id="prompt-title">{options.title}</h2>
      <p id="prompt-copy">{options.message}</p>
      <div className="promptActions">
        <button type="button" disabled={working} onClick={close}>
          {options.cancel || "Cancel"}
        </button>
        <button
          type="button"
          disabled={working}
          onClick={async () => {
            busy(true);
            try {
              await options.action();
            } finally {
              close();
            }
          }}
        >
          {working && <LoaderCircle size={16} className="animate-spin" />}
          {options.label}
        </button>
      </div>
    </dialog>
  );
}
export default function Alerts({ children }) {
  const [items, set] = useState([]),
    [prompt, ask] = useState(null),
    [host, target] = useState(null);
  const serial = useRef(0);
  const remove = useCallback(
    (id) => set((old) => old.filter((n) => n.id !== id)),
    [],
  );
  const notify = useCallback((message, kind = "success", extra = {}) => {
    const id = extra.id || String(++serial.current);
    set((old) =>
      [
        ...old.filter((n) => n.id !== id),
        { ...extra, id, message, kind },
      ].slice(-3),
    );
    return id;
  }, []);
  useEffect(() => {
    const sync = () =>
      target(document.querySelector(".studio dialog[open]") || document.body);
    const observer = new MutationObserver(sync);
    sync();
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    function invalid(e) {
      if (!e.target.closest(".studio")) return;
      e.preventDefault();
      if (
        e.target !==
        e.target.form?.querySelector(
          "input:invalid,select:invalid,textarea:invalid",
        )
      )
        return;
      e.target.focus();
      notify(e.target.validationMessage, "warning", {
        id: "validation",
        title: "Check the form",
      });
    }
    document.addEventListener("invalid", invalid, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("invalid", invalid, true);
    };
  }, [notify]);
  return (
    <Context.Provider value={{ notify, remove, ask, clear: () => set([]) }}>
      {children}
      {host &&
        createPortal(
          <div className="studioFlashes">
            {items.map((n) => (
              <Toast key={n.id + "-" + n.kind} item={n} remove={remove} />
            ))}
          </div>,
          host,
        )}
      {prompt && <Prompt options={prompt} close={() => ask(null)} />}
    </Context.Provider>
  );
}
