import { handleAction, resetScene } from './stage.mjs';
document.querySelector('#offer').addEventListener('click', () => handleAction({ type: 'OFFER', at: performance.now() }));
document.querySelector('#withdraw').addEventListener('click', () => handleAction({ type: 'WITHDRAW', at: performance.now() }));
document.querySelector('#reset').addEventListener('click', resetScene);
if (new URLSearchParams(location.search).get('debug') === '1') document.querySelector('#debug').hidden = false;
