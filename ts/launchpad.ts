// Launchpad: live search, hide/show tiles (saved in the browser).
(function (): void {
    const STORAGE_KEY = 'p2p.hiddenTiles';

    // Finds an element or stops with a clear message
    function need<T extends Element>(root: ParentNode, selector: string): T {
        const element = root.querySelector<T>(selector);
        if (!element) throw new Error('Missing element: ' + selector);
        return element;
    }

    const main = need<HTMLElement>(document, 'main');
    const input = need<HTMLInputElement>(document, '#search');
    const form = need<HTMLFormElement>(document, 'header form[role="search"]');
    const sections = Array.from(main.querySelectorAll<HTMLElement>('section'));
    const items = Array.from(main.querySelectorAll<HTMLLIElement>('section li'));

    let editing = false;
    const hiddenTiles: Set<string> = loadHidden();

    function loadHidden(): Set<string> {
        try {
            const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
            const keys = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
            return new Set(keys);
        } catch {
            return new Set();
        }
    }

    function saveHidden(): void {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(hiddenTiles)));
        } catch {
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
    need<HTMLParagraphElement>(main, 'p').after(tools);
    const customizeButton = need<HTMLButtonElement>(tools, '#customize');
    const resetButton = need<HTMLButtonElement>(tools, '#reset');
    const status = need<HTMLSpanElement>(tools, '#status');

    // One toggle button per tile; the link target identifies the tile
    items.forEach((li: HTMLLIElement): void => {
        li.dataset.key = need<HTMLAnchorElement>(li, 'a').getAttribute('href') ?? '';
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'tile-toggle';
        toggle.addEventListener('click', (): void => {
            const key = li.dataset.key ?? '';
            if (hiddenTiles.has(key)) hiddenTiles.delete(key);
            else hiddenTiles.add(key);
            saveHidden();
            render();
        });
        li.append(toggle);
    });

    function render(): void {
        const term = input.value.trim().toLowerCase();
        let shown = 0;

        items.forEach((li: HTMLLIElement): void => {
            const off = hiddenTiles.has(li.dataset.key ?? '');
            const text = need<HTMLElement>(li, 'article').textContent ?? '';
            const matches = term === '' || text.toLowerCase().includes(term);
            const toggle = need<HTMLButtonElement>(li, '.tile-toggle');

            li.classList.toggle('is-off', off);
            li.hidden = !matches || (off && !editing);
            toggle.hidden = !editing;
            toggle.textContent = off ? 'Show tile' : 'Hide tile';
            if (!li.hidden) shown++;
        });

        // A group without visible tiles disappears completely
        sections.forEach((section: HTMLElement): void => {
            const tiles = Array.from(section.querySelectorAll<HTMLLIElement>('li'));
            section.hidden = tiles.every((li) => li.hidden);
        });

        resetButton.hidden = !editing;
        customizeButton.textContent = editing ? 'Done' : 'Customize';
        if (shown === 0) status.textContent = 'No apps found.';
        else status.textContent = term ? shown + ' app(s) found.' : '';
    }

    customizeButton.addEventListener('click', (): void => {
        editing = !editing;
        render();
    });
    resetButton.addEventListener('click', (): void => {
        hiddenTiles.clear();
        saveHidden();
        render();
    });
    input.addEventListener('input', render);
    form.addEventListener('submit', (event: SubmitEvent): void => event.preventDefault());

    // Coming from another page: /launchpad.html?q=term
    input.value = new URLSearchParams(location.search).get('q') ?? '';
    render();
})();
