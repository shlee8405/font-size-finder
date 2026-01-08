document.addEventListener('DOMContentLoaded', () => {
    const fontSizeInput = document.getElementById('fontSize');
    const colorInput = document.getElementById('highlightColor');
    const colorValueDisplay = document.querySelector('.color-value');
    const findBtn = document.getElementById('findBtn');
    const resetBtn = document.getElementById('resetBtn');

    // Load saved settings
    chrome.storage.local.get(['size', 'operator', 'color'], (result) => {
        if (result.size) fontSizeInput.value = result.size;
        if (result.operator) {
            const rad = document.querySelector(`input[name="operator"][value="${result.operator}"]`);
            if (rad) rad.checked = true;
        }
        if (result.color) {
            colorInput.value = result.color;
            colorValueDisplay.textContent = result.color.toUpperCase();
        }
    });

    // Update color hex display
    colorInput.addEventListener('input', (e) => {
        colorValueDisplay.textContent = e.target.value.toUpperCase();
    });

    findBtn.addEventListener('click', async () => {
        const size = parseFloat(fontSizeInput.value);
        if (isNaN(size)) {
            alert('Please enter a valid font size');
            return;
        }

        const operator = document.querySelector('input[name="operator"]:checked').value;
        const color = colorInput.value;

        // Save settings
        chrome.storage.local.set({ size, operator, color });

        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        if (tab) {
            // Ensure content script is injected (it might not be if we navigated)
            // But main logic usually relies on manifest injection for all_urls or activeTab.
            // Since we added storage permission + content script in manifest matches all_urls, 
            // the content script should be there. 
            // Explicit injection is good for "activeTab" if host permissions aren't broad.
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js']
            }, () => {
                chrome.tabs.sendMessage(tab.id, {
                    action: 'highlight',
                    size,
                    operator,
                    color
                });
            });
        }
    });

    resetBtn.addEventListener('click', async () => {
        // Clear storage
        chrome.storage.local.remove(['size', 'operator', 'color']);

        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab) {
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: ['content.js']
            }, () => {
                chrome.tabs.sendMessage(tab.id, {
                    action: 'reset'
                });
            });
        }
    });
});
