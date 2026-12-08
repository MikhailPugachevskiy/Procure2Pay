// Search on all pages except the Launchpad: send the term to the Launchpad.
(function (): void {
    const form = document.querySelector<HTMLFormElement>('header form[role="search"]');
    const input = document.querySelector<HTMLInputElement>('#search');
    if (!form || !input) return;

    form.addEventListener('submit', (event: SubmitEvent): void => {
        event.preventDefault();
        const term = input.value.trim();
        location.href = 'launchpad.html' + (term ? '?q=' + encodeURIComponent(term) : '');
    });
})();
