chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.action === "CAPTURE") {
    chrome.tabs.captureVisibleTab(null, { format: "png" }, (image) => {
      chrome.tabs.sendMessage(sender.tab.id, {
        action: "IMAGE_READY",
        image
      });
    });
  }
});
