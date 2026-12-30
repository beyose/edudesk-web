/* ============================================================================
   EduDesk · 知识库（独立页面）· 高考有机官能团转化网络（思维导图）数据
   ----------------------------------------------------------------------------
   对外接口：window.KB_ORGANIC（纯数据对象，不执行任何逻辑）
   数据依据：人教版高中化学（2019 版）必修第二册、选择性必修 3《有机化学基础》
   字段契约：
     id / name / desc / source / related?
     groups[]：{ id, name, sub }
     nodes[]：
       id, name, badge（官能团简写）, formula（代表物 / 通式，SVG 芯片第二行）,
       group（∈ groups[].id）, pos:[col,row]（0–4 列 × 0–4 行，供 SVG 网格与簇背景定位）,
       intro（一句说明）, tips[]（关键提醒）, related?（关联 KB_SENIOR 知识点 id）
     links[]：
       from, to（nodes 中的 id）, kind（main 主链 / branch 支线）,
       cond（反应条件 / 试剂）, eq（化学方程式）, note?（现象、用途或并列反应）
     types[]：{ name, desc } 反应类型速查（右栏网络总览展示）
   约定：
     · 方程式统一“反应物 =条件= 生成物”；可逆反应用 ⇌；条件简写与页面数据一致。
     · 化学式使用 Unicode 上下标、↑ 等符号；同一元素内同一对 from→to 只保留一条 link。
     · 数据修改只改本文件；页面渲染代码不内嵌任何化学数值或方程式。
   ========================================================================== */
