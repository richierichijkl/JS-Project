console.log("Lecture Notes content script loaded");

let currentTool = "NONE";
let images = [];

/* =========================
   LOAD SAVED DATA
========================= */
chrome.storage.local.get(window.location.href, (res) => {
  if (res[window.location.href]) {
    const data = res[window.location.href];
    document.body.innerHTML += data.html || "";
    images = data.images || [];
  }
});

/* =========================
   RECEIVE COMMANDS
========================= */
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.tool) currentTool = msg.tool;

  if (msg.action === "ADD_IMAGE") {
    images.push(msg.image);
    saveData();
  }

  if (msg.action === "EXPORT") {
    exportNotes(msg.format);
  }
});

/* =========================
   HIGHLIGHT
========================= */
document.addEventListener("mouseup", () => {
  if (currentTool !== "HIGHLIGHT") return;

  const sel = window.getSelection();
  if (!sel || !sel.toString()) return;

  try {
    const range = sel.getRangeAt(0);
    const mark = document.createElement("mark");
    mark.style.backgroundColor = "yellow";

    range.surroundContents(mark);
    sel.removeAllRanges();
    saveData();
  } catch {}
});

/* =========================
   ERASE
========================= */
document.addEventListener("click", (e) => {
  if (currentTool === "ERASE" && e.target.tagName === "MARK") {
    e.target.replaceWith(
      document.createTextNode(e.target.textContent)
    );
    saveData();
  }
});

/* =========================
   SAVE
========================= */
function saveData() {
  chrome.storage.local.set({
    [window.location.href]: {
      html: document.body.innerHTML,
      images
    }
  });
}

/* =========================
   EXPORT
========================= */
function exportNotes(format) {
  const textNotes = [...document.querySelectorAll("mark")]
    .map(m => "- " + m.textContent.trim())
    .join("\n");

  if (format === "TXT") {
    const blob = new Blob([textNotes], { type: "text/plain" });
    download(blob, "lecture-notes.txt");
  }

  if (format === "PDF") {
    const win = window.open("", "_blank");
    win.document.write("<h2>Lecture Notes</h2>");

    textNotes.split("\n").forEach(t =>
      win.document.write(`<p>${t}</p>`)
    );

    images.forEach(img =>
      win.document.write(`<img src="${img}" style="max-width:100%">`)
    );

    win.print();
  }
}

function download(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
