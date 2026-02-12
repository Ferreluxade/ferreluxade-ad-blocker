const btn = document.getElementById("toggleBtn");
const statusEl = document.getElementById("count");

// Initialize default state if not set
chrome.storage.local.get(["enabled"], (result) => {
  if (result.enabled === undefined) {
    chrome.storage.local.set({ enabled: true });
    updateUI(true);
  } else {
    updateUI(result.enabled);
  }
});

btn.addEventListener("click", () => {
  chrome.storage.local.get(["enabled"], (result) => {
    const newState = !result.enabled;

    chrome.storage.local.set({ enabled: newState });

    chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: newState ? ["ruleset_1"] : [],
      disableRulesetIds: newState ? [] : ["ruleset_1"]
    });

    updateUI(newState);
  });
});

function updateUI(enabled) {
  statusEl.textContent = enabled ? "Protection Active" : "Protection Disabled";
  btn.textContent = enabled ? "Disable Protection" : "Enable Protection";
}