window.KB_ORGANIC = {
  id: 'organic',
  name: '有机官能团转化网络',
  desc: '以官能团为节点的高考有机转化网络：主链串联烃、卤代烃、醇、醛、羧酸与酯，支线覆盖炔烃、芳香族、酮、酚、含氮衍生物、糖类与氨基酸，并延伸到蛋白质与合成高分子。',
  source: '人教版高中化学（2019 版）必修第二册、选择性必修 3《有机化学基础》整理',
  related: 'g1003',
  types: [
    { name: '取代', desc: '烷烃光照卤代；卤代烃水解 / 氨解；苯及同系物卤代、硝化；酯化与酯 / 酰胺水解' },
    { name: '加成', desc: '烯烃 / 炔烃与 X₂、HX、H₂O、H₂；醛 / 酮与 H₂、HCN；苯环加氢' },
    { name: '消去', desc: '卤代烃（NaOH 醇溶液，Δ）；醇（浓 H₂SO₄，170℃）' },
    { name: '氧化', desc: '烯 / 炔 / 苯同系物侧链被酸性 KMnO₄ 氧化；醇→醛 / 酮；醛→酸；银镜 / 新制 Cu(OH)₂' },
    { name: '还原', desc: '烯 / 炔 / 苯环加氢；醛 / 酮加氢还原为醇' },
    { name: '聚合', desc: '烯烃加聚；氨基酸缩合、二元酸与二元醇缩聚生成高分子' }
  ],
  groups: [
    { id: 'hc', name: '烃类', sub: '烷烃 · 烯烃 · 炔烃 · 芳香烃' },
    { id: 'halo', name: '卤代烃', sub: '取代 / 消去枢纽' },
    { id: 'ox', name: '含氧衍生物', sub: '酚 · 醇 · 酮 · 醛 · 羧酸' },
    { id: 'nx', name: '羧酸衍生物 · 含氮', sub: '酯 · 酰胺 · 胺' },
    { id: 'bio', name: '生物有机 · 合成高分子', sub: '葡萄糖 · 氨基酸 · 蛋白质 · 高分子' }
  ],
  nodes: [
    {
      id: 'alkane', name: '烷烃', badge: 'C—C', formula: 'CH₄ / R—H',
      group: 'hc', pos: [0, 1], related: 'g1002',
      intro: '饱和链烃，通式 CₙH₂ₙ₊₂；碳原子间均为碳碳单键，是光照取代与裂解反应的起点。',
      tips: [
        '甲烷为正四面体结构；光照下与 Cl₂ 发生自由基取代，产物为多种氯代甲烷的混合物。',
        '烷烃化学性质较稳定，能燃烧；高温下可裂解为短链烷烃与烯烃。',
        '烷烃不能使溴水或酸性 KMnO₄ 溶液褪色。'
      ]
    },
    {
      id: 'alkene', name: '烯烃', badge: 'C=C', formula: 'CH₂=CH₂',
      group: 'hc', pos: [0, 2], related: 'g1002',
      intro: '含碳碳双键的不饱和链烃，通式 CₙH₂ₙ（单烯烃）；加成、加聚与氧化反应是核心考点。',
      tips: [
        '碳碳双键由一个 σ 键和一个 π 键构成，π 键易断裂，因此易发生加成反应。',
        '使溴水或溴的四氯化碳溶液褪色（加成）；使酸性 KMnO₄ 溶液褪色（氧化），二者褪色原理不同。',
        '乙烯可发生加聚生成聚乙烯，也可作植物生长调节剂；工业上可用乙烯制乙醇、乙醛。'
      ]
    },
    {
      id: 'alkyne', name: '炔烃', badge: 'C≡C', formula: 'CH≡CH',
      group: 'hc', pos: [0, 3], related: 'g1002',
      intro: '含碳碳三键的不饱和链烃，通式 CₙH₂ₙ₋₂（单炔烃）；乙炔是代表性物质。',
      tips: [
        '碳碳三键易发生加成；与足量 H₂ 加成生成烷烃，按 1∶1 加成可生成烯烃。',
        '乙炔与水加成生成乙醛（烯醇式重排）；乙炔能使溴水和酸性 KMnO₄ 溶液褪色。',
        '实验室制乙炔：CaC₂ + 2H₂O = Ca(OH)₂ + CH≡CH↑；电石含杂质，常产生 H₂S、PH₃ 等气体。'
      ]
    },
    {
      id: 'arene', name: '芳香烃', badge: 'Ar', formula: '苯 / 甲苯',
      group: 'hc', pos: [0, 0], related: 'g1002',
      intro: '含苯环的烃类。苯环中 6 个碳碳键完全相同，介于碳碳单键与双键之间，易取代、难加成。',
      tips: [
        '苯的溴代需液溴和 FeBr₃ 催化，不能用溴水；硝化需浓硝酸和浓硫酸，水浴加热。',
        '甲苯侧链可被酸性 KMnO₄ 溶液或 O₂ 氧化为苯甲酸，但苯不能被酸性 KMnO₄ 氧化。',
        '苯及其同系物不能使溴水因发生化学反应而褪色，但可萃取溴水中的溴。'
      ]
    },
    {
      id: 'halo', name: '卤代烃', badge: '—X', formula: 'CH₃CH₂Br',
      group: 'halo', pos: [1, 1], related: 'g1003',
      intro: '烃分子中的一个或多个氢原子被卤素原子取代后的产物，是烃与醇、烯烃、胺之间相互转化的枢纽。',
      tips: [
        '取代（水解）：卤代烃与 NaOH 水溶液共热生成醇；消去：与 NaOH 醇溶液共热生成烯烃。',
        '检验卤素原子：加 NaOH 水溶液共热后，先加稀硝酸酸化，再加 AgNO₃ 溶液观察沉淀颜色。',
        '卤代芳烃（如溴苯）水解较难；苯酚工业制法常用氯苯高温高压水解或异丙苯法。'
      ]
    },
    {
      id: 'alcohol', name: '醇', badge: '—OH', formula: 'CH₃CH₂OH',
      group: 'ox', pos: [2, 2], related: 'g1003',
      intro: '羟基与饱和碳原子相连的化合物，是卤代烃、醛、酮、羧酸、酯之间转化的中心节点。',
      tips: [
        '醇能发生取代、消去、催化氧化和酯化；乙醇与金属钠反应比水与钠反应缓和。',
        '伯醇催化氧化生成醛，仲醇催化氧化生成酮，叔醇不能发生催化氧化。',
        '乙醇与浓硫酸共热：170℃ 主产物为乙烯，140℃ 主要生成乙醚。'
      ]
    },
    {
      id: 'phenol', name: '酚', badge: 'Ar—OH', formula: 'C₆H₅OH',
      group: 'ox', pos: [2, 0], related: 'g1003',
      intro: '羟基直接连在苯环上的化合物，代表物为苯酚。酚羟基使苯环邻、对位活化，也具有一定的弱酸性。',
      tips: [
        '苯酚酸性弱于 H₂CO₃、强于 HCO₃⁻：C₆H₅ONa + CO₂ + H₂O = C₆H₅OH + NaHCO₃。',
        '苯酚遇 FeCl₃ 溶液显紫色；与浓溴水反应生成 2,4,6-三溴苯酚白色沉淀。',
        '酚羟基也能发生酯化；苯酚与羧酸直接酯化较难，常与乙酸酐反应生成乙酸苯酯。'
      ]
    },
    {
      id: 'aldehyde', name: '醛', badge: '—CHO', formula: 'CH₃CHO',
      group: 'ox', pos: [3, 2], related: 'g1003',
      intro: '含醛基（—CHO）的化合物；醛基既有氧化性（可被 H₂ 还原为醇），又有还原性（可被氧化为羧酸）。',
      tips: [
        '检验醛基：新制 Cu(OH)₂ 悬浊液加热生成砖红色 Cu₂O 沉淀；银氨溶液水浴加热生成银镜。',
        '醛与 H₂ 加成生成伯醇；醛被 O₂、酸性 KMnO₄、新制 Cu(OH)₂、银氨溶液氧化均生成羧酸。',
        '甲醛与足量银氨溶液：HCHO + 4Ag(NH₃)₂OH =水浴,Δ= (NH₄)₂CO₃ + 4Ag↓ + 6NH₃ + 2H₂O。'
      ]
    },
    {
      id: 'ketone', name: '酮', badge: 'C=O', formula: 'CH₃COCH₃',
      group: 'ox', pos: [2, 3], related: 'g1003',
      intro: '羰基与两个烃基相连的化合物，代表物为丙酮。酮不能发生银镜反应，也不能被新制 Cu(OH)₂ 氧化。',
      tips: [
        '酮与 H₂ 加氢还原生成仲醇；仲醇催化氧化生成酮。',
        '丙酮是常见有机溶剂，可与 HCN 发生加成反应。',
        '羰基中碳氧双键的加成反应可与醛类比，但酮不能被弱氧化剂氧化。'
      ]
    },
    {
      id: 'acid', name: '羧酸', badge: '—COOH', formula: 'CH₃COOH',
      group: 'ox', pos: [3, 1], related: 'g1003',
      intro: '含羧基（—COOH）的化合物，具有酸性，能与醇酯化、与氨或胺成酰胺。',
      tips: [
        '酯化反应：酸脱羟基、醇脱氢，浓硫酸作催化剂和吸水剂；反应可逆。',
        '羧酸与氨先发生中和生成铵盐，再受热脱水生成酰胺。',
        '甲酸既含羧基又含醛基，能发生银镜反应；乙酸中除去乙酸乙酯常用饱和 Na₂CO₃ 溶液。'
      ]
    },
    {
      id: 'ester', name: '酯', badge: '—COO—', formula: 'CH₃COOC₂H₅',
      group: 'nx', pos: [4, 1], related: 'g1003',
      intro: '羧酸与醇（或酚）发生酯化反应生成的化合物，官能团为酯基（—COO—）。',
      tips: [
        '低级酯通常有芳香气味、难溶于水；乙酸乙酯可用饱和 Na₂CO₃ 溶液收集并除杂。',
        '酸性水解可逆，生成羧酸和醇；碱性水解不可逆，生成羧酸盐和醇。',
        '油脂是高级脂肪酸与甘油形成的酯，碱性水解称为皂化反应。'
      ]
    },
    {
      id: 'amide', name: '酰胺', badge: '—CONH₂', formula: 'CH₃CONH₂',
      group: 'nx', pos: [4, 2], related: 'g1003',
      intro: '羧酸中的羟基被氨基（或取代氨基）取代后的产物，官能团为酰胺基；肽键（—CONH—）也属于酰胺键。',
      tips: [
        '酰胺在酸性或碱性条件下均可水解：酸性生成羧酸和铵盐，碱性生成羧酸盐和氨。',
        '酰胺可由羧酸与氨（或胺）受热脱水制得，也可由酰氯与胺反应制得。',
        '肽键水解原理与酰胺水解相同；蛋白质水解最终产物为氨基酸。'
      ]
    },
    {
      id: 'amine', name: '胺', badge: '—NH₂', formula: 'CH₃CH₂NH₂',
      group: 'nx', pos: [4, 3], related: 'g1003',
      intro: '烃基取代氨分子中的氢原子形成的化合物，官能团为氨基（—NH₂）；胺具有碱性。',
      tips: [
        '胺能与酸反应生成铵盐；苯胺是弱碱性物质，易被空气氧化。',
        '卤代烃与过量 NH₃ 共热可生成伯胺；胺与羧酸受热脱水可生成酰胺。',
        '含氮有机物燃烧时需注意氮氧化物尾气处理；尿素 CO(NH₂)₂ 是重要的酰胺类氮肥。'
      ]
    },
    {
      id: 'glucose', name: '葡萄糖', badge: '—CHO', formula: 'C₆H₁₂O₆',
      group: 'bio', pos: [0, 4], related: 'g1004',
      intro: '多羟基醛，分子中含 1 个醛基和 5 个羟基，是重要的还原糖，也是淀粉、纤维素水解的最终产物。',
      tips: [
        '属于还原糖：能发生银镜反应，与新制 Cu(OH)₂ 悬浊液共热生成砖红色 Cu₂O 沉淀。',
        '与果糖互为同分异构体；淀粉、纤维素水解最终均生成葡萄糖，淀粉遇碘变蓝。',
        '在酒化酶作用下发酵生成乙醇和 CO₂；葡萄糖在人体内氧化提供能量。'
      ]
    },
    {
      id: 'amino', name: '氨基酸', badge: '两性', formula: 'H₂NCH₂COOH',
      group: 'bio', pos: [1, 4], related: 'g1004',
      intro: '分子中同时含氨基（—NH₂）和羧基（—COOH）的化合物，具有两性，是构成蛋白质的基本单元。',
      tips: [
        '氨基显碱性、羧基显酸性，氨基酸既可发生酸式电离也可发生碱式电离，主要以两性离子存在。',
        '氨基酸分子间脱水形成肽键（—CO—NH—，属于酰胺键）；多个氨基酸缩合形成多肽，再盘曲形成蛋白质。',
        '天然氨基酸主要是 α-氨基酸；蛋白质水解最终产物为 α-氨基酸。'
      ]
    },
    {
      id: 'protein', name: '蛋白质', badge: '肽键', formula: '多肽 / 酶',
      group: 'bio', pos: [2, 4], related: 'g1004',
      intro: '由氨基酸通过肽键（—CO—NH—）连接形成的高分子，是细胞和生命活动的主要承担者。',
      tips: [
        '盐析：加入轻金属盐（如 (NH₄)₂SO₄）使蛋白质析出，可逆，不改变活性，可用于分离提纯。',
        '变性：强酸、强碱、重金属盐、加热、紫外线等使蛋白质失活，不可逆。',
        '颜色反应：灼烧有烧焦羽毛气味；遇浓硝酸变黄；肽键水解原理与酰胺水解相同。'
      ]
    },
    {
      id: 'polymer', name: '合成高分子', badge: '聚合', formula: '聚乙烯 / 聚酯',
      group: 'bio', pos: [3, 4], related: 'g1004',
      intro: '由小分子单体通过加聚或缩聚反应形成的高分子化合物；高考重点考查单体、链节与聚合类型判断。',
      tips: [
        '加聚：单体含碳碳双键，链节组成与单体相同，产物只有高分子（如乙烯→聚乙烯）。',
        '缩聚：单体通常含两个以上可反应官能团，聚合同时脱去小分子（如氨基酸缩合、二元酸与二元醇成聚酯）。',
        '高分子均为混合物，无固定熔点；白色污染与可降解高分子是热点。'
      ]
    }
  ],
  links: [
    /* ---------- 烷烃 / 烯烃 / 炔烃 ---------- */
    { from: 'alkane', to: 'alkene', kind: 'branch', cond: '催化剂，Δ', eq: 'C₁₆H₃₄ =催化剂,Δ= C₈H₁₈ + C₈H₁₆', note: '烷烃裂解可生成短链烯烃；石油裂解是乙烯等的基本来源。' },
    { from: 'alkene', to: 'alkane', kind: 'branch', cond: 'H₂，催化剂，Δ', eq: 'CH₂=CH₂ + H₂ =催化剂,Δ= CH₃CH₃', note: '烯烃与 H₂ 发生加成（还原）反应生成烷烃。' },
    { from: 'alkyne', to: 'alkene', kind: 'branch', cond: 'H₂，催化剂，Δ（1∶1）', eq: 'CH≡CH + H₂ =催化剂,Δ= CH₂=CH₂', note: '控制 H₂ 用量为 1∶1 时停留在烯烃；足量 H₂ 则生成乙烷。' },
    { from: 'alkyne', to: 'aldehyde', kind: 'branch', cond: 'H₂O，催化剂，Δ', eq: 'CH≡CH + H₂O =催化剂,Δ= CH₃CHO', note: '乙炔与水加成先生成烯醇式中间体，再重排为乙醛。' },

    /* ---------- 卤代烃枢纽 ---------- */
    { from: 'alkane', to: 'halo', kind: 'main', cond: 'Cl₂，光照', eq: 'CH₄ + Cl₂ =光照= CH₃Cl + HCl', note: '烷烃光照取代；产物为多种氯代甲烷的混合物，制纯净卤代烃常用烯烃加成。' },
    { from: 'alkene', to: 'halo', kind: 'main', cond: 'HBr，催化剂', eq: 'CH₂=CH₂ + HBr =催化剂= CH₃CH₂Br', note: '与 X₂ 加成生成邻二卤代烃：CH₂=CH₂ + Br₂ = CH₂BrCH₂Br。' },
    { from: 'halo', to: 'alkene', kind: 'branch', cond: 'NaOH 乙醇溶液，Δ', eq: 'CH₃CH₂Br + NaOH =乙醇,Δ= CH₂=CH₂↑ + NaBr + H₂O', note: '消去反应：卤代烃在强碱的醇溶液中脱去 HX。' },
    { from: 'halo', to: 'alcohol', kind: 'main', cond: 'NaOH 水溶液，Δ', eq: 'CH₃CH₂Br + NaOH =水,Δ= CH₃CH₂OH + NaBr', note: '取代（水解）反应：卤代烃在强碱水溶液中生成醇。' },
    { from: 'alcohol', to: 'halo', kind: 'branch', cond: 'HBr，Δ', eq: 'CH₃CH₂OH + HBr =Δ= CH₃CH₂Br + H₂O', note: '醇羟基被卤素原子取代，是制备卤代烃的方法之一。' },

    /* ---------- 醇 / 醛 / 羧酸 / 酯主链 ---------- */
    { from: 'alcohol', to: 'alkene', kind: 'branch', cond: '浓 H₂SO₄，170℃', eq: 'CH₃CH₂OH =浓硫酸,170℃= CH₂=CH₂↑ + H₂O', note: '消去反应；140℃ 时主要生成乙醚。' },
    { from: 'alkene', to: 'alcohol', kind: 'branch', cond: 'H₂O，催化剂，Δ、加压', eq: 'CH₂=CH₂ + H₂O =催化剂,Δ,加压= CH₃CH₂OH', note: '乙烯水化制乙醇，工业上又称间接水合法或直接水合法路线。' },
    { from: 'alcohol', to: 'aldehyde', kind: 'main', cond: 'O₂，Cu/Ag，Δ', eq: '2CH₃CH₂OH + O₂ =Cu/Ag,Δ= 2CH₃CHO + 2H₂O', note: '伯醇催化氧化生成醛；醛可继续被氧化为羧酸。' },
    { from: 'aldehyde', to: 'alcohol', kind: 'branch', cond: 'H₂，催化剂，Δ', eq: 'CH₃CHO + H₂ =催化剂,Δ= CH₃CH₂OH', note: '醛基加氢还原生成伯醇；实验室也可用新制 Cu(OH)₂ 或银氨溶液氧化醛基。' },
    { from: 'aldehyde', to: 'acid', kind: 'main', cond: 'O₂，催化剂，Δ', eq: '2CH₃CHO + O₂ =催化剂,Δ= 2CH₃COOH', note: '醛被氧化生成羧酸；新制 Cu(OH)₂ 检验时生成砖红色 Cu₂O 沉淀。' },
    { from: 'alkene', to: 'aldehyde', kind: 'branch', cond: 'O₂，催化剂，Δ', eq: '2CH₂=CH₂ + O₂ =催化剂,Δ= 2CH₃CHO', note: '工业上可由乙烯催化氧化制乙醛；实验室常用乙醇催化氧化。' },
    { from: 'acid', to: 'ester', kind: 'main', cond: '浓 H₂SO₄，Δ', eq: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O', note: '酯化反应：酸脱羟基、醇脱氢，浓硫酸作催化剂和吸水剂。' },
    { from: 'ester', to: 'acid', kind: 'branch', cond: '稀 H₂SO₄，Δ', eq: 'CH₃COOC₂H₅ + H₂O ⇌ CH₃COOH + C₂H₅OH', note: '酸性条件下酯水解可逆，生成羧酸和醇。' },
    { from: 'ester', to: 'alcohol', kind: 'branch', cond: 'NaOH，Δ', eq: 'CH₃COOC₂H₅ + NaOH =Δ= CH₃COONa + C₂H₅OH', note: '碱性条件下酯水解完全，生成羧酸盐和醇；油脂皂化也属于此类反应。' },

    /* ---------- 醇 / 酮支线 ---------- */
    { from: 'alcohol', to: 'ketone', kind: 'branch', cond: 'O₂，Cu，Δ（仲醇）', eq: '2CH₃CH(OH)CH₃ + O₂ =Cu,Δ= 2CH₃COCH₃ + 2H₂O', note: '仲醇催化氧化生成酮；叔醇不能发生催化氧化。' },
    { from: 'ketone', to: 'alcohol', kind: 'branch', cond: 'H₂，催化剂，Δ', eq: 'CH₃COCH₃ + H₂ =催化剂,Δ= CH₃CH(OH)CH₃', note: '酮加氢还原生成仲醇。' },

    /* ---------- 芳香族支线 ---------- */
    { from: 'arene', to: 'halo', kind: 'branch', cond: '液 Br₂，FeBr₃', eq: 'C₆H₆ + Br₂ =FeBr₃= C₆H₅Br + HBr', note: '苯环上的取代反应；溴苯为无色液体，密度大于水，难溶于水。' },
    { from: 'halo', to: 'phenol', kind: 'branch', cond: 'NaOH，高温高压，再酸化', eq: 'C₆H₅Cl + 2NaOH =高温、高压= C₆H₅ONa + NaCl + H₂O', note: '再酸化：C₆H₅ONa + HCl = C₆H₅OH + NaCl。工业上也常用异丙苯法制苯酚。' },
    { from: 'arene', to: 'acid', kind: 'branch', cond: 'O₂，催化剂，Δ', eq: '2C₆H₅CH₃ + 3O₂ =催化剂,Δ= 2C₆H₅COOH + 2H₂O', note: '甲苯侧链被氧化为羧基；酸性 KMnO₄ 溶液也能把甲苯氧化为苯甲酸。' },
    { from: 'phenol', to: 'ester', kind: 'branch', cond: '乙酸酐，Δ', eq: '(CH₃CO)₂O + C₆H₅OH =Δ= CH₃COOC₆H₅ + CH₃COOH', note: '酚羟基也能发生酯化；苯酚与羧酸直接酯化较难，常选用乙酸酐。' },

    /* ---------- 含氮衍生物支线 ---------- */
    { from: 'halo', to: 'amine', kind: 'branch', cond: 'NH₃（过量），Δ', eq: 'CH₃CH₂Br + 2NH₃ =Δ= CH₃CH₂NH₂ + NH₄Br', note: '卤代烃氨解生成伯胺；NH₃ 过量可减少仲胺、叔胺的生成。' },
    { from: 'acid', to: 'amide', kind: 'branch', cond: 'NH₃，Δ', eq: 'CH₃COOH + NH₃ =Δ= CH₃CONH₂ + H₂O', note: '羧酸与氨先中和生成乙酸铵，再受热脱水生成乙酰胺。' },
    { from: 'amide', to: 'acid', kind: 'branch', cond: '稀 H₂SO₄，Δ', eq: 'CH₃CONH₂ + H₂O =稀硫酸,Δ= CH₃COOH + NH₃↑', note: '碱性水解：CH₃CONH₂ + NaOH =Δ= CH₃COONa + NH₃↑；肽键水解原理相同。' },
    { from: 'amine', to: 'amide', kind: 'branch', cond: '羧酸，Δ', eq: 'CH₃COOH + CH₃NH₂ =Δ= CH₃CONHCH₃ + H₂O', note: '胺与羧酸受热脱水生成酰胺（N-甲基乙酰胺）；胺与酸成盐则生成铵盐。' },

    /* ---------- 糖类 / 氨基酸 / 蛋白质 / 高分子拓展 ---------- */
    { from: 'glucose', to: 'alcohol', kind: 'branch', cond: '酒化酶', eq: 'C₆H₁₂O₆ =酒化酶= 2C₂H₅OH + 2CO₂↑', note: '葡萄糖发酵生成乙醇和 CO₂，属于分解反应，不是水解反应。' },
    { from: 'alkene', to: 'polymer', kind: 'branch', cond: '催化剂，Δ', eq: 'nCH₂=CH₂ =催化剂= [—CH₂—CH₂—]ₙ', note: '加聚反应：单体含碳碳双键，产物只有高分子；聚乙烯为混合物，无固定熔点。' },
    { from: 'amino', to: 'protein', kind: 'branch', cond: '缩聚（脱水）', eq: 'nH₂NCH₂COOH =催化剂,Δ= H[—NHCH₂CO—]ₙOH + (n−1)H₂O', note: '氨基酸分子间脱去水形成肽键 —CO—NH—，属于缩聚反应；肽键也是酰胺键。' },
    { from: 'protein', to: 'amino', kind: 'branch', cond: '酸 / 碱或酶，Δ', eq: 'H[—NHCH₂CO—]ₙOH + (n−1)H₂O =酸或酶,Δ= nH₂NCH₂COOH', note: '蛋白质在酸、碱或酶催化下最终水解为氨基酸；盐析可逆，变性不可逆。' }
  ]
};