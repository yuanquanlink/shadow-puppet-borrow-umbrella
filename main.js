document.querySelector('#offer').addEventListener('click', () => window.handleAction({ type: 'OFFER', at: performance.now() }));
document.querySelector('#withdraw').addEventListener('click', () => window.handleAction({ type: 'WITHDRAW', at: performance.now() }));
document.querySelector('#reset').addEventListener('click', window.resetScene);
if (new URLSearchParams(location.search).get('debug') === '1') document.querySelector('#debug').hidden = false;
