// 章節清單：導覽、上下章、搜尋都從這裡產生。status:'todo' 表示尚未完成。
(function (w) {
  w.SDK_CHAPTERS = [
    { n: 0, slug: 'home', title: '首頁與學習路線', en: 'Roadmap', file: 'index.html', keywords: ['路線圖', 'roadmap'] },
    { n: 1, slug: 'overview', title: '轉向系統總覽與 FS Rules', en: 'Steering System Overview', file: 'chapters/01-overview.html', keywords: ['Ackermann', '轉向比', '自由間隙', 'free play', 'T 2.8', '快拆', 'quick release', '萬向節'], status: 'todo' },
    { n: 2, slug: 'gear-basics', title: '齒輪基礎與名詞', en: 'Gear Fundamentals', file: 'chapters/02-gear-basics.html', keywords: ['節圓', 'pitch circle', '模數', 'module', '壓力角', 'pressure angle', '漸開線', 'involute', '基圓', '接觸比', '背隙', 'backlash'], status: 'todo' },
    { n: 3, slug: 'gear-types', title: '齒輪種類與嚙合', en: 'Gear Types & Meshing', file: 'chapters/03-gear-types.html', keywords: ['正齒輪', 'spur', '螺旋齒輪', 'helical', '傘齒輪', 'bevel', '蝸桿', 'worm', '齒條', 'rack', '小齒輪', 'pinion'], status: 'todo' },
    { n: 4, slug: 'gear-design', title: '齒輪設計與強度', en: 'Gear Design & Strength', file: 'chapters/04-gear-design.html', keywords: ['Lewis', 'AGMA', 'ISO 6336', '根切', 'undercut', '變位', 'profile shift', '齒寬', '接觸應力', 'Hertz'], status: 'todo' },
    { n: 5, slug: 'shaft', title: '軸設計', en: 'Shaft Design', file: 'chapters/05-shaft.html', keywords: ['扭轉', 'torsion', '彎矩', 'von Mises', '應力集中', 'Kt', '疲勞', 'fatigue', '栓槽', 'spline', '鍵', 'key'], status: 'todo' },
    { n: 6, slug: 'bearings', title: '軸承', en: 'Bearings', file: 'chapters/06-bearings.html', keywords: ['深溝滾珠', '斜角滾珠', 'angular contact', '滾針', 'needle', '推力', 'thrust', 'L10', '預壓', 'preload', 'DB', 'DF', '桿端', 'rod end'], status: 'todo' },
    { n: 7, slug: 'fits', title: '公差與配合', en: 'Limits & Fits', file: 'chapters/07-fits.html', keywords: ['H7', 'g6', 'h6', 'k6', 'p6', 'IT', 'ISO 286', '孔基制', '間隙配合', '干涉配合', '過渡配合'], status: 'todo' },
    { n: 8, slug: 'gdt', title: '幾何公差與表面粗糙度', en: 'GD&T & Surface Finish', file: 'chapters/08-gdt.html', keywords: ['真圓度', 'roundness', '圓柱度', '垂直度', 'perpendicularity', '平行度', '位置度', 'position', '同軸度', '跳動', 'runout', '基準', 'datum', 'Ra'], status: 'todo' },
    { n: 9, slug: 'fasteners', title: '鎖固與螺紋', en: 'Fasteners & Threads', file: 'chapters/09-fasteners.html', keywords: ['螺栓', 'bolt', '預緊力', 'preload', '扭矩', 'torque', '10.9', '12.9', '防鬆', '尼龍螺帽', 'safety wire', '螺紋'], status: 'todo' },
    { n: 10, slug: 'washers-bushings', title: '墊片、Bushing 與定位件', en: 'Washers, Bushings & Locators', file: 'chapters/10-washers-bushings.html', keywords: ['墊片', 'washer', 'bushing', '軸套', '定位銷', 'dowel', '扣環', 'circlip', '彈簧墊'], status: 'todo' },
    { n: 11, slug: 'dfm', title: '可加工性設計 DFM', en: 'Design for Manufacturing', file: 'chapters/11-dfm.html', keywords: ['圓角', 'fillet', '導角', 'chamfer', '刀具半徑', '薄壁', '深孔', '裝夾', '成本'], status: 'todo' },
    { n: 12, slug: 'machining', title: '加工流程與機具', en: 'Machining Processes & Tools', file: 'chapters/12-machining.html', keywords: ['車床', 'lathe', '銑床', 'milling', 'CNC', '線切割', 'EDM', '滾齒', 'hobbing', '熱處理', '陽極', '量具'], status: 'todo' },
    { n: 13, slug: 'materials', title: '材料與減重', en: 'Materials & Lightweighting', file: 'chapters/13-materials.html', keywords: ['7075', '6061', '4130', 'SCM440', 'S45C', '鈦', 'POM', '比強度', '積層製造', 'T 3.4.4'], status: 'todo' },
    { n: 14, slug: 'inspection', title: '量測、檢驗與驗證', en: 'Inspection & Validation', file: 'chapters/14-inspection.html', keywords: ['自由間隙量測', '剛性測試', '技術檢查', 'technical inspection', '組裝順序'], status: 'todo' },
    { n: 15, slug: 'glossary', title: '名詞索引與速查表', en: 'Glossary & Cheat Sheets', file: 'chapters/15-glossary.html', keywords: ['名詞', 'glossary', '公式總表', '速查'], status: 'todo' },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
