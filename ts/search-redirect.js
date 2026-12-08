"use strict";
// Search on all pages except the Launchpad: send the term to the Launchpad.
(function () {
    const form = document.querySelector('header form[role="search"]');
    const input = document.querySelector('#search');
    if (!form || !input)
        return;
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const term = input.value.trim();
        location.href = 'launchpad.html' + (term ? '?q=' + encodeURIComponent(term) : '');
    });
})();
