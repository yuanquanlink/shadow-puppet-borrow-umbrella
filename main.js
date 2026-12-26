document.querySelector('#offer').addEventListener('click', () => window.handleAction({ type: 'OFFER', at: performance.now(), source: '模拟按钮' }));
document.querySelector('#guide')?.addEventListener('click', () => window.handleAction({ type: 'GUIDE', at: performance.now(), source: '模拟按钮' }));
document.querySelector('#withdraw').addEventListener('click', () => window.handleAction({ type: 'WITHDRAW', at: performance.now(), source: '模拟按钮' }));
document.querySelector('#reset').addEventListener('click', window.resetScene);
if (new URLSearchParams(location.search).get('debug') === '1') document.querySelector('#debug').hidden = false;
