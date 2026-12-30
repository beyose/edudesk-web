/* ============================================================================
   EduDesk · 知识库（独立页面）· 高考常考元素价类二维图数据
   ----------------------------------------------------------------------------
   对外接口：window.KB_VALENCE（纯数据对象，不执行任何逻辑）
   数据依据：《无机化学方程式汇总（答案）》（2027 届高三化学一轮复习资料）
             用户提供 PDF：E:\Downloads\【答案】无机化学方程式汇总.pdf
   元素顺序：钠、镁、铝、铁、铜、氯、碳、硅、硫、氮（对应 PDF 01–09 及补充）
   字段契约：
     id / name / desc / source
     elements[]：
       id, z（原子序数）, symbol, name, tagline, valText, intro, tips[], related?
       rows[]（纵轴，自上而下：高价位 → 低价位）
       cats[]（横轴，自左向右：单质 / 氢化物 / 氧化物 / 酸 / 碱 / 盐）
       points[]：
         id（全局唯一，元素前缀 + 序号）, cat（∈ cats）, val（∈ rows）,
         formula（Unicode 上下标）, name, note（颜色、状态、用途、现象等）
       links[]：
         from, to（points 中的 id）, cond（反应条件 / 试剂）,
         eq（化学方程式或离子方程式）, note?（补充现象或并列反应）
   约定：
     · 方程式统一“反应物 =条件= 生成物”，条件写在等号之间；
       可逆反应用 ⇌；条件简写沿用页面现有数据（Δ / 点燃 / 高温 / 催化剂 等）。
     · 化学式使用 Unicode 下标、上标与气/沉淀符号；NaAlO₂ 与 Na[Al(OH)₄] 两套写法并存，
       右栏详情保留备注说明。
     · 同一元素内同一对 from→to 只保留一条 link（多个并列试剂写进 cond / note）。
     · 数据修改只改本文件；页面渲染代码不内嵌任何化学数值或方程式。
   ========================================================================== */
