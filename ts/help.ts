// Help dialog (all pages): opens with the "?" button or the F1 key.
// The "/" key jumps to the search field.
(function (): void {
    const helpButton = document.querySelector<HTMLButtonElement>('header button[aria-label="Help"]');
    const search = document.querySelector<HTMLInputElement>('#search');
    if (!helpButton) return;

    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'help-title');
    dialog.innerHTML = `
        <h2 id="help-title">Help</h2>
        <p>Procure2Pay is a learning project about procurement in SAP S/4HANA. All data is sample data.</p>
        <ul>
            <li><kbd>/</kbd> jumps to the search field.</li>
            <li><kbd>F1</kbd> opens this help.</li>
            <li>On the Launchpad, "Customize" lets you hide tiles you do not need.</li>
        </ul>
        <form method="dialog"><button class="dialog-close">Close</button></form>`;
    document.body.append(dialog);

    const openHelp = (): void => {
        if (!dialog.open) dialog.showModal();
    };
    helpButton.addEventListener('click', openHelp);

    document.addEventListener('keydown', (event: KeyboardEvent): void => {
        if (event.key === 'F1') {
            event.preventDefault();
            openHelp();
            return;
        }
        const active = document.activeElement;
        const typing = active !== null && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName);
        if (event.key === '/' && !typing && search) {
            event.preventDefault();
            search.focus();
        }
    });
})();
