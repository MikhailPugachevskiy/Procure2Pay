// Launchpad: live search, hide/show tiles (saved in the browser).
(function () {
    const STORAGE_KEY = 'p2p.hiddenTiles';
    const main = document.querySelector('main');
    const sections = [...main.querySelectorAll('section')];
    const items = [...main.querySelectorAll('section li')];
    const input = document.getElementById('search');
    const form = document.querySelector('header form[role="search"]');

    let editing = false;
    let hiddenTiles = loadHidden();

    function loadHidden() {
        try {
            return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
        } catch (error) {
            return new Set();
        }
    }

    function saveHidden() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...hiddenTiles]));
        } catch (error) {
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
    main.querySelector('p').after(tools);
    const customizeButton = tools.querySelector('#customize');
    const resetButton = tools.querySelector('#reset');
    const status = tools.querySelector('#status');

    // One toggle button per tile; the link target identifies the tile
    items.forEach((li) => {
        li.dataset.key = li.querySelector('a').getAttribute('href');
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'tile-toggle';
        toggle.addEventListener('click', () => {
            const key = li.dataset.key;
            if (hiddenTiles.has(key)) hiddenTiles.delete(key);
            else hiddenTiles.add(key);
            saveHidden();
            render();
        });
        li.append(toggle);
    });

    function render() {
        const term = input.value.trim().toLowerCase();
        let shown = 0;

        items.forEach((li) => {
            const off = hiddenTiles.has(li.dataset.key);
            const matches = !term || li.querySelector('article').textContent.toLowerCase().includes(term);
            const toggle = li.querySelector('.tile-toggle');

            li.classList.toggle('is-off', off);
            li.hidden = !matches || (off && !editing);
            toggle.hidden = !editing;
            toggle.textContent = off ? 'Show tile' : 'Hide tile';
            if (!li.hidden) shown++;
        });

        // A group without visible tiles disappears completely
        sections.forEach((section) => {
            section.hidden = [...section.querySelectorAll('li')].every((li) => li.hidden);
        });

        resetButton.hidden = !editing;
        customizeButton.textContent = editing ? 'Done' : 'Customize';
        if (shown === 0) status.textContent = 'No apps found.';
        else status.textContent = term ? shown + ' app(s) found.' : '';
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
    input.value = new URLSearchParams(location.search).get('q') || '';
    render();
})();