window.KB_VALENCE = {
  id: 'valence',
  name: '价类二维图',
  desc: '高考常考元素 · 价态—物质类别二维转化图',
  source: '《无机化学方程式汇总（答案）》（2027 届高三一轮复习资料）',
  elements: [
    /* ============================== 01 钠 Na ============================== */
    {
      id: 'na', z: 11, symbol: 'Na', name: '钠',
      tagline: '活泼碱金属 · 0 / +1 价',
      valText: '0、+1',
      intro: '钠是活泼的碱金属，化合物中只显 +1 价；高考的核心是 Na、Na₂O、Na₂O₂、NaOH、Na₂CO₃、NaHCO₃ 之间的转化，尤其是 Na₂O₂ 与 H₂O、CO₂ 的反应以及碳酸盐—碳酸氢盐的相互转化。',
      tips: [
        'Na 与 O₂ 常温生成 Na₂O，加热生成 Na₂O₂；Na₂O₂ 中阴、阳离子个数比为 1∶2。',
        'Na₂O₂ 与 H₂O、CO₂ 反应时，Na₂O₂ 既是氧化剂又是还原剂；每生成 1 mol O₂ 转移 2 mol 电子。',
        'Na₂CO₃ 与 NaHCO₃ 相互转化：CO₂ + H₂O 使 Na₂CO₃ 转化为 NaHCO₃，NaHCO₃ 受热分解回到 Na₂CO₃。',
        '侯氏制碱法：NaCl + NH₃ + CO₂ + H₂O = NaHCO₃↓ + NH₄Cl；NaHCO₃ 受热分解制纯碱。'
      ],
      related: 'g0201',
      rows: ['+1', '0'],
      cats: ['单质', '氧化物', '碱', '盐'],
      points: [
        { id: 'na_na', cat: '单质', val: '0', formula: 'Na', name: '钠', note: '银白色金属，质软；保存在煤油或石蜡油中；与水、乙醇均能反应。' },
        { id: 'na_na2o', cat: '氧化物', val: '+1', formula: 'Na₂O', name: '氧化钠', note: '白色固体，碱性氧化物；与水反应生成 NaOH。' },
        { id: 'na_na2o2', cat: '氧化物', val: '+1', formula: 'Na₂O₂', name: '过氧化钠', note: '淡黄色固体，不是碱性氧化物；与 H₂O、CO₂ 反应均放出 O₂。' },
        { id: 'na_naoh', cat: '碱', val: '+1', formula: 'NaOH', name: '氢氧化钠', note: '白色固体，易潮解；俗称烧碱、火碱、苛性钠。' },
        { id: 'na_na2co3', cat: '盐', val: '+1', formula: 'Na₂CO₃', name: '碳酸钠', note: '白色粉末，俗称纯碱、苏打；热稳定性强于 NaHCO₃。' },
        { id: 'na_nahco3', cat: '盐', val: '+1', formula: 'NaHCO₃', name: '碳酸氢钠', note: '白色细小晶体，俗称小苏打；受热易分解，可用于治疗胃酸过多。' },
        { id: 'na_nacl', cat: '盐', val: '+1', formula: 'NaCl', name: '氯化钠', note: '食盐的主要成分；电解熔融 NaCl 可制金属钠和 Cl₂。' },
        { id: 'na_naclo', cat: '盐', val: '+1', formula: 'NaClO', name: '次氯酸钠', note: '84 消毒液的有效成分；与酸混合会产生 Cl₂。' }
      ],
      links: [
        { from: 'na_na', to: 'na_na2o', cond: 'O₂，常温', eq: '4Na + O₂ = 2Na₂O' },
        { from: 'na_na', to: 'na_na2o2', cond: 'O₂，Δ', eq: '2Na + O₂ =Δ= Na₂O₂' },
        { from: 'na_na', to: 'na_naoh', cond: 'H₂O', eq: '2Na + 2H₂O = 2NaOH + H₂↑' },
        { from: 'na_na', to: 'na_nacl', cond: 'Cl₂，点燃', eq: '2Na + Cl₂ =点燃= 2NaCl' },
        { from: 'na_na2o', to: 'na_na2o2', cond: 'O₂，Δ', eq: '2Na₂O + O₂ =Δ= 2Na₂O₂' },
        { from: 'na_na2o', to: 'na_naoh', cond: 'H₂O', eq: 'Na₂O + H₂O = 2NaOH' },
        { from: 'na_na2o2', to: 'na_naoh', cond: 'H₂O', eq: '2Na₂O₂ + 2H₂O = 4NaOH + O₂↑' },
        { from: 'na_na2o2', to: 'na_na2co3', cond: 'CO₂', eq: '2Na₂O₂ + 2CO₂ = 2Na₂CO₃ + O₂' },
        { from: 'na_naoh', to: 'na_na2co3', cond: 'CO₂（少量）', eq: '2NaOH + CO₂ = Na₂CO₃ + H₂O' },
        { from: 'na_naoh', to: 'na_nacl', cond: 'HCl', eq: 'NaOH + HCl = NaCl + H₂O' },
        { from: 'na_naoh', to: 'na_naclo', cond: 'Cl₂', eq: 'Cl₂ + 2NaOH = NaCl + NaClO + H₂O', note: 'NaOH 过量时生成 NaClO；低温下可析出 NaClO 晶体。' },
        { from: 'na_na2co3', to: 'na_nahco3', cond: 'CO₂ + H₂O', eq: 'Na₂CO₃ + CO₂ + H₂O = 2NaHCO₃' },
        { from: 'na_nahco3', to: 'na_na2co3', cond: 'Δ', eq: '2NaHCO₃ =Δ= Na₂CO₃ + CO₂↑ + H₂O', note: 'NaHCO₃ 也能与 NaOH 反应：NaHCO₃ + NaOH = Na₂CO₃ + H₂O。' },
        { from: 'na_na2co3', to: 'na_naoh', cond: 'Ca(OH)₂', eq: 'Na₂CO₃ + Ca(OH)₂ = CaCO₃↓ + 2NaOH' },
        { from: 'na_nacl', to: 'na_na', cond: '电解熔融', eq: '2NaCl =电解= 2Na + Cl₂↑' },
        { from: 'na_na2o', to: 'na_na2co3', cond: 'CO₂', eq: 'Na₂O + CO₂ = Na₂CO₃' },
        { from: 'na_na2o', to: 'na_nacl', cond: 'HCl', eq: 'Na₂O + 2HCl = 2NaCl + H₂O' },
        { from: 'na_na2o2', to: 'na_nacl', cond: 'HCl', eq: '2Na₂O₂ + 4HCl = 4NaCl + 2H₂O + O₂↑' },
        { from: 'na_na2co3', to: 'na_nacl', cond: 'HCl', eq: 'Na₂CO₃ + 2HCl = 2NaCl + CO₂↑ + H₂O' },
        { from: 'na_nahco3', to: 'na_nacl', cond: 'HCl', eq: 'NaHCO₃ + HCl = NaCl + CO₂↑ + H₂O' },
        { from: 'na_nacl', to: 'na_nahco3', cond: 'NH₃ + CO₂ + H₂O', eq: 'NaCl + NH₃ + CO₂ + H₂O = NaHCO₃↓ + NH₄Cl', note: '侯氏制碱法：饱和 NaCl 溶液先通 NH₃ 再通 CO₂，析出 NaHCO₃；NaHCO₃ 受热分解得纯碱。' }
      ]
    },

    /* ============================== 02 镁 Mg ============================== */
    {
      id: 'mg', z: 12, symbol: 'Mg', name: '镁',
      tagline: '活泼金属 · +2 价',
      valText: '0、+2',
      intro: '镁是较活泼的金属，化合物中显 +2 价。高考常考 Mg 在 O₂、N₂、CO₂ 中的燃烧，Mg(OH)₂ 的难溶性以及海水提镁的转化链（MgCl₂ → Mg）。',
      tips: [
        'Mg 在空气中燃烧除生成 MgO 外，还能与 N₂ 反应生成 Mg₃N₂：3Mg + N₂ =点燃= Mg₃N₂；Mg₃N₂ 遇水剧烈水解生成 Mg(OH)₂ 和 NH₃。',
        'Mg 能在 CO₂ 中继续燃烧：2Mg + CO₂ =点燃= 2MgO + C，因此镁着火不能用 CO₂ 灭火器扑救。',
        'Mg(OH)₂ 难溶于水，属于中强碱；可作阻燃剂，也可用于中和胃酸。',
        '工业制镁：海水 → Mg(OH)₂ → MgCl₂（结晶）→ 电解熔融 MgCl₂ 得 Mg。'
      ],
      rows: ['+2', '0'],
      cats: ['单质', '氧化物', '碱', '盐'],
      points: [
        { id: 'mg_mg', cat: '单质', val: '0', formula: 'Mg', name: '镁', note: '银白色金属；在 O₂、N₂、CO₂ 中均能燃烧，发出耀眼白光。' },
        { id: 'mg_mgo', cat: '氧化物', val: '+2', formula: 'MgO', name: '氧化镁', note: '白色固体，熔点高；可作耐火材料。' },
        { id: 'mg_mgoh2', cat: '碱', val: '+2', formula: 'Mg(OH)₂', name: '氢氧化镁', note: '白色难溶固体，中强碱；可作阻燃剂、中和胃酸。' },
        { id: 'mg_mgcl2', cat: '盐', val: '+2', formula: 'MgCl₂', name: '氯化镁', note: '海水提镁的重要中间产物；电解熔融 MgCl₂ 制 Mg。' },
        { id: 'mg_mgso4', cat: '盐', val: '+2', formula: 'MgSO₄', name: '硫酸镁', note: '泻盐的主要成分（MgSO₄·7H₂O）；易溶于水。' },
        { id: 'mg_mgco3', cat: '盐', val: '+2', formula: 'MgCO₃', name: '碳酸镁', note: '白色难溶固体；与水共热转化为 Mg(OH)₂。' }
      ],
      links: [
        { from: 'mg_mg', to: 'mg_mgo', cond: 'O₂，点燃', eq: '2Mg + O₂ =点燃= 2MgO', note: 'Mg 也能在 N₂ 中燃烧：3Mg + N₂ =点燃= Mg₃N₂；在 CO₂ 中继续燃烧：2Mg + CO₂ =点燃= 2MgO + C，故镁着火不能用 CO₂ 灭火器扑救。' },
        { from: 'mg_mg', to: 'mg_mgcl2', cond: 'Cl₂，点燃', eq: 'Mg + Cl₂ =点燃= MgCl₂' },
        { from: 'mg_mg', to: 'mg_mgoh2', cond: 'H₂O，Δ', eq: 'Mg + 2H₂O =Δ= Mg(OH)₂ + H₂↑' },
        { from: 'mg_mg', to: 'mg_mgso4', cond: '稀 H₂SO₄', eq: 'Mg + H₂SO₄ = MgSO₄ + H₂↑' },
        { from: 'mg_mgo', to: 'mg_mgcl2', cond: 'HCl', eq: 'MgO + 2HCl = MgCl₂ + H₂O' },
        { from: 'mg_mgo', to: 'mg_mgso4', cond: 'H₂SO₄', eq: 'MgO + H₂SO₄ = MgSO₄ + H₂O' },
        { from: 'mg_mgcl2', to: 'mg_mg', cond: '电解熔融', eq: 'MgCl₂ =电解= Mg + Cl₂↑' },
        { from: 'mg_mgcl2', to: 'mg_mgoh2', cond: 'Ca(OH)₂', eq: 'MgCl₂ + Ca(OH)₂ = Mg(OH)₂↓ + CaCl₂' },
        { from: 'mg_mgso4', to: 'mg_mgoh2', cond: 'NaOH', eq: 'MgSO₄ + 2NaOH = Mg(OH)₂↓ + Na₂SO₄' },
        { from: 'mg_mgso4', to: 'mg_mgco3', cond: 'Na₂CO₃', eq: 'MgSO₄ + Na₂CO₃ = MgCO₃↓ + Na₂SO₄' },
        { from: 'mg_mgco3', to: 'mg_mgso4', cond: 'H₂SO₄', eq: 'MgCO₃ + H₂SO₄ = MgSO₄ + H₂O + CO₂↑' },
        { from: 'mg_mgco3', to: 'mg_mgoh2', cond: 'H₂O，Δ', eq: 'MgCO₃ + H₂O =Δ= Mg(OH)₂↓ + CO₂↑', note: '煮沸条件下 MgCO₃ 转化为更难溶的 Mg(OH)₂。' },
        { from: 'mg_mgoh2', to: 'mg_mgo', cond: 'Δ', eq: 'Mg(OH)₂ =Δ= MgO + H₂O' },
        { from: 'mg_mgoh2', to: 'mg_mgcl2', cond: 'HCl', eq: 'Mg(OH)₂ + 2HCl = MgCl₂ + 2H₂O' },
        { from: 'mg_mgoh2', to: 'mg_mgso4', cond: 'H₂SO₄', eq: 'Mg(OH)₂ + H₂SO₄ = MgSO₄ + 2H₂O' }
      ]
    },

    /* ============================== 03 铝 Al ============================== */
    {
      id: 'al', z: 13, symbol: 'Al', name: '铝',
      tagline: '两性金属 · +3 价',
      valText: '0、+3',
      intro: '铝及其化合物显典型的“两性”：Al、Al₂O₃、Al(OH)₃ 既能与强酸反应，又能与强碱反应；AlCl₃ 与 NaAlO₂ 的相互转化和高频考查的“少量 / 过量”产物判断是高考重点。',
      tips: [
        '常温下 Al、Fe 遇浓硝酸或浓硫酸发生钝化；加热时可继续反应。',
        '铝热反应：2Al + Fe₂O₃ =高温= 2Fe + Al₂O₃，可用于焊接钢轨。',
        'Al(OH)₃ 既溶于强酸又溶于强碱，但不能溶于弱酸（H₂CO₃）和弱碱（NH₃·H₂O）。',
        'NaAlO₂ 与 CO₂：少量 CO₂ 生成 Al(OH)₃ 和 Na₂CO₃；过量 CO₂ 生成 Al(OH)₃ 和 NaHCO₃。',
        'NaAlO₂ 与 Na[Al(OH)₄] 是同一物质的两种写法：Al 与 NaOH 溶液反应可写作 2Al + 2NaOH + 2H₂O = 2NaAlO₂ + 3H₂↑。'
      ],
      rows: ['+3', '0'],
      cats: ['单质', '氧化物', '碱', '盐'],
      points: [
        { id: 'al_al', cat: '单质', val: '0', formula: 'Al', name: '铝', note: '银白色金属；常温下遇浓硝酸、浓硫酸钝化；两性金属。' },
        { id: 'al_al2o3', cat: '氧化物', val: '+3', formula: 'Al₂O₃', name: '氧化铝', note: '两性氧化物；熔点高，天然刚玉的主要成分。' },
        { id: 'al_aloh3', cat: '碱', val: '+3', formula: 'Al(OH)₃', name: '氢氧化铝', note: '两性氢氧化物；白色胶状沉淀，可用于治疗胃酸过多。' },
        { id: 'al_alcl3', cat: '盐', val: '+3', formula: 'AlCl₃', name: '氯化铝', note: '共价化合物；溶液中 Al³⁺ 水解呈酸性。' },
        { id: 'al_naalo2', cat: '盐', val: '+3', formula: 'NaAlO₂', name: '偏铝酸钠', note: '可写成 Na[Al(OH)₄]；与少量酸或 CO₂ 反应生成 Al(OH)₃。' }
      ],
      links: [
        { from: 'al_al', to: 'al_al2o3', cond: 'O₂，Δ', eq: '4Al + 3O₂ =Δ= 2Al₂O₃', note: '铝热反应：2Al + Fe₂O₃ =高温= 2Fe + Al₂O₃，可用于焊接钢轨。' },
        { from: 'al_al', to: 'al_alcl3', cond: 'HCl', eq: '2Al + 6HCl = 2AlCl₃ + 3H₂↑' },
        { from: 'al_al', to: 'al_naalo2', cond: 'NaOH 溶液', eq: '2Al + 2NaOH + 6H₂O = 2Na[Al(OH)₄] + 3H₂↑' },
        { from: 'al_al2o3', to: 'al_al', cond: '通电（熔融）', eq: '2Al₂O₃ =通电= 4Al + 3O₂↑' },
        { from: 'al_al2o3', to: 'al_alcl3', cond: 'HCl', eq: 'Al₂O₃ + 6HCl = 2AlCl₃ + 3H₂O' },
        { from: 'al_al2o3', to: 'al_naalo2', cond: 'NaOH', eq: 'Al₂O₃ + 2NaOH + 3H₂O = 2Na[Al(OH)₄]' },
        { from: 'al_alcl3', to: 'al_aloh3', cond: '氨水', eq: 'AlCl₃ + 3NH₃·H₂O = Al(OH)₃↓ + 3NH₄Cl', note: '实验室制 Al(OH)₃ 用氨水而不用 NaOH，避免沉淀过量溶解。' },
        { from: 'al_alcl3', to: 'al_naalo2', cond: 'NaOH（过量）', eq: 'AlCl₃ + 4NaOH = Na[Al(OH)₄] + 3NaCl' },
        { from: 'al_aloh3', to: 'al_al2o3', cond: 'Δ', eq: '2Al(OH)₃ =Δ= Al₂O₃ + 3H₂O' },
        { from: 'al_aloh3', to: 'al_alcl3', cond: 'HCl', eq: 'Al(OH)₃ + 3HCl = AlCl₃ + 3H₂O' },
        { from: 'al_aloh3', to: 'al_naalo2', cond: 'NaOH', eq: 'Al(OH)₃ + NaOH = Na[Al(OH)₄]' },
        { from: 'al_naalo2', to: 'al_aloh3', cond: 'CO₂（少量）', eq: '2NaAlO₂ + CO₂ + 3H₂O = 2Al(OH)₃↓ + Na₂CO₃', note: '通入过量 CO₂ 时：NaAlO₂ + CO₂ + 2H₂O = Al(OH)₃↓ + NaHCO₃。' },
        { from: 'al_naalo2', to: 'al_alcl3', cond: 'HCl（过量）', eq: 'NaAlO₂ + 4HCl = AlCl₃ + NaCl + 2H₂O', note: '盐酸少量时先生成 Al(OH)₃ 沉淀：NaAlO₂ + HCl + H₂O = Al(OH)₃↓ + NaCl。' }
      ]
    },

    /* ============================== 04 铁 Fe ============================== */
    {
      id: 'fe', z: 26, symbol: 'Fe', name: '铁',
      tagline: '变价金属 · +2 / +3 价',
      valText: '0、+2、+3（Fe₃O₄ 为 +2/+3）',
      intro: '铁是高考最常考的变价金属，Fe²⁺ 与 Fe³⁺ 的相互转化、“铁三角”关系以及 Fe(OH)₂ 被氧化为 Fe(OH)₃ 是核心考点；强氧化剂（Cl₂、HNO₃、浓硫酸）将 Fe 氧化为 +3 价，弱氧化剂（S、I₂、H⁺）将其氧化为 +2 价。',
      tips: [
        'Fe 与 Cl₂ 点燃生成 FeCl₃（棕黄色烟），与 S 加热只生成 FeS（+2 价）；Fe 与足量稀硝酸反应生成 Fe(NO₃)₃，铁过量时生成 Fe(NO₃)₂。',
        'Fe³⁺ 的检验：滴加 KSCN 溶液变血红色（Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃）；Fe²⁺ 的检验：先加 KSCN 溶液无现象，再加氯水变血红色。',
        'Fe(OH)₂ 为白色絮状沉淀，在空气中迅速被氧化：白色 → 灰绿色 → 红褐色 Fe(OH)₃。',
        'Fe₂O₃ 俗称铁红，可作颜料；Fe₃O₄ 为黑色晶体，有磁性，可看作 FeO·Fe₂O₃。',
        'FeCl₃ 溶液腐蚀铜箔制印刷电路板：2FeCl₃ + Cu = 2FeCl₂ + CuCl₂。'
      ],
      related: 'g0203',
      rows: ['+3', '+2/+3', '+2', '0'],
      cats: ['单质', '氧化物', '碱', '盐'],
      points: [
        { id: 'fe_fe', cat: '单质', val: '0', formula: 'Fe', name: '铁', note: '银白色金属；地壳中含量居第四位；能被 Cl₂ 氧化为 +3 价，被 I₂、S 氧化为 +2 价。' },
        { id: 'fe_feo', cat: '氧化物', val: '+2', formula: 'FeO', name: '氧化亚铁', note: '黑色粉末；能与稀硝酸发生氧化还原反应。' },
        { id: 'fe_fe3o4', cat: '氧化物', val: '+2/+3', formula: 'Fe₃O₄', name: '四氧化三铁', note: '黑色晶体，有磁性；可看作 FeO·Fe₂O₃，含 +2、+3 两种价态。' },
        { id: 'fe_fe2o3', cat: '氧化物', val: '+3', formula: 'Fe₂O₃', name: '氧化铁', note: '红棕色粉末，俗称铁红；可作颜料、炼铁原料。' },
        { id: 'fe_feoh2', cat: '碱', val: '+2', formula: 'Fe(OH)₂', name: '氢氧化亚铁', note: '白色絮状沉淀；在空气中迅速被氧化为红褐色 Fe(OH)₃。' },
        { id: 'fe_feoh3', cat: '碱', val: '+3', formula: 'Fe(OH)₃', name: '氢氧化铁', note: '红褐色沉淀；受热分解生成 Fe₂O₃。' },
        { id: 'fe_fes', cat: '盐', val: '+2', formula: 'FeS', name: '硫化亚铁', note: '黑色固体；与稀硫酸反应生成 H₂S。' },
        { id: 'fe_feso4', cat: '盐', val: '+2', formula: 'FeSO₄', name: '硫酸亚铁', note: '浅绿色溶液；FeSO₄·7H₂O 俗称绿矾，其中的 Fe²⁺ 易被氧化。' },
        { id: 'fe_fecl2', cat: '盐', val: '+2', formula: 'FeCl₂', name: '氯化亚铁', note: '浅绿色溶液；能被 Cl₂、H₂O₂ 等氧化为 FeCl₃。' },
        { id: 'fe_fecl3', cat: '盐', val: '+3', formula: 'FeCl₃', name: '氯化铁', note: '棕黄色溶液；常用作印刷电路板腐蚀液。' },
        { id: 'fe_fescn3', cat: '盐', val: '+3', formula: 'Fe(SCN)₃', name: '硫氰化铁', note: 'Fe³⁺ 遇 SCN⁻ 生成的血红色配合物，用于检验 Fe³⁺。' }
      ],
      links: [
        { from: 'fe_fe', to: 'fe_fe3o4', cond: 'O₂，点燃', eq: '3Fe + 2O₂ =点燃= Fe₃O₄', note: 'Fe 在 O₂ 中点燃生成 Fe₃O₄；Fe 与 H₂O(g) 高温反应也生成 Fe₃O₄：3Fe + 4H₂O(g) =高温= Fe₃O₄ + 4H₂。' },
        { from: 'fe_fe', to: 'fe_fecl3', cond: 'Cl₂，点燃', eq: '2Fe + 3Cl₂ =点燃= 2FeCl₃' },
        { from: 'fe_fe', to: 'fe_fecl2', cond: '稀 HCl', eq: 'Fe + 2HCl = FeCl₂ + H₂↑' },
        { from: 'fe_fe', to: 'fe_fes', cond: 'S，Δ', eq: 'Fe + S =Δ= FeS' },
        { from: 'fe_fe', to: 'fe_feso4', cond: '稀 H₂SO₄', eq: 'Fe + H₂SO₄(稀) = FeSO₄ + H₂↑' },
        { from: 'fe_feo', to: 'fe_fecl2', cond: 'HCl', eq: 'FeO + 2HCl = FeCl₂ + H₂O', note: 'FeO 遇稀硝酸被氧化：3FeO + 10HNO₃ = 3Fe(NO₃)₃ + NO↑ + 5H₂O。' },
        { from: 'fe_feo', to: 'fe_feso4', cond: 'H₂SO₄', eq: 'FeO + H₂SO₄ = FeSO₄ + H₂O' },
        { from: 'fe_fe2o3', to: 'fe_fe', cond: 'CO / Al，高温', eq: 'Fe₂O₃ + 3CO =高温= 2Fe + 3CO₂', note: '铝热反应：Fe₂O₃ + 2Al =高温= 2Fe + Al₂O₃，可用于焊接钢轨。' },
        { from: 'fe_fe2o3', to: 'fe_fecl3', cond: 'HCl', eq: 'Fe₂O₃ + 6HCl = 2FeCl₃ + 3H₂O' },
        { from: 'fe_fe3o4', to: 'fe_fe', cond: 'CO，高温', eq: 'Fe₃O₄ + 4CO =高温= 3Fe + 4CO₂' },
        { from: 'fe_fe3o4', to: 'fe_fecl3', cond: '浓 HCl，Δ', eq: 'Fe₃O₄ + 8HCl =Δ= FeCl₂ + 2FeCl₃ + 4H₂O', note: '同时生成 FeCl₂；Fe₃O₄ 与盐酸反应可按 FeO·Fe₂O₃ 拆分理解。' },
        { from: 'fe_fecl2', to: 'fe_fecl3', cond: 'Cl₂', eq: '2FeCl₂ + Cl₂ = 2FeCl₃', note: 'H₂O₂ 也能氧化 Fe²⁺：2Fe²⁺ + H₂O₂ + 2H⁺ = 2Fe³⁺ + 2H₂O。' },
        { from: 'fe_fecl2', to: 'fe_feoh2', cond: 'NaOH', eq: 'Fe²⁺ + 2OH⁻ = Fe(OH)₂↓' },
        { from: 'fe_feso4', to: 'fe_feoh2', cond: 'NaOH', eq: 'FeSO₄ + 2NaOH = Fe(OH)₂↓ + Na₂SO₄' },
        { from: 'fe_fecl3', to: 'fe_fecl2', cond: 'Fe / Cu', eq: '2FeCl₃ + Fe = 3FeCl₂', note: 'Cu 还原：2FeCl₃ + Cu = 2FeCl₂ + CuCl₂，用于印刷电路板；H₂S、SO₂、KI 也能将 Fe³⁺ 还原为 Fe²⁺。' },
        { from: 'fe_fecl3', to: 'fe_feoh3', cond: '氨水', eq: 'FeCl₃ + 3NH₃·H₂O = Fe(OH)₃↓ + 3NH₄Cl' },
        { from: 'fe_fecl3', to: 'fe_fescn3', cond: 'KSCN', eq: 'Fe³⁺ + 3SCN⁻ ⇌ Fe(SCN)₃', note: '溶液变血红色，常用于检验 Fe³⁺。' },
        { from: 'fe_fes', to: 'fe_fecl2', cond: '稀 HCl', eq: 'FeS + 2HCl = FeCl₂ + H₂S↑', note: '实验室也可用 FeS 与稀硫酸制 H₂S：FeS + H₂SO₄(稀) = FeSO₄ + H₂S↑。' },
        { from: 'fe_fes', to: 'fe_feso4', cond: '稀 H₂SO₄', eq: 'FeS + H₂SO₄(稀) = FeSO₄ + H₂S↑' },
        { from: 'fe_feoh2', to: 'fe_feoh3', cond: 'O₂ + H₂O', eq: '4Fe(OH)₂ + O₂ + 2H₂O = 4Fe(OH)₃', note: '白色絮状沉淀迅速变为灰绿色，最终变为红褐色。' },
        { from: 'fe_feoh3', to: 'fe_fe2o3', cond: 'Δ', eq: '2Fe(OH)₃ =Δ= Fe₂O₃ + 3H₂O' },
        { from: 'fe_feoh3', to: 'fe_fecl3', cond: 'HCl', eq: 'Fe(OH)₃ + 3HCl = FeCl₃ + 3H₂O' }
      ]
    },

    /* ============================== 05 铜 Cu ============================== */
    {
      id: 'cu', z: 29, symbol: 'Cu', name: '铜',
      tagline: '变价金属 · +1 / +2 价',
      valText: '0、+1、+2',
      intro: '铜常见价态为 +1、+2。Cu 不与稀盐酸、稀硫酸反应，但能被 Cl₂、浓硫酸、硝酸等强氧化剂氧化；Cu(OH)₂ 受热分解、新制 Cu(OH)₂ 检验醛基生成砖红色 Cu₂O 是高频考点。',
      tips: [
        'Cu 在 Cl₂ 中燃烧产生棕黄色烟，生成 CuCl₂；Cu 与 S 加热只生成 Cu₂S（+1 价）。',
        '铜绿为碱式碳酸铜 Cu₂(OH)₂CO₃，是铜在潮湿空气中与 O₂、CO₂、H₂O 缓慢反应的产物。',
        'Cu₂O 为砖红色固体，在硫酸中发生歧化：Cu₂O + H₂SO₄(稀) = CuSO₄ + Cu + H₂O。',
        'CuO 与 H₂、CO、C 在加热条件下均可被还原为 Cu；Cu(OH)₂ 呈蓝色，受热分解为黑色 CuO。'
      ],
      rows: ['+2', '+1', '0'],
      cats: ['单质', '氧化物', '碱', '盐'],
      points: [
        { id: 'cu_cu', cat: '单质', val: '0', formula: 'Cu', name: '铜', note: '紫红色金属；在 Cl₂ 中燃烧产生棕黄色烟；不与非氧化性酸反应。' },
        { id: 'cu_cu2o', cat: '氧化物', val: '+1', formula: 'Cu₂O', name: '氧化亚铜', note: '砖红色固体；醛基检验中 Cu(OH)₂ 被还原生成 Cu₂O。' },
        { id: 'cu_cuo', cat: '氧化物', val: '+2', formula: 'CuO', name: '氧化铜', note: '黑色固体；能被 H₂、CO、C 还原为 Cu。' },
        { id: 'cu_cuoh2', cat: '碱', val: '+2', formula: 'Cu(OH)₂', name: '氢氧化铜', note: '蓝色絮状沉淀；受热分解生成 CuO。' },
        { id: 'cu_cuso4', cat: '盐', val: '+2', formula: 'CuSO₄', name: '硫酸铜', note: '白色固体（无水），溶液呈蓝色；CuSO₄·5H₂O 俗称胆矾、蓝矾。' },
        { id: 'cu_cucl2', cat: '盐', val: '+2', formula: 'CuCl₂', name: '氯化铜', note: '棕黄色浓溶液 / 蓝绿色稀溶液；可被 Fe、Zn 置换出 Cu。' },
        { id: 'cu_cu2oh2co3', cat: '盐', val: '+2', formula: 'Cu₂(OH)₂CO₃', name: '碱式碳酸铜', note: '绿色固体，俗称铜绿；铜在潮湿空气中缓慢锈蚀的产物。' },
        { id: 'cu_cus', cat: '盐', val: '+2', formula: 'CuS', name: '硫化铜', note: '黑色难溶固体；CuSO₄ 溶液通入 H₂S 可生成 CuS 沉淀。' },
        { id: 'cu_cu2s', cat: '盐', val: '+1', formula: 'Cu₂S', name: '硫化亚铜', note: '黑色固体；Cu 与 S 加热生成。' }
      ],
      links: [
        { from: 'cu_cu', to: 'cu_cuo', cond: 'O₂，Δ', eq: '2Cu + O₂ =Δ= 2CuO' },
        { from: 'cu_cu', to: 'cu_cucl2', cond: 'Cl₂，点燃', eq: 'Cu + Cl₂ =点燃= CuCl₂' },
        { from: 'cu_cu', to: 'cu_cu2s', cond: 'S，Δ', eq: '2Cu + S =Δ= Cu₂S' },
        { from: 'cu_cu', to: 'cu_cu2oh2co3', cond: 'O₂ + CO₂ + H₂O', eq: '2Cu + O₂ + CO₂ + H₂O = Cu₂(OH)₂CO₃' },
        { from: 'cu_cu', to: 'cu_cuso4', cond: '浓 H₂SO₄，Δ', eq: 'Cu + 2H₂SO₄(浓) =Δ= CuSO₄ + SO₂↑ + 2H₂O' },
        { from: 'cu_cuo', to: 'cu_cu', cond: 'H₂ / CO，Δ', eq: 'CuO + H₂ =Δ= Cu + H₂O', note: 'CO 还原：CuO + CO =Δ= Cu + CO₂；C 还原：C + 2CuO =Δ= 2Cu + CO₂↑。' },
        { from: 'cu_cuo', to: 'cu_cuso4', cond: 'H₂SO₄', eq: 'CuO + H₂SO₄ = CuSO₄ + H₂O' },
        { from: 'cu_cuo', to: 'cu_cucl2', cond: 'HCl', eq: 'CuO + 2HCl = CuCl₂ + H₂O' },
        { from: 'cu_cu2o', to: 'cu_cuo', cond: 'O₂，Δ', eq: '2Cu₂O + O₂ =Δ= 4CuO' },
        { from: 'cu_cu2o', to: 'cu_cuso4', cond: '稀 H₂SO₄', eq: 'Cu₂O + H₂SO₄(稀) = CuSO₄ + Cu + H₂O', note: '歧化反应：+1 价铜同时升高为 +2 价、降低为 0 价。' },
        { from: 'cu_cuoh2', to: 'cu_cuo', cond: 'Δ', eq: 'Cu(OH)₂ =Δ= CuO + H₂O' },
        { from: 'cu_cuoh2', to: 'cu_cuso4', cond: 'H₂SO₄', eq: 'Cu(OH)₂ + H₂SO₄ = CuSO₄ + 2H₂O' },
        { from: 'cu_cuoh2', to: 'cu_cu2o', cond: '葡萄糖，Δ', eq: 'CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH =Δ= CH₂OH(CHOH)₄COONa + Cu₂O↓ + 3H₂O', note: '碱性条件下新制 Cu(OH)₂ 检验醛基，生成砖红色 Cu₂O 沉淀。' },
        { from: 'cu_cuso4', to: 'cu_cu', cond: 'Fe / Zn', eq: 'CuSO₄ + Fe = FeSO₄ + Cu' },
        { from: 'cu_cuso4', to: 'cu_cuoh2', cond: 'NaOH', eq: 'CuSO₄ + 2NaOH = Cu(OH)₂↓ + Na₂SO₄', note: 'CuSO₄ 与 Ba(OH)₂ 反应同时生成 BaSO₄↓ 和 Cu(OH)₂↓；与过量氨水先生成沉淀后溶解，得到深蓝色 [Cu(NH₃)₄]²⁺。' },
        { from: 'cu_cuso4', to: 'cu_cucl2', cond: 'BaCl₂', eq: 'CuSO₄ + BaCl₂ = BaSO₄↓ + CuCl₂' },
        { from: 'cu_cuso4', to: 'cu_cus', cond: 'H₂S', eq: 'CuSO₄ + H₂S = CuS↓ + H₂SO₄', note: '黑色 CuS 沉淀不溶于稀盐酸，可用于检验或除去 H₂S。' },
        { from: 'cu_cucl2', to: 'cu_cu', cond: 'Fe / Zn', eq: 'CuCl₂ + Fe = FeCl₂ + Cu' },
        { from: 'cu_cu2oh2co3', to: 'cu_cucl2', cond: 'HCl', eq: 'Cu₂(OH)₂CO₃ + 4HCl = 2CuCl₂ + 3H₂O + CO₂↑' }
      ]
    },

    /* ============================== 06 氯 Cl ============================== */
    {
      id: 'cl', z: 17, symbol: 'Cl', name: '氯',
      tagline: '活泼非金属 · −1 ~ +5 价',
      valText: '−1、0、+1（KClO₃ 中 +5）',
      intro: '氯是典型的活泼非金属，常见价态为 −1、0、+1，KClO₃ 中显 +5 价。Cl₂ 的歧化反应（与 H₂O、NaOH、Ca(OH)₂ 反应）和归中反应（KClO₃ 与浓盐酸、NaClO 与盐酸）是高考高频内容。',
      tips: [
        'Cl₂ 与 H₂O 反应生成 HCl 和 HClO，HClO 具有弱酸性、强氧化性和漂白性，见光分解：2HClO =光照= 2HCl + O₂↑。',
        '漂白粉的主要成分是 CaCl₂ 和 Ca(ClO)₂，有效成分是 Ca(ClO)₂；漂白粉在空气中失效：Ca(ClO)₂ + CO₂ + H₂O = CaCO₃↓ + 2HClO，2HClO =光照= 2HCl + O₂↑。',
        '“84 消毒液”（有效成分 NaClO）与洁厕灵（含盐酸）不能混用：NaClO + 2HCl = Cl₂↑ + NaCl + H₂O。',
        '实验室制 Cl₂：MnO₂ + 4HCl(浓) =Δ= MnCl₂ + Cl₂↑ + 2H₂O；也可用 KMnO₄ 与浓盐酸常温反应。',
        'Cl₂ 能使湿润的 KI-淀粉试纸变蓝（Cl₂ + 2KI = 2KCl + I₂），可用于检验 Cl₂；Cl⁻ 用 AgNO₃ 溶液和稀硝酸检验，生成白色 AgCl 沉淀。'
      ],
      related: 'g0202',
      rows: ['+5', '+1', '0', '−1'],
      cats: ['氢化物', '单质', '酸', '盐'],
      points: [
        { id: 'cl_hcl', cat: '氢化物', val: '−1', formula: 'HCl', name: '氯化氢', note: '无色有刺激性气味的气体，极易溶于水；水溶液为盐酸。' },
        { id: 'cl_cl2', cat: '单质', val: '0', formula: 'Cl₂', name: '氯气', note: '黄绿色有刺激性气味的有毒气体；可用于自来水消毒、制盐酸和漂白粉。' },
        { id: 'cl_hclo', cat: '酸', val: '+1', formula: 'HClO', name: '次氯酸', note: '弱酸，酸性弱于 H₂CO₃；具有强氧化性、漂白性，见光易分解。' },
        { id: 'cl_naclo', cat: '盐', val: '+1', formula: 'NaClO', name: '次氯酸钠', note: '84 消毒液的有效成分；与洁厕灵（盐酸）混用会生成 Cl₂。' },
        { id: 'cl_ca_clo2', cat: '盐', val: '+1', formula: 'Ca(ClO)₂', name: '次氯酸钙', note: '漂白粉的有效成分；与 CO₂、H₂O 反应生成 HClO。' },
        { id: 'cl_kclo3', cat: '盐', val: '+5', formula: 'KClO₃', name: '氯酸钾', note: '白色固体，强氧化剂；与浓盐酸反应生成 Cl₂。' },
        { id: 'cl_nacl', cat: '盐', val: '−1', formula: 'NaCl', name: '氯化钠', note: '食盐的主要成分；电解饱和食盐水可制 Cl₂、H₂ 和 NaOH。' }
      ],
      links: [
        { from: 'cl_cl2', to: 'cl_hcl', cond: 'H₂，点燃', eq: 'H₂ + Cl₂ =点燃= 2HCl', note: 'H₂ 与 Cl₂ 混合气体点燃或光照会发生爆炸；工业上用此法制盐酸。' },
        { from: 'cl_cl2', to: 'cl_nacl', cond: 'Na，点燃', eq: '2Na + Cl₂ =点燃= 2NaCl' },
        { from: 'cl_cl2', to: 'cl_hclo', cond: 'H₂O', eq: 'Cl₂ + H₂O ⇌ HCl + HClO', note: '常温下 1 体积水约溶解 2 体积 Cl₂；新制氯水含 Cl₂、H₂O、HClO 分子及 H⁺、Cl⁻、ClO⁻、OH⁻ 等离子。' },
        { from: 'cl_cl2', to: 'cl_naclo', cond: 'NaOH', eq: 'Cl₂ + 2NaOH = NaCl + NaClO + H₂O' },
        { from: 'cl_cl2', to: 'cl_ca_clo2', cond: 'Ca(OH)₂', eq: '2Cl₂ + 2Ca(OH)₂ = CaCl₂ + Ca(ClO)₂ + 2H₂O', note: '工业上用石灰乳制漂白粉；漂白粉的有效成分是 Ca(ClO)₂。' },
        { from: 'cl_cl2', to: 'cl_kclo3', cond: 'KOH，Δ', eq: '3Cl₂ + 6KOH =Δ= 5KCl + KClO₃ + 3H₂O' },
        { from: 'cl_kclo3', to: 'cl_cl2', cond: '浓盐酸', eq: 'KClO₃ + 6HCl(浓) = KCl + 3Cl₂↑ + 3H₂O', note: '归中反应：每生成 3 mol Cl₂ 转移 5 mol 电子。' },
        { from: 'cl_hcl', to: 'cl_cl2', cond: 'MnO₂，Δ', eq: 'MnO₂ + 4HCl(浓) =Δ= MnCl₂ + Cl₂↑ + 2H₂O', note: '也可用 KMnO₄ 与浓盐酸常温制 Cl₂：2KMnO₄ + 16HCl(浓) = 2KCl + 2MnCl₂ + 5Cl₂↑ + 8H₂O；稀盐酸不与 MnO₂ 反应。' },
        { from: 'cl_hcl', to: 'cl_nacl', cond: 'NaOH', eq: 'HCl + NaOH = NaCl + H₂O' },
        { from: 'cl_nacl', to: 'cl_hcl', cond: '浓 H₂SO₄，Δ', eq: 'NaCl + H₂SO₄(浓) =微热= NaHSO₄ + HCl↑', note: '实验室制 HCl；强热时：2NaCl + H₂SO₄(浓) =强热= Na₂SO₄ + 2HCl↑。' },
        { from: 'cl_hclo', to: 'cl_hcl', cond: '光照', eq: '2HClO =光照= 2HCl + O₂↑' },
        { from: 'cl_hclo', to: 'cl_naclo', cond: 'NaOH', eq: 'HClO + NaOH = NaClO + H₂O' },
        { from: 'cl_ca_clo2', to: 'cl_hclo', cond: 'CO₂ + H₂O', eq: 'Ca(ClO)₂ + CO₂ + H₂O = CaCO₃↓ + 2HClO', note: '说明酸性：H₂CO₃ > HClO。' },
        { from: 'cl_naclo', to: 'cl_cl2', cond: '盐酸', eq: 'NaClO + 2HCl = Cl₂↑ + NaCl + H₂O', note: '“84 消毒液”与洁厕灵不能混用。' },
        { from: 'cl_nacl', to: 'cl_cl2', cond: '电解饱和食盐水', eq: '2NaCl + 2H₂O =电解= 2NaOH + H₂↑ + Cl₂↑', note: '氯碱工业；电解熔融 NaCl 则生成 Na 和 Cl₂。' }
      ]
    },

    /* ============================== 07 碳 C ============================== */
    {
      id: 'c', z: 6, symbol: 'C', name: '碳',
      tagline: '非金属 · −4 ~ +4 价',
      valText: '−4、0、+2、+4',
      intro: '碳的常见价态有 −4（CH₄）、0（C）、+2（CO）、+4（CO₂、H₂CO₃、碳酸盐）。高考核心是 CO 与 CO₂ 的相互转化、CO₂ 与碱反应产物由用量决定，以及碳酸盐—碳酸氢盐的转化。',
      tips: [
        'CO₂ 通入澄清石灰水变浑浊：CO₂ + Ca(OH)₂ = CaCO₃↓ + H₂O；CO₂ 过量时沉淀又溶解：CaCO₃ + CO₂ + H₂O = Ca(HCO₃)₂。',
        'CO₂ 与 NaOH 溶液反应的产物由用量决定：NaOH 过量生成 Na₂CO₃，CO₂ 过量生成 NaHCO₃。',
        'CO 具有可燃性和还原性，可用于高炉炼铁：3CO + Fe₂O₃ =高温= 2Fe + 3CO₂。',
        '碳在高温下可还原 CuO 等金属氧化物：C + 2CuO =Δ= 2Cu + CO₂↑；C 与 CO₂ 高温反应生成 CO：CO₂ + C =高温= 2CO。',
        '常温下 CO₂ 与澄清石灰水反应可鉴别 CO₂；SO₂ 也能使石灰水变浑浊，需用品红溶液鉴别 CO₂ 和 SO₂。'
      ],
      rows: ['+4', '+2', '0', '−4'],
      cats: ['氢化物', '单质', '氧化物', '酸', '盐'],
      points: [
        { id: 'c_ch4', cat: '氢化物', val: '−4', formula: 'CH₄', name: '甲烷', note: '天然气、沼气的主要成分；正四面体结构，难溶于水。' },
        { id: 'c_c', cat: '单质', val: '0', formula: 'C', name: '碳', note: '金刚石、石墨、C₆₀ 等单质；常温稳定，高温下可作还原剂。' },
        { id: 'c_co', cat: '氧化物', val: '+2', formula: 'CO', name: '一氧化碳', note: '无色无味有毒气体；难溶于水，具有可燃性和还原性。' },
        { id: 'c_co2', cat: '氧化物', val: '+4', formula: 'CO₂', name: '二氧化碳', note: '无色无味气体，能溶于水；固态干冰可升华作制冷剂。' },
        { id: 'c_h2co3', cat: '酸', val: '+4', formula: 'H₂CO₃', name: '碳酸', note: '二元弱酸，不稳定，易分解为 CO₂ 和 H₂O。' },
        { id: 'c_na2co3', cat: '盐', val: '+4', formula: 'Na₂CO₃', name: '碳酸钠', note: '俗称纯碱、苏打；水溶液呈碱性。' },
        { id: 'c_nahco3', cat: '盐', val: '+4', formula: 'NaHCO₃', name: '碳酸氢钠', note: '俗称小苏打；受热易分解，与酸反应放出 CO₂。' }
      ],
      links: [
        { from: 'c_ch4', to: 'c_co2', cond: 'O₂，点燃', eq: 'CH₄ + 2O₂ =点燃= CO₂ + 2H₂O' },
        { from: 'c_c', to: 'c_co', cond: 'O₂（少量），点燃', eq: '2C + O₂(少量) =点燃= 2CO' },
        { from: 'c_c', to: 'c_co2', cond: 'O₂（足量），点燃', eq: 'C + O₂(足量) =点燃= CO₂', note: 'C 在高温下还能还原 CuO、CO₂、SiO₂：C + 2CuO =Δ= 2Cu + CO₂↑；C + SiO₂ =高温= Si + 2CO↑。' },
        { from: 'c_co', to: 'c_co2', cond: 'O₂，点燃', eq: '2CO + O₂ =点燃= 2CO₂', note: 'CO 也可还原 CuO：CO + CuO =Δ= Cu + CO₂；CO 有毒，尾气需点燃或回收处理。' },
        { from: 'c_co2', to: 'c_co', cond: 'C，高温', eq: 'CO₂ + C =高温= 2CO', note: '吸热反应；工业上用水煤气制取 CO 和 H₂：C + H₂O(g) =高温= CO + H₂。' },
        { from: 'c_co2', to: 'c_h2co3', cond: 'H₂O', eq: 'CO₂ + H₂O ⇌ H₂CO₃', note: '碳酸不稳定，只能存在于水溶液中。' },
        { from: 'c_h2co3', to: 'c_co2', cond: 'Δ', eq: 'H₂CO₃ =Δ= CO₂↑ + H₂O' },
        { from: 'c_co2', to: 'c_na2co3', cond: 'NaOH（过量）', eq: 'CO₂ + 2NaOH(过量) = Na₂CO₃ + H₂O' },
        { from: 'c_co2', to: 'c_nahco3', cond: 'CO₂（过量）', eq: 'CO₂(过量) + NaOH = NaHCO₃' },
        { from: 'c_na2co3', to: 'c_nahco3', cond: 'CO₂ + H₂O', eq: 'Na₂CO₃ + CO₂ + H₂O = 2NaHCO₃' },
        { from: 'c_nahco3', to: 'c_na2co3', cond: 'Δ', eq: '2NaHCO₃ =Δ= Na₂CO₃ + CO₂↑ + H₂O' }
      ]
    },

    /* ============================== 07 硅 Si ============================== */
    {
      id: 'si', z: 14, symbol: 'Si', name: '硅',
      tagline: '半导体材料 · +4 价',
      valText: '0、+4',
      intro: '硅常见价态为 0、+4。高考常考 Si 与 NaOH 溶液反应放出 H₂、SiO₂ 与 NaOH/CaO/HF 的反应、工业制粗硅与高纯硅，以及 Na₂SiO₃—H₂SiO₃—SiO₂ 的转化。',
      tips: [
        'SiO₂ 是酸性氧化物，能与 NaOH 溶液、CaO 等反应；但也能与 HF 反应：SiO₂ + 4HF = SiF₄↑ + 2H₂O，故不能用玻璃瓶盛放氢氟酸。',
        '工业制粗硅：SiO₂ + 2C =高温= Si + 2CO↑；提纯：Si + 3HCl =300℃= SiHCl₃ + H₂，SiHCl₃ + H₂ =高温= Si + 3HCl。',
        '盛放 NaOH 溶液的试剂瓶不能用玻璃塞，因为生成 Na₂SiO₃ 会使瓶塞黏结。',
        'H₂SiO₃ 不溶于水，酸性弱于 H₂CO₃，因此 Na₂SiO₃ 溶液中通入 CO₂ 可析出 H₂SiO₃ 沉淀。',
        'SiO₂ 不与其他强酸（除 HF）反应；氢氟酸雕刻玻璃利用其与 SiO₂ 的反应。'
      ],
      rows: ['+4', '0'],
      cats: ['单质', '氧化物', '酸', '盐'],
      points: [
        { id: 'si_si', cat: '单质', val: '0', formula: 'Si', name: '硅', note: '灰黑色晶体，半导体材料；常温下化学性质不活泼。' },
        { id: 'si_sio2', cat: '氧化物', val: '+4', formula: 'SiO₂', name: '二氧化硅', note: '石英、水晶、玛瑙的主要成分；酸性氧化物，不与水直接反应。' },
        { id: 'si_h2sio3', cat: '酸', val: '+4', formula: 'H₂SiO₃', name: '硅酸', note: '白色胶状沉淀，酸性比 H₂CO₃ 弱；受热分解生成 SiO₂。' },
        { id: 'si_na2sio3', cat: '盐', val: '+4', formula: 'Na₂SiO₃', name: '硅酸钠', note: '水溶液俗称水玻璃，可作黏合剂和防火剂。' },
        { id: 'si_casio3', cat: '盐', val: '+4', formula: 'CaSiO₃', name: '硅酸钙', note: '玻璃、水泥的主要成分之一。' }
      ],
      links: [
        { from: 'si_si', to: 'si_sio2', cond: 'O₂，Δ', eq: 'Si + O₂ =Δ= SiO₂' },
        { from: 'si_si', to: 'si_na2sio3', cond: 'NaOH 溶液 + H₂O', eq: 'Si + 2NaOH + H₂O = Na₂SiO₃ + 2H₂↑' },
        { from: 'si_sio2', to: 'si_si', cond: 'C，高温', eq: 'SiO₂ + 2C =高温= Si + 2CO↑' },
        { from: 'si_sio2', to: 'si_casio3', cond: 'CaO，高温', eq: 'SiO₂ + CaO =高温= CaSiO₃', note: '玻璃工业：SiO₂ + Na₂CO₃ =高温= Na₂SiO₃ + CO₂↑；SiO₂ + CaCO₃ =高温= CaSiO₃ + CO₂↑。' },
        { from: 'si_sio2', to: 'si_na2sio3', cond: 'NaOH 溶液', eq: 'SiO₂ + 2NaOH = Na₂SiO₃ + H₂O' },
        { from: 'si_na2sio3', to: 'si_h2sio3', cond: 'CO₂（少量）/ HCl', eq: 'Na₂SiO₃ + CO₂ + H₂O = H₂SiO₃↓ + Na₂CO₃', note: 'CO₂ 过量时生成 NaHCO₃：Na₂SiO₃ + 2CO₂ + 2H₂O = H₂SiO₃↓ + 2NaHCO₃；与盐酸反应：Na₂SiO₃ + 2HCl = H₂SiO₃↓ + 2NaCl。' },
        { from: 'si_h2sio3', to: 'si_sio2', cond: 'Δ', eq: 'H₂SiO₃ =Δ= SiO₂ + H₂O' },
        { from: 'si_h2sio3', to: 'si_na2sio3', cond: 'NaOH', eq: 'H₂SiO₃ + 2NaOH = Na₂SiO₃ + 2H₂O' }
      ]
    },

    /* ============================== 08 硫 S ============================== */
    {
      id: 's', z: 16, symbol: 'S', name: '硫',
      tagline: '变价非金属 · −2 ~ +6 价',
      valText: '−2、0、+4、+6',
      intro: '硫的常见价态为 −2、0、+4、+6。SO₂ 既有酸性氧化物通性，又具有还原性、弱氧化性和漂白性；浓硫酸的强氧化性、SO₂ 与 SO₃ 的转化以及 H₂S 的制取是高考高频考点。',
      tips: [
        'SO₂ 使品红溶液褪色（漂白性，加热后恢复红色）；使酸性 KMnO₄ 溶液、溴水褪色（还原性），二者原理不同。',
        '浓硫酸具有吸水性、脱水性和强氧化性；常温下使 Al、Fe 钝化，不能用浓硫酸干燥 H₂S、HI、HBr。',
        'SO₂ 与 CO₂ 都能使澄清石灰水变浑浊，不能用澄清石灰水鉴别二者，可用品红溶液鉴别。',
        'H₂S 与 SO₂ 反应生成 S（归中反应）：2H₂S + SO₂ = 3S + 2H₂O，氧化性：SO₂ > S；还原性：H₂S > SO₂。',
        'S 在空气中燃烧发出微弱的淡蓝色火焰，在纯氧中燃烧发出明亮的蓝紫色火焰；无论 O₂ 是否过量，产物都是 SO₂。'
      ],
      related: 'g0501',
      rows: ['+6', '+4', '0', '−2'],
      cats: ['氢化物', '单质', '氧化物', '酸', '盐'],
      points: [
        { id: 's_h2s', cat: '氢化物', val: '−2', formula: 'H₂S', name: '硫化氢', note: '无色有臭鸡蛋气味的有毒气体；水溶液为二元弱酸（氢硫酸）。' },
        { id: 's_fes', cat: '盐', val: '−2', formula: 'FeS', name: '硫化亚铁', note: '黑色固体；可用 FeS 与稀硫酸反应实验室制 H₂S。' },
        { id: 's_s', cat: '单质', val: '0', formula: 'S', name: '硫', note: '淡黄色固体，难溶于水，微溶于酒精，易溶于 CS₂；俗称硫黄。' },
        { id: 's_so2', cat: '氧化物', val: '+4', formula: 'SO₂', name: '二氧化硫', note: '无色有刺激性气味的有毒气体，易溶于水；可漂白品红溶液。' },
        { id: 's_so3', cat: '氧化物', val: '+6', formula: 'SO₃', name: '三氧化硫', note: '无色晶体，熔点较低；遇水放出大量热生成 H₂SO₄。' },
        { id: 's_h2so3', cat: '酸', val: '+4', formula: 'H₂SO₃', name: '亚硫酸', note: '二元弱酸，不稳定；具有还原性。' },
        { id: 's_h2so4', cat: '酸', val: '+6', formula: 'H₂SO₄', name: '硫酸', note: '二元强酸；浓硫酸具有吸水性、脱水性和强氧化性。' },
        { id: 's_na2so3', cat: '盐', val: '+4', formula: 'Na₂SO₃', name: '亚硫酸钠', note: '白色固体，有还原性；与较浓硫酸反应放出 SO₂。' },
        { id: 's_nahso3', cat: '盐', val: '+4', formula: 'NaHSO₃', name: '亚硫酸氢钠', note: '白色晶体；水溶液呈酸性，受热易分解生成 Na₂SO₃ 和 SO₂。' },
        { id: 's_na2so4', cat: '盐', val: '+6', formula: 'Na₂SO₄', name: '硫酸钠', note: '白色固体，易溶于水；芒硝为 Na₂SO₄·10H₂O。' }
      ],
      links: [
        { from: 's_h2s', to: 's_s', cond: 'O₂（不足），点燃', eq: '2H₂S + O₂(少量) =点燃= 2S + 2H₂O' },
        { from: 's_h2s', to: 's_so2', cond: 'O₂（足量），点燃', eq: '2H₂S + 3O₂(足量) =点燃= 2SO₂ + 2H₂O' },
        { from: 's_fes', to: 's_h2s', cond: '稀 H₂SO₄', eq: 'FeS + H₂SO₄(稀) = FeSO₄ + H₂S↑', note: '实验室常用 FeS 或 ZnS 与稀硫酸 / 稀盐酸反应制 H₂S。' },
        { from: 's_s', to: 's_so2', cond: 'O₂，点燃', eq: 'S + O₂ =点燃= SO₂' },
        { from: 's_so2', to: 's_s', cond: 'H₂S', eq: 'SO₂ + 2H₂S = 3S + 2H₂O', note: 'SO₂ 表现氧化性（归中反应），氧化性：SO₂ > S。' },
        { from: 's_so2', to: 's_so3', cond: 'O₂，催化剂，Δ', eq: '2SO₂ + O₂ ⇌ 2SO₃', note: '工业制硫酸的关键步骤，反应放热。' },
        { from: 's_so2', to: 's_h2so3', cond: 'H₂O', eq: 'SO₂ + H₂O ⇌ H₂SO₃', note: '常温下 1 体积水约溶解 40 体积 SO₂；H₂SO₃ 是中强酸。' },
        { from: 's_so2', to: 's_h2so4', cond: 'O₂ + H₂O', eq: '2SO₂ + O₂ + 2H₂O = 2H₂SO₄', note: 'SO₂ 也能被 H₂O₂、Cl₂ 等氧化：SO₂ + H₂O₂ = H₂SO₄；SO₂ + Cl₂ + 2H₂O = H₂SO₄ + 2HCl。' },
        { from: 's_so2', to: 's_na2so3', cond: 'NaOH（足量）', eq: 'SO₂ + 2NaOH = Na₂SO₃ + H₂O', note: 'SO₂ 少量时生成 Na₂SO₃；SO₂ 过量时生成 NaHSO₃。' },
        { from: 's_so2', to: 's_nahso3', cond: 'NaOH（少量）', eq: 'SO₂ + NaOH = NaHSO₃', note: 'NaOH 足量时生成 Na₂SO₃；SO₂ 过量时生成 NaHSO₃。' },
        { from: 's_so3', to: 's_h2so4', cond: 'H₂O', eq: 'SO₃ + H₂O = H₂SO₄', note: '工业上用 98.3% 的浓硫酸吸收 SO₃，防止形成酸雾。' },
        { from: 's_h2so3', to: 's_so2', cond: 'Δ', eq: 'H₂SO₃ =Δ= SO₂↑ + H₂O' },
        { from: 's_h2so3', to: 's_h2so4', cond: 'O₂', eq: '2H₂SO₃ + O₂ = 2H₂SO₄' },
        { from: 's_na2so3', to: 's_so2', cond: 'H₂SO₄', eq: 'Na₂SO₃ + H₂SO₄ = Na₂SO₄ + SO₂↑ + H₂O', note: '实验室用较浓硫酸（约 70%）与固体 Na₂SO₃ 反应制 SO₂。' },
        { from: 's_na2so3', to: 's_na2so4', cond: 'O₂', eq: '2Na₂SO₃ + O₂ = 2Na₂SO₄' },
        { from: 's_na2so3', to: 's_nahso3', cond: 'SO₂ + H₂O', eq: 'Na₂SO₃ + SO₂ + H₂O = 2NaHSO₃' },
        { from: 's_nahso3', to: 's_so2', cond: 'H₂SO₄', eq: '2NaHSO₃ + H₂SO₄ = Na₂SO₄ + 2SO₂↑ + 2H₂O', note: '与较浓硫酸反应放出 SO₂，可用于实验室制取 SO₂。' },
        { from: 's_nahso3', to: 's_na2so3', cond: 'Δ', eq: '2NaHSO₃ =Δ= Na₂SO₃ + SO₂↑ + H₂O' },
        { from: 's_h2so4', to: 's_so2', cond: 'Cu，Δ', eq: 'Cu + 2H₂SO₄(浓) =Δ= CuSO₄ + SO₂↑ + 2H₂O', note: '浓硫酸表现强氧化性和酸性；加热时也能与 C、S 等反应。' },
        { from: 's_h2so4', to: 's_na2so4', cond: 'NaOH', eq: 'H₂SO₄ + 2NaOH = Na₂SO₄ + 2H₂O' }
      ]
    },

    /* ============================== 09 氮 N ============================== */
    {
      id: 'n', z: 7, symbol: 'N', name: '氮',
      tagline: '变价非金属 · −3 ~ +5 价',
      valText: '−3、0、+2、+4、+5',
      intro: '氮的常见价态跨越 −3 到 +5，是高考价类二维图的核心元素之一。NH₃、N₂、NO、NO₂、HNO₃ 之间的转化构成“氮的转化链”，其中 NH₃ 的催化氧化、NO₂ 与水的反应和浓/稀硝酸与 Cu 的反应是高频考点。',
      tips: [
        '固氮：N₂ 与 O₂ 放电生成 NO（自然固氮）；工业合成氨 N₂ + 3H₂ ⇌ 2NH₃（高温、高压、催化剂）是最重要的人工固氮。',
        'NO 只能用排水法收集（能与 O₂ 反应且密度与空气接近）；NO₂ 用向上排空气法收集。',
        'NO₂ 与水反应生成 HNO₃ 和 NO：3NO₂ + H₂O = 2HNO₃ + NO；工业制硝酸尾气可用 NaOH 溶液吸收：NO + NO₂ + 2NaOH = 2NaNO₂ + H₂O。',
        'Cu 与浓、稀硝酸反应产物不同：浓硝酸生成 NO₂，稀硝酸生成 NO；浓硝酸见光或受热分解：4HNO₃ =光照= 4NO₂↑ + O₂↑ + 2H₂O，故应保存在棕色试剂瓶中。',
        'NH₄⁺ 的检验：加 NaOH 溶液并加热，产生能使湿润的红色石蕊试纸变蓝的气体（NH₃）。',
        '实验室也可用 NaNO₂ 与 NH₄Cl 共热制 N₂：NaNO₂ + NH₄Cl =Δ= NaCl + N₂↑ + 2H₂O。'
      ],
      related: 'g0502',
      rows: ['+5', '+4', '+2', '0', '−3'],
      cats: ['氢化物', '单质', '氧化物', '酸', '盐'],
      points: [
        { id: 'n_nh3', cat: '氢化物', val: '−3', formula: 'NH₃', name: '氨', note: '无色有刺激性气味的气体，极易溶于水；水溶液呈碱性。' },
        { id: 'n_nh4cl', cat: '盐', val: '−3', formula: 'NH₄Cl', name: '氯化铵', note: '白色晶体，易溶于水；受热分解，可用作氮肥。' },
        { id: 'n_nh4hco3', cat: '盐', val: '−3', formula: 'NH₄HCO₃', name: '碳酸氢铵', note: '白色晶体，受热易分解；常用氮肥。' },
        { id: 'n_n2', cat: '单质', val: '0', formula: 'N₂', name: '氮气', note: '空气的主要成分；常温下化学性质稳定，可作保护气。' },
        { id: 'n_no', cat: '氧化物', val: '+2', formula: 'NO', name: '一氧化氮', note: '无色无味难溶于水的气体；极易被 O₂ 氧化为 NO₂，只能用排水法收集。' },
        { id: 'n_no2', cat: '氧化物', val: '+4', formula: 'NO₂', name: '二氧化氮', note: '红棕色有刺激性气味的有毒气体；与水反应生成 HNO₃ 和 NO。' },
        { id: 'n_hno3', cat: '酸', val: '+5', formula: 'HNO₃', name: '硝酸', note: '一元强酸，具有强氧化性；浓硝酸见光或受热易分解。' },
        { id: 'n_nano3', cat: '盐', val: '+5', formula: 'NaNO₃', name: '硝酸钠', note: '白色固体，易溶于水；与浓硫酸微热可制 HNO₃。' }
      ],
      links: [
        { from: 'n_n2', to: 'n_nh3', cond: '高温、高压、催化剂', eq: 'N₂ + 3H₂ ⇌ 2NH₃', note: '工业合成氨，反应放热、可逆；按体积比 V(N₂)∶V(H₂) = 1∶3 投料。' },
        { from: 'n_n2', to: 'n_no', cond: 'O₂，放电或高温', eq: 'N₂ + O₂ =放电或高温= 2NO', note: '自然固氮；高能固氮，不能直接生成 NO₂。' },
        { from: 'n_nh3', to: 'n_no', cond: 'O₂，催化剂，Δ', eq: '4NH₃ + 5O₂ =催化剂,Δ= 4NO + 6H₂O', note: '氨的催化氧化，工业制硝酸的重要反应。' },
        { from: 'n_nh3', to: 'n_n2', cond: 'CuO，Δ', eq: '2NH₃ + 3CuO =Δ= N₂ + 3Cu + 3H₂O', note: 'NH₃ 表现还原性；在纯氧中燃烧：4NH₃ + 3O₂ =点燃= 2N₂ + 6H₂O；NH₃ 还能还原 NO/NO₂：4NH₃ + 6NO = 5N₂ + 6H₂O、8NH₃ + 6NO₂ = 7N₂ + 12H₂O；与 Cl₂ 反应：8NH₃ + 3Cl₂ = N₂ + 6NH₄Cl。' },
        { from: 'n_nh3', to: 'n_nh4cl', cond: 'HCl', eq: 'NH₃ + HCl = NH₄Cl', note: '浓氨水与浓盐酸接近产生白烟，可用于检验 NH₃ 或 HCl 气体。' },
        { from: 'n_nh3', to: 'n_nh4hco3', cond: 'CO₂（过量）+ H₂O', eq: 'NH₃ + CO₂ + H₂O = NH₄HCO₃', note: '氨水与少量 CO₂ 反应生成 (NH₄)₂CO₃，与过量 CO₂ 反应生成 NH₄HCO₃。' },
        { from: 'n_nh4cl', to: 'n_nh3', cond: 'Ca(OH)₂，Δ', eq: '2NH₄Cl + Ca(OH)₂ =Δ= CaCl₂ + 2NH₃↑ + 2H₂O', note: '实验室制 NH₃；也可加热浓氨水：NH₃·H₂O =Δ= NH₃↑ + H₂O。' },
        { from: 'n_nh4hco3', to: 'n_nh3', cond: 'Δ', eq: 'NH₄HCO₃ =Δ= NH₃↑ + CO₂↑ + H₂O' },
        { from: 'n_no', to: 'n_no2', cond: 'O₂', eq: '2NO + O₂ = 2NO₂', note: '无色气体变为红棕色，可用于检验 NO；NO₂ 有毒，尾气需用碱液吸收。' },
        { from: 'n_no2', to: 'n_hno3', cond: 'H₂O', eq: '3NO₂ + H₂O = 2HNO₃ + NO', note: '工业制硝酸的最后一步吸收反应；NO 可循环利用。' },
        { from: 'n_hno3', to: 'n_no', cond: 'Cu，Δ（稀）', eq: '3Cu + 8HNO₃(稀) = 3Cu(NO₃)₂ + 2NO↑ + 4H₂O', note: '稀硝酸表现强氧化性和酸性；铁过量时生成 Fe(NO₃)₂。' },
        { from: 'n_hno3', to: 'n_no2', cond: 'Cu，Δ（浓）', eq: 'Cu + 4HNO₃(浓) = Cu(NO₃)₂ + 2NO₂↑ + 2H₂O', note: '浓硝酸表现强氧化性和酸性；常温下使 Al、Fe 钝化。' },
        { from: 'n_hno3', to: 'n_nano3', cond: 'NaOH', eq: 'HNO₃ + NaOH = NaNO₃ + H₂O' },
        { from: 'n_nano3', to: 'n_hno3', cond: '浓 H₂SO₄，微热', eq: 'NaNO₃ + H₂SO₄(浓) =微热= NaHSO₄ + HNO₃↑', note: '实验室制 HNO₃；利用高沸点酸制低沸点酸，不能用 NaNO₃ 与浓盐酸。' }
      ]
    }
  ]
};