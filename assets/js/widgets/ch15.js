// 第 15 章：名詞搜尋
(function () {
  const ui = SDK.ui;
  // [中文, 英文, 章, 一句話說明]
  const T = [
    ['模數', 'module (m)', 2, '節圓直徑 / 齒數，決定齒的大小；d = m·z'],
    ['節圓', 'pitch circle', 2, '兩齒輪純滾動接觸的假想圓'],
    ['基圓', 'base circle', 2, '漸開線展開的起點圓，db = d·cos α'],
    ['壓力角', 'pressure angle (α)', 2, '作用線與節圓切線的夾角，標準 20°'],
    ['漸開線', 'involute', 2, '繩子從基圓展開時端點的軌跡，齒形標準曲線'],
    ['作用線', 'line of action', 2, '兩齒輪接觸點移動的直線，與兩基圓相切'],
    ['接觸比', 'contact ratio (εα)', 2, '同時嚙合的平均齒對數，應 ≥ 1.2'],
    ['背隙', 'backlash', 2, '齒輪嚙合時的齒間間隙，造成方向盤自由間隙'],
    ['齒冠高', 'addendum (ha)', 2, '節圓到齒頂的高度，標準 1.0 m'],
    ['齒根高', 'dedendum (hf)', 2, '節圓到齒根的深度，標準 1.25 m'],
    ['根切', 'undercut', 2, '齒數太少時刀具切掉齒根，z < 17（α=20°）會發生'],
    ['轉位', 'profile shift (x)', 2, '刀具相對節圓偏移 x·m，用來避免根切或調中心距'],
    ['中心距', 'center distance (a)', 2, '兩齒輪軸心距離，標準 a = m(z1+z2)/2'],
    ['正齒輪', 'spur gear', 3, '齒平行於軸線的齒輪'],
    ['螺旋齒輪', 'helical gear', 3, '齒與軸線成螺旋角，較安靜但有軸向力'],
    ['傘齒輪', 'bevel gear', 3, '兩軸相交時使用的錐形齒輪'],
    ['齒條', 'rack', 3, '節圓半徑無限大的齒輪，把旋轉變直線運動'],
    ['齒條壓塊', 'rack yoke / support yoke', 3, '用彈簧或墊片把齒條壓向小齒輪以消除背隙'],
    ['萬向接頭', 'universal joint (U-joint)', 3, '傳遞有夾角的兩軸扭矩，單個會有速度波動'],
    ['路易士公式', 'Lewis equation', 4, '把輪齒當懸臂樑估算齒根彎曲應力'],
    ['赫茲接觸應力', 'Hertz contact stress', 4, '兩曲面接觸處的最大壓應力，決定齒面點蝕'],
    ['齒寬', 'face width (b)', 4, '齒輪軸向寬度，常取 8–12 m'],
    ['應力集中係數', 'stress concentration factor (Kt)', 5, '截面突變處最大應力與名義應力的比值'],
    ['von Mises 應力', 'von Mises stress', 5, '把多軸應力合成一個等效應力與降伏強度比較'],
    ['扭轉角', 'angle of twist', 5, 'θ = TL/(GJ)，影響轉向剛性'],
    ['深溝滾珠軸承', 'deep groove ball bearing', 6, '最通用的軸承，可承受徑向與部分軸向負載'],
    ['角接觸軸承', 'angular contact bearing', 6, '可承受較大軸向負載，需成對使用'],
    ['背對背／面對面', 'DB / DF arrangement', 6, '角接觸軸承成對排列方式，DB 抗傾覆力矩較好'],
    ['基本額定壽命', 'basic rating life (L10)', 6, '90% 軸承可達到的轉數，L10 = (C/P)^p'],
    ['動額定負載', 'dynamic load rating (C)', 6, '使 L10 = 10⁶ 轉的負載'],
    ['預壓', 'preload (bearing)', 6, '消除軸承內部游隙以提高剛性'],
    ['公差', 'tolerance', 7, '允許的尺寸變化量 = 上偏差 − 下偏差'],
    ['基本偏差', 'fundamental deviation', 7, '公差帶離零線最近的偏差，用字母表示'],
    ['公差等級', 'IT grade', 7, 'IT01–IT18，數字越小公差越小'],
    ['間隙配合', 'clearance fit', 7, '孔永遠比軸大，例 H7/g6'],
    ['過渡配合', 'transition fit', 7, '可能有間隙也可能干涉，例 H7/k6'],
    ['干涉配合', 'interference fit', 7, '軸永遠比孔大，例 H7/p6'],
    ['基孔制', 'hole-basis system', 7, '孔固定為 H，改變軸的公差來得到不同配合'],
    ['幾何公差', 'GD&T', 8, '管形狀、方向、位置、跳動的公差語言（ISO 1101）'],
    ['基準', 'datum', 8, '量測與定位的參考面或軸線'],
    ['真圓度', 'roundness / circularity', 8, '單一截面落在兩同心圓之間'],
    ['圓柱度', 'cylindricity', 8, '整段表面落在兩同軸圓柱之間'],
    ['垂直度', 'perpendicularity', 8, '相對基準 90° 的方向公差'],
    ['同軸度', 'coaxiality', 8, '軸線落在以基準軸線為中心的圓柱內'],
    ['跳動', 'runout', 8, '繞基準旋轉一圈量表的最大讀數差'],
    ['表面粗糙度', 'surface roughness (Ra, Rz)', 8, '微觀刀痕起伏；Ra 為平均、Rz 為峰谷'],
    ['預緊力', 'preload (bolt)', 9, '鎖緊後螺栓的拉力，即夾緊力'],
    ['扭矩係數', 'nut factor (K)', 9, 'T = K F d，乾燥鋼約 0.2'],
    ['保證負荷', 'proof load', 9, '螺栓不產生永久變形的最大負荷'],
    ['強度等級', 'property class (8.8, 10.9)', 9, '8.8：抗拉 800 MPa、降伏 640 MPa'],
    ['正鎖緊', 'positive locking', 9, 'FS 認可的機械式防鬆：保險絲、開口銷、自鎖螺帽等'],
    ['背帽', 'jam nut', 9, '鎖在主螺帽或拉桿上防鬆的薄螺帽'],
    ['球頭', 'rod end / spherical bearing', 9, '可擺動的連桿端點，FS 要求雙剪或大墊圈'],
    ['墊圈', 'washer', 10, '分散螺栓頭壓力、保護表面'],
    ['調整墊片', 'shim', 10, '調整軸向位置、預壓或背隙'],
    ['襯套', 'bushing / plain bearing', 10, '滑動軸承，適合低速擺動'],
    ['定位銷', 'dowel pin', 10, '精確定位兩零件，公差 m6'],
    ['扣環', 'retaining ring / circlip', 10, '軸向擋住零件，FS 只允許不受力位置'],
    ['可加工性設計', 'DFM', 11, '設計時就考慮加工方法與成本'],
    ['內角半徑', 'internal corner radius', 11, '銑刀留下的內角，R ≥ 口袋深度/3'],
    ['讓切槽', 'undercut / relief groove (DIN 509)', 11, '軸肩根部的退刀槽，讓軸承貼平'],
    ['長徑比', 'L/D ratio', 11, '刀具伸出長度與直徑比，> 4 成本上升'],
    ['切削速度', 'cutting speed (Vc)', 12, 'Vc = π D n / 1000 [m/min]'],
    ['滾齒', 'hobbing', 12, '用滾刀以展成法加工齒輪'],
    ['線切割', 'wire EDM', 12, '用放電切割導電材料，可切硬化件'],
    ['調質', 'quench & temper (QT)', 12, '淬火加回火，提升鋼的強度與韌性'],
    ['陽極處理', 'anodizing', 12, '鋁表面氧化層，耐蝕耐磨，會增厚尺寸'],
    ['比強度', 'specific strength', 13, '強度 / 密度'],
    ['材料指標', 'material index', 13, 'Ashby 方法，依負載型式比較材料輕量化潛力'],
    ['拓樸最佳化', 'topology optimization', 13, '依負載自動找出材料該保留的位置'],
    ['電位腐蝕', 'galvanic corrosion', 13, '不同金屬接觸在電解質中造成的腐蝕'],
    ['自由間隙', 'free play', 14, '方向盤可轉動而車輪不動的角度，FS ≤ 7°'],
    ['通止規', 'go/no-go gauge', 14, '快速判定孔或軸是否在公差內'],
    ['三次元量床', 'CMM', 14, '量測位置度、同軸度等複雜幾何'],
    ['技術檢查', 'technical inspection / scrutineering', 14, '比賽前檢查車輛是否符合規則'],
    ['Ackermann 幾何', 'Ackermann steering geometry', 1, '轉彎時內輪轉角大於外輪，使各輪繞同一中心'],
    ['轉向比', 'steering ratio', 1, '方向盤轉角與車輪轉角的比值'],
    ['快拆', 'quick disconnect / quick release', 1, '方向盤快速拆裝機構，FS T 2.8.5 必要'],
  ];
  SDK.registerWidget('glossarySearch', function (el) {
    ui.header(el, '名詞搜尋', '輸入中文、英文或關鍵字（例：背隙、H7、bearing）。點章節編號跳到該章。');
    const box = ui.el('div', { class: 'w-controls' }, el);
    const inp = ui.el('input', { type: 'search', placeholder: '搜尋名詞…', 'aria-label': '搜尋名詞', style: 'width:100%;padding:.5rem;font-size:1rem' }, box);
    const count = ui.el('p', { class: 'small' }, el);
    const tbl = ui.el('table', {}, el);
    const root = document.body.dataset.root || '../';
    const file = n => (window.SDK_CHAPTERS || []).find(c => c.n === n);
    function render() {
      const q = inp.value.trim().toLowerCase();
      const rows = T.filter(r => !q || r.join(' ').toLowerCase().includes(q)).sort((a, b) => a[2] - b[2]);
      count.textContent = '共 ' + rows.length + ' / ' + T.length + ' 筆';
      tbl.innerHTML = '<tr><th>中文</th><th>英文</th><th>章</th><th>說明</th></tr>' + rows.map(r => {
        const ch = file(r[2]);
        const link = ch ? '<a href="' + root + ch.file + '">' + r[2] + '</a>' : r[2];
        return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td>' + link + '</td><td>' + r[3] + '</td></tr>';
      }).join('');
    }
    inp.addEventListener('input', render);
    render();
  });
})();
