(function() {
    // Prevent multiple injections
    if (window.fsfInitialized) return;
    window.fsfInitialized = true;

    let observer = null;
    let currentSettings = null; // { size, operator, color }
    let isProcessing = false;

    // Check for saved settings on load
    chrome.storage.local.get(['size', 'operator', 'color'], (result) => {
        if (result.size && result.operator && result.color) {
            applySettings(result.size, result.operator, result.color);
        }
    });

    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'highlight') {
            // Reset previous highlights on manual action to ensure clean state
            resetHighlights();
            applySettings(request.size, request.operator, request.color);
        } else if (request.action === 'reset') {
            stopAndClear();
        }
    });

    function applySettings(size, operator, color) {
        currentSettings = { size, operator, color };
        
        // Initial Run
        findAndHighlight(size, operator, color);

        // Start Observer if not already running
        if (!observer) {
            observer = new MutationObserver((mutations) => {
                if (isProcessing) return;
                isProcessing = true;
                
                // Debounce slightly or just run
                requestAnimationFrame(() => {
                    if (currentSettings) {
                        findAndHighlight(currentSettings.size, currentSettings.operator, currentSettings.color);
                    }
                    isProcessing = false;
                });
            });
            
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
    }

    function stopAndClear() {
        currentSettings = null;
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        resetHighlights();
    }

    function resetHighlights() {
        const highlighted = document.querySelectorAll('[data-fsf-highlighted="true"]');
        highlighted.forEach(el => {
            el.style.backgroundColor = el.dataset.fsfOriginalBg || '';
            el.style.color = el.dataset.fsfOriginalColor || '';
            delete el.dataset.fsfHighlighted;
            delete el.dataset.fsfOriginalBg;
            delete el.dataset.fsfOriginalColor;
        });
    }

    function hasDirectText(node) {
        if (!node.childNodes) return false;
        for (let i = 0; i < node.childNodes.length; i++) {
            const child = node.childNodes[i];
            if (child.nodeType === Node.TEXT_NODE && /\S/.test(child.nodeValue)) {
                return true;
            }
        }
        return false;
    }

    function findAndHighlight(targetSize, operator, color) {
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_ELEMENT,
            {
                acceptNode: (node) => {
                    // Skip hidden/scripts/etc
                    if (node.tagName === 'SCRIPT' || 
                        node.tagName === 'STYLE' || 
                        node.tagName === 'NOSCRIPT' || 
                        node.tagName === 'IFRAME') {
                        return NodeFilter.FILTER_REJECT;
                    }
                    
                    // Skip checks for already highlighted nodes
                    if (node.dataset.fsfHighlighted === "true") {
                        return NodeFilter.FILTER_REJECT; 
                    }

                    if (hasDirectText(node)) {
                        return NodeFilter.FILTER_ACCEPT;
                    }
                    
                    // Skip this node itself, but traverse children
                    return NodeFilter.FILTER_SKIP;
                }
            }
        );

        while (walker.nextNode()) {
            const node = walker.currentNode;
            
            // No need to check innerText again, the filter ensures we have direct text.

            const style = window.getComputedStyle(node);
            const fontSizePx = style.fontSize;
            const currentSize = parseFloat(fontSizePx);

            if (isNaN(currentSize)) continue;

            let match = false;
            switch (operator) {
                case 'lt': match = currentSize < targetSize; break;
                case 'lte': match = currentSize <= targetSize; break;
                case 'eq': match = currentSize === targetSize; break;
                case 'gte': match = currentSize >= targetSize; break;
                case 'gt': match = currentSize > targetSize; break;
            }

            if (match) {
                if (!node.dataset.fsfHighlighted) {
                    node.dataset.fsfHighlighted = "true";
                    node.dataset.fsfOriginalBg = node.style.backgroundColor;
                    node.dataset.fsfOriginalColor = node.style.color; 
                    
                    node.style.backgroundColor = color;
                }
            }
        }
    }
})();
