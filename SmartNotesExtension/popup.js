document.addEventListener("DOMContentLoaded", () => {
  const imageInput = document.getElementById("imageInput");

  function sendMessage(msg) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, msg);
    });
  }

  // Tools
  document.getElementById("highlight").onclick = () =>
    sendMessage({ tool: "HIGHLIGHT" });

  document.getElementById("erase").onclick = () =>
    sendMessage({ tool: "ERASE" });

  document.getElementById("stop").onclick = () =>
    sendMessage({ tool: "NONE" });

  // Add image
  imageInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      sendMessage({
        action: "ADD_IMAGE",
        image: reader.result
      });
    };
    reader.readAsDataURL(file);
  };

  // Export choice
  document.getElementById("export").onclick = () => {
    const format = confirm("Export as PDF?\nPress Cancel for TXT")
      ? "PDF"
      : "TXT";

    sendMessage({
      action: "EXPORT",
      format
    });
  };
});
