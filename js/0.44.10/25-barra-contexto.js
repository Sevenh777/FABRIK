
/* UI bridge – mantém a barra de contexto sincronizada sem tocar na simulação */
(function () {
  const contextBar = document.getElementById('contextBar');
  const rot = document.getElementById('rot');
  const flipBtn = document.getElementById('flip');
  const groupdelete = document.getElementById('groupdelete');
  const cancel = document.getElementById('cancel');
  // Re-bind the original handlers that were on #context buttons
  // The original script already assigned onclick to the IDs that still exist in DOM
  // (rot, flip, groupdelete, cancel are present both in old hidden and new visible places?
  //  We only have one set of IDs now – the visible ones.)
  function syncContextBar() {
    if (!contextBar) return;
    const showRot = (typeof C !== 'undefined' && C[tool]) || tool === 'move';
    const showFlip = tool === 'split';
    const showGroup = typeof group !== 'undefined' && group.length > 0;
    const showCancel =
      showRot || ['move', 'area', 'groupmove', 'groupcopy'].includes(tool) || moving >= 0 || pending >= 0;
    rot.hidden = !showRot;
    rot.disabled = tool === 'move' && moving < 0;
    flipBtn.hidden = !showFlip;

    document.getElementById('groupCopyAction').hidden = !showGroup;
    document.getElementById('groupRotateAction').hidden = !showGroup;
    cancel.hidden = !showCancel;
    contextBar.hidden = !(showRot || showFlip || showGroup || showCancel);
    if (showRot) rot.textContent = (tool === 'move' ? 'Girar ' : 'Saída ') + (typeof A !== 'undefined' ? A[dir] : '→');
    flipBtn.classList.toggle('active', flip === true);
  }
  // Hook into existing refresh if possible
  const origRefresh = typeof refresh === 'function' ? refresh : null;
  if (origRefresh) {
    window.refresh = function () {
      origRefresh.apply(this, arguments);
      try {
        syncContextBar();
      } catch (e) {}
    };
  }
  // Also sync after dock actions
  ['dockBuild', 'dockInspect', 'dockMove', 'dockRemove'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => setTimeout(syncContextBar, 30));
  });
  // Initial
  setTimeout(syncContextBar, 100);
})();
