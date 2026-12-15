const dialog = document.querySelector("#cosmos-dialog");
const form = dialog.querySelector("form");
const category = form.elements.category;
const keyword = form.elements.q;
const status = dialog.querySelector("[role=status]");
const results = dialog.querySelector(".cosmos-results");
const api = "https://atelier-cosmos-search.watery-reindeer.workers.dev/search";
let searchRequest;
let imageRequest;

window.openCosmos = (slot = "face") => {
  category.value = slot;
  keyword.value = "";
  results.replaceChildren();
  status.textContent = "";
  dialog.showModal();
  form.requestSubmit();
};

dialog.querySelector(".cosmos-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  searchRequest?.abort();
  imageRequest?.abort();
});

async function importImage(item, slot, button) {
  if (!dialog.querySelector("#cosmos-permission").checked) {
    status.textContent = "Konfirmasi izin penggunaan gambar terlebih dahulu.";
    dialog.querySelector("#cosmos-permission").focus();
    return;
  }
  imageRequest?.abort();
  const controller = new AbortController();
  imageRequest = controller;
  button.disabled = true;
  status.textContent = "Memuat gambar…";
  try {
    const response = await fetch(imageUrl(item.image, 900), {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
      credentials: "omit",
      referrerPolicy: "no-referrer"
    });
    const image = await response.blob();
    if (!response.ok || image.type !== "image/webp" || image.size > 8_000_000) throw new Error();
    if (controller.signal.aborted || !dialog.open) return;
    dialog.close();
    processImageFile(new File([image], "cosmos-reference.webp", { type: image.type }), slot);
    document.querySelector('[data-cosmos-trigger]')?.focus();
  } catch {
    if (!controller.signal.aborted) status.textContent = "Gambar gagal dimuat. Coba lagi atau pilih gambar lain.";
  } finally {
    button.disabled = false;
  }
}

function imageUrl(id, width) {
  return "https://cdn.cosmos.so/" + id + "?format=webp&w=" + width;
}

function appendResult(item, slot) {
  if (!/^[a-f0-9-]{36}$/i.test(item.image) || !/^\d+$/.test(item.id)) return;
  const card = document.createElement("article");
  const image = new Image();
  image.src = imageUrl(item.image, 400);
  image.alt = item.caption || "Referensi dari Cosmos";
  image.loading = "lazy";
  image.referrerPolicy = "no-referrer";
  const actions = document.createElement("div");
  const use = document.createElement("button");
  use.type = "button";
  use.textContent = "Pakai";
  use.setAttribute("aria-label", "Pakai " + image.alt);
  use.addEventListener("click", () => importImage(item, slot, use));
  const source = document.createElement("a");
  source.href = "https://www.cosmos.so/e/" + item.id;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "Sumber";
  source.setAttribute("aria-label", "Buka sumber " + image.alt);
  actions.append(use, source);
  card.append(image, actions);
  results.append(card);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  searchRequest?.abort();
  imageRequest?.abort();
  const controller = new AbortController();
  searchRequest = controller;
  const slot = category.value;
  const url = new URL(api);
  url.search = new URLSearchParams({ category: slot, q: keyword.value.trim() });
  results.replaceChildren();
  dialog.querySelector("#cosmos-permission").checked = false;
  status.textContent = "Mencari referensi…";
  try {
    const response = await fetch(url, {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)])
    });
    if (response.status === 429) {
      status.textContent = "Terlalu banyak pencarian. Coba lagi sebentar lagi.";
      return;
    }
    if (!response.ok) throw new Error();
    const { items } = await response.json();
    if (controller.signal.aborted) return;
    items.forEach(item => appendResult(item, slot));
    status.textContent = results.childElementCount
      ? results.childElementCount + " referensi ditemukan."
      : "Belum ada hasil. Coba kata kunci lain.";
  } catch {
    if (!controller.signal.aborted) status.textContent = "Pencarian sedang gagal. Coba lagi.";
  }
});

category.addEventListener("change", () => form.requestSubmit());
