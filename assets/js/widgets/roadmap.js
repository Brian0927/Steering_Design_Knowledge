// 首頁學習路線圖：節點=章節，箭頭=建議先修。點節點看說明與連結。
(function () {
  const { ui } = SDK;
  const POS = { 1: [80, 210], 2: [230, 90], 3: [380, 50], 4: [530, 90], 5: [230, 330], 6: [380, 330], 7: [530, 250], 8: [680, 250], 9: [380, 410], 10: [530, 410], 11: [680, 130], 12: [830, 130], 13: [830, 250], 14: [830, 370], 15: [680, 410] };
  const EDGES = [[1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [7, 10], [8, 11], [4, 11], [11, 12], [12, 13], [13, 14], [6, 14], [10, 15]];
  const DESC = {
    1: '整條轉向鏈怎麼動、規則限制在哪裡。先建立全貌。', 2: '節圓、模數、壓力角、漸開線：看懂任何齒輪型錄的基本功。',
    3: '各種齒輪長什麼樣、適合放在轉向柱或齒條的哪裡。', 4: '算出齒輪會不會斷、會不會磨損，決定模數與齒寬。',
    5: '扭矩怎麼在軸裡流動、哪裡最容易裂。', 6: '軸承種類、受力方向、怎麼排列、能用多久。',
    7: 'H7/g6 這些代號的意思，軸承與孔軸該怎麼配。', 8: '真圓度、垂直度、跳動：圖面上的框框在管什麼。',
    9: '螺栓等級、預緊力、扭矩與防鬆。', 10: '墊片、軸套、定位銷與扣環的用途與選法。',
    11: '哪些特徵很貴、圓角導角該多大。', 12: '車、銑、鑽、線切割、滾齒，以及量具。',
    13: '鋁、鋼、鈦、塑膠怎麼選，減重的代價。', 14: '組裝、量間隙、測剛性、準備技術檢查。', 15: '名詞與公式速查。',
  };
  SDK.registerWidget('roadmap', function (el) {
    ui.header(el, '學習路線圖', '箭頭表示建議先讀。點任一節點看這章在講什麼。');
    const svg = ui.svg(el, 920, 460);
    const CH = window.SDK_CHAPTERS;
    const root = document.body.dataset.root || './';
    const gE = ui.s('g', {}, svg), gN = ui.s('g', {}, svg);
    const info = ui.el('div', { class: 'w-read', style: 'margin-top:.6rem;font-size:.92rem' }, el, '點選節點…');
    EDGES.forEach(([a, b]) => {
      const [x1, y1] = POS[a], [x2, y2] = POS[b];
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), r = 34;
      ui.arrow(gE, x1 + dx / L * r, y1 + dy / L * r, x2 - dx / L * (r + 4), y2 - dy / L * (r + 4), ui.c('metal'), 1.6);
    });
    let sel;
    CH.filter(c => c.n > 0).forEach(c => {
      const [x, y] = POS[c.n];
      const g = ui.s('g', { style: 'cursor:pointer', tabindex: 0 }, gN);
      const circ = ui.s('circle', { cx: x, cy: y, r: 30, fill: ui.c('panel'), stroke: c.status === 'todo' ? ui.c('metal') : ui.c('accent'), 'stroke-width': 2.5 }, g);
      ui.s('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700 }, g, String(c.n).padStart(2, '0'));
      const label = c.title.length > 9 ? c.title.slice(0, 9) + '…' : c.title;
      ui.s('text', { x, y: y + 48, 'text-anchor': 'middle', 'font-size': 13 }, g, label);
      const pick = () => {
        if (sel) sel.setAttribute('fill', ui.c('panel'));
        sel = circ; circ.setAttribute('fill', ui.c('infobg'));
        info.innerHTML = `<b>${c.n}. ${c.title}</b> <small style="color:var(--muted)">${c.en}</small><br>${DESC[c.n]}<br>` +
          (c.status === 'todo' ? '<small>（撰寫中）</small>' : `<a href="${root + c.file}">前往這一章 →</a>`);
      };
      g.addEventListener('click', pick);
      g.addEventListener('keydown', e => { if (e.key === 'Enter') pick(); });
    });
  });
})();
