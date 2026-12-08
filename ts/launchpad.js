"use strict";
// Launchpad: live search, hide/show tiles (saved in the browser).
(function () {
    const STORAGE_KEY = 'p2p.hiddenTiles';
    // Finds an element or stops with a clear message
    function need(root, selector) {
        const element = root.querySelector(selector);
        if (!element)
            throw new Error('Missing element: ' + selector);
        return element;
    }
    const main = need(document, 'main');
    const input = need(document, '#search');
    const form = need(document, 'header form[role="search"]');
    const sections = Array.from(main.querySelectorAll('section'));
    const items = Array.from(main.querySelectorAll('section li'));
    let editing = false;
    const hiddenTiles = loadHidden();
    function loadHidden() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
            const keys = Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [];
            return new Set(keys);
        }
        catch {
            return new Set();
        }
    }
    function saveHidden() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(hiddenTiles)));
        }
        catch {
            // Storage not available: the choice only lasts until the page is closed.
        }
    }
    // Tools row under the introduction text
    const tools = document.createElement('p');
    tools.className = 'launchpad-tools';
    tools.innerHTML = `
        <button type="button" id="customize">Customize</button>
        <button type="button" id="reset" hidden>Show all tiles</button>
        <span id="status" role="status"></span>`;
    need(main, 'p').after(tools);
    const customizeButton = need(tools, '#customize');
    const resetButton = need(tools, '#reset');
    const status = need(tools, '#status');
    // One toggle button per tile; the link target identifies the tile
    items.forEach((li) => {
        li.dataset.key = need(li, 'a').getAttribute('href') ?? '';
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'tile-toggle';
        toggle.addEventListener('click', () => {
            const key = li.dataset.key ?? '';
            if (hiddenTiles.has(key))
                hiddenTiles.delete(key);
            else
                hiddenTiles.add(key);
            saveHidden();
            render();
        });
        li.append(toggle);
    });
    function render() {
        const term = input.value.trim().toLowerCase();
        let shown = 0;
        items.forEach((li) => {
            const off = hiddenTiles.has(li.dataset.key ?? '');
            const text = need(li, 'article').textContent ?? '';
            const matches = term === '' || text.toLowerCase().includes(term);
            const toggle = need(li, '.tile-toggle');
            li.classList.toggle('is-off', off);
            li.hidden = !matches || (off && !editing);
            toggle.hidden = !editing;
            toggle.textContent = off ? 'Show tile' : 'Hide tile';
            if (!li.hidden)
                shown++;
        });
        // A group without visible tiles disappears completely
        sections.forEach((section) => {
            const tiles = Array.from(section.querySelectorAll('li'));
            section.hidden = tiles.every((li) => li.hidden);
        });
        resetButton.hidden = !editing;
        customizeButton.textContent = editing ? 'Done' : 'Customize';
        if (shown === 0)
            status.textContent = 'No apps found.';
        else
            status.textContent = term ? shown + ' app(s) found.' : '';
    }
    customizeButton.addEventListener('click', () => {
        editing = !editing;
        render();
    });
    resetButton.addEventListener('click', () => {
        hiddenTiles.clear();
        saveHidden();
        render();
    });
    input.addEventListener('input', render);
    form.addEventListener('submit', (event) => event.preventDefault());
    // Coming from another page: /launchpad.html?q=term
    input.value = new URLSearchParams(location.search).get('q') ?? '';
    render();
})();
