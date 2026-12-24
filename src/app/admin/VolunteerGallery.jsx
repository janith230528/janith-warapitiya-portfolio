import Library from "./Library";
import Image from "next/image";
import { ArrowUp, ArrowDown, Trash2 } from "lucide-react";

export default function VolunteerGallery({
  token,
  images,
  setImages,
  uploading,
  onBusy,
  dirty,
}) {
  function change(fn) {
    dirty.current = true;
    setImages(fn);
  }
  function add(src) {
    change((old) =>
      old.some((i) => i.src === src)
        ? old
        : [...old, { src, caption: "", published: true }],
    );
  }
  function update(index, values) {
    change((old) =>
      old.map((item, i) => (i === index ? { ...item, ...values } : item)),
    );
  }
  function move(index, delta) {
    change((old) => {
      const next = [...old];
      next.splice(index + delta, 0, ...next.splice(index, 1));
      return next;
    });
  }
  return (
    <fieldset className="assetField volunteerGallery">
      <legend>Images ({images.length})</legend>
      <small>
        Upload one or more photos, or choose existing images. New images stay on
        this device until you save. Removing a photo here keeps the file in the
        Media Library.
      </small>
      <Library
        token={token}
        category="volunteering"
        pick={add}
        multiple
        onBusy={onBusy}
      />
      {images.map((photo, i) => (
        <div key={photo.id || photo.src} className="galleryRow">
          <Image
            unoptimized
            src={photo.src}
            alt={photo.caption || "Volunteering photo " + (i + 1)}
            width={96}
            height={84}
          />
          <div>
            <label>
              Caption {i + 1}
              {photo.src.startsWith("blob:") && <small>Pending save</small>}
              <input
                type="text"
                maxLength={1000}
                placeholder="Describe this image"
                value={photo.caption || ""}
                onChange={(e) => update(i, { caption: e.target.value })}
              />
            </label>
            <div className="galleryActions">
              <label>
                <input
                  type="checkbox"
                  checked={photo.published}
                  onChange={(e) => update(i, { published: e.target.checked })}
                />
                Show
              </label>
              <button
                type="button"
                disabled={!i}
                aria-label={"Move image " + (i + 1) + " up"}
                onClick={() => move(i, -1)}
              >
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                disabled={i === images.length - 1}
                aria-label={"Move image " + (i + 1) + " down"}
                onClick={() => move(i, 1)}
              >
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                className="danger"
                disabled={uploading}
                aria-label={"Remove image " + (i + 1)}
                onClick={() => change((old) => old.filter((_, j) => j !== i))}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </fieldset>
  );
}
