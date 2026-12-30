window.MOL_DATA = {
  "groups": [
    {
      "id": "vp2",
      "name": "2 对：直线形"
    },
    {
      "id": "vp3",
      "name": "3 对：平面三角形"
    },
    {
      "id": "vp4",
      "name": "4 对：四面体形"
    },
    {
      "id": "ions",
      "name": "离子（拓展）"
    },
    {
      "id": "vp56",
      "name": "5、6 对（拓展）"
    }
  ],
  "molecules": [
    {
      "id": "becl2",
      "formula": "BeCl₂",
      "name": "氯化铍",
      "group": "vp2",
      "center": "Be",
      "ligands": [
        "Cl",
        "Cl"
      ],
      "lonePairs": 0,
      "vp": 2,
      "vsepr": "直线形",
      "shape": "直线形",
      "hybrid": "sp",
      "angle": "180°",
      "polar": "非极性",
      "note": "2 个 σ 键、无孤对，价层电子对直接排成直线。"
    },
    {
      "id": "co2",
      "formula": "CO₂",
      "name": "二氧化碳",
      "group": "vp2",
      "center": "C",
      "ligands": [
        "O",
        "O"
      ],
      "lonePairs": 0,
      "vp": 2,
      "doubleBonds": [
        0,
        1
      ],
      "vsepr": "直线形",
      "shape": "直线形",
      "hybrid": "sp",
      "angle": "180°",
      "polar": "非极性",
      "note": "两个 C=O 双键，π 电子不计入价层电子对，仍按 2 对处理。"
    },
    {
      "id": "hcn",
      "formula": "HCN",
      "name": "氰化氢",
      "group": "vp2",
      "center": "C",
      "ligands": [
        "H",
        "N"
      ],
      "lonePairs": 0,
      "vp": 2,
      "tripleBonds": [
        1
      ],
      "vsepr": "直线形",
      "shape": "直线形",
      "hybrid": "sp",
      "angle": "180°",
      "polar": "极性",
      "note": "C≡N 三键含 2 个 π 键；分子虽直线形，但两端原子不同，正负电中心不重合。"
    },
    {
      "id": "bf3",
      "formula": "BF₃",
      "name": "三氟化硼",
      "group": "vp3",
      "center": "B",
      "ligands": [
        "F",
        "F",
        "F"
      ],
      "lonePairs": 0,
      "vp": 3,
      "vsepr": "平面三角形",
      "shape": "平面三角形",
      "hybrid": "sp²",
      "angle": "120°",
      "polar": "非极性",
      "note": "3 个 σ 键、无孤对，三个 F 在同一平面互成 120°。"
    },
    {
      "id": "so3",
      "formula": "SO₃",
      "name": "三氧化硫",
      "group": "vp3",
      "center": "S",
      "ligands": [
        "O",
        "O",
        "O"
      ],
      "lonePairs": 0,
      "vp": 3,
      "vsepr": "平面三角形",
      "shape": "平面三角形",
      "hybrid": "sp²",
      "angle": "120°",
      "polar": "非极性",
      "note": "S 的 3 个 σ 键电子对，无孤对；存在离域 π 键，本模型统一画单键。"
    },
    {
      "id": "hcho",
      "formula": "HCHO",
      "name": "甲醛",
      "group": "vp3",
      "center": "C",
      "ligands": [
        "H",
        "H",
        "O"
      ],
      "lonePairs": 0,
      "vp": 3,
      "doubleBonds": [
        2
      ],
      "vsepr": "平面三角形",
      "shape": "平面三角形",
      "hybrid": "sp²",
      "angle": "约 120°",
      "polar": "极性",
      "note": "C=O 的 π 电子不计入，C 周围 3 个 σ 键电子对呈平面三角形。",
      "angles": [
        [
          0,
          1,
          "116.5°"
        ],
        [
          0,
          2,
          "121.8°"
        ]
      ]
    },
    {
      "id": "so2",
      "formula": "SO₂",
      "name": "二氧化硫",
      "group": "vp3",
      "center": "S",
      "ligands": [
        "O",
        "O"
      ],
      "lonePairs": 1,
      "vp": 3,
      "doubleBonds": [
        0,
        1
      ],
      "vsepr": "平面三角形",
      "shape": "V 形",
      "hybrid": "sp²",
      "angle": "约 119°",
      "polar": "极性",
      "note": "S 上有 1 对孤对，VSEPR 模型是平面三角形，略去孤对后分子呈 V 形，键角接近 120°。"
    },
    {
      "id": "ch4",
      "formula": "CH₄",
      "name": "甲烷",
      "group": "vp4",
      "center": "C",
      "ligands": [
        "H",
        "H",
        "H",
        "H"
      ],
      "lonePairs": 0,
      "vp": 4,
      "vsepr": "正四面体形",
      "shape": "正四面体形",
      "hybrid": "sp³",
      "angle": "109°28′",
      "polar": "非极性",
      "note": "4 个 σ 键、无孤对，四个 H 构成正四面体。"
    },
    {
      "id": "ccl4",
      "formula": "CCl₄",
      "name": "四氯化碳",
      "group": "vp4",
      "center": "C",
      "ligands": [
        "Cl",
        "Cl",
        "Cl",
        "Cl"
      ],
      "lonePairs": 0,
      "vp": 4,
      "vsepr": "正四面体形",
      "shape": "正四面体形",
      "hybrid": "sp³",
      "angle": "109°28′",
      "polar": "非极性",
      "note": "与 CH₄ 同构型，C–Cl 键更长，空间结构仍为正四面体。"
    },
    {
      "id": "nh4",
      "formula": "NH₄⁺",
      "name": "铵根离子",
      "group": "vp4",
      "center": "N",
      "ligands": [
        "H",
        "H",
        "H",
        "H"
      ],
      "lonePairs": 0,
      "vp": 4,
      "vsepr": "正四面体形",
      "shape": "正四面体形",
      "hybrid": "sp³",
      "angle": "109°28′",
      "polar": "—",
      "note": "N 的 5 个价电子减去 1 个正电荷后为 4，恰好形成 4 个 σ 键、无孤对。"
    },
    {
      "id": "nh3",
      "formula": "NH₃",
      "name": "氨",
      "group": "vp4",
      "center": "N",
      "ligands": [
        "H",
        "H",
        "H"
      ],
      "lonePairs": 1,
      "vp": 4,
      "vsepr": "四面体形",
      "shape": "三角锥形",
      "hybrid": "sp³",
      "angle": "107°",
      "polar": "极性",
      "note": "1 对孤对占据四面体的一个顶点，略去后分子呈三角锥形；孤对排斥更大，键角比 109°28′ 小。"
    },
    {
      "id": "h3o",
      "formula": "H₃O⁺",
      "name": "水合氢离子",
      "group": "vp4",
      "center": "O",
      "ligands": [
        "H",
        "H",
        "H"
      ],
      "lonePairs": 1,
      "vp": 4,
      "vsepr": "四面体形",
      "shape": "三角锥形",
      "hybrid": "sp³",
      "angle": "约 113°",
      "polar": "—",
      "note": "与 NH₃ 等电子体，同为三角锥形；键角随环境略有变化，此处只作示意。"
    },
    {
      "id": "pcl3",
      "formula": "PCl₃",
      "name": "三氯化磷",
      "group": "vp4",
      "center": "P",
      "ligands": [
        "Cl",
        "Cl",
        "Cl"
      ],
      "lonePairs": 1,
      "vp": 4,
      "vsepr": "四面体形",
      "shape": "三角锥形",
      "hybrid": "sp³",
      "angle": "约 100°",
      "polar": "极性",
      "note": "P 上的孤对对成键电子对排斥更强（孤对权重 2.4），键角压到约 100°，比 NH₃ 的 107° 更小。",
      "lw": 2.4
    },
    {
      "id": "h2o",
      "formula": "H₂O",
      "name": "水",
      "group": "vp4",
      "center": "O",
      "ligands": [
        "H",
        "H"
      ],
      "lonePairs": 2,
      "vp": 4,
      "vsepr": "四面体形",
      "shape": "V 形",
      "hybrid": "sp³",
      "angle": "105°",
      "polar": "极性",
      "note": "2 对孤对占据四面体的两个顶点，略去后分子呈 V 形；两对孤对排斥最强，键角最小。"
    },
    {
      "id": "pcl5",
      "formula": "PCl₅",
      "name": "五氯化磷",
      "group": "vp56",
      "center": "P",
      "ligands": [
        "Cl",
        "Cl",
        "Cl",
        "Cl",
        "Cl"
      ],
      "lonePairs": 0,
      "vp": 5,
      "vsepr": "三角双锥形",
      "shape": "三角双锥形",
      "hybrid": "sp³d",
      "angle": "90° / 120°",
      "polar": "非极性",
      "note": "5 对电子对排成三角双锥：3 个赤道方向互成 120°，2 个轴向与之垂直。属拓展内容。",
      "angles": [
        [
          0,
          2,
          "90°"
        ],
        [
          2,
          3,
          "120°"
        ]
      ]
    },
    {
      "id": "sf6",
      "formula": "SF₆",
      "name": "六氟化硫",
      "group": "vp56",
      "center": "S",
      "ligands": [
        "F",
        "F",
        "F",
        "F",
        "F",
        "F"
      ],
      "lonePairs": 0,
      "vp": 6,
      "vsepr": "正八面体形",
      "shape": "正八面体形",
      "hybrid": "sp³d²",
      "angle": "90°",
      "polar": "非极性",
      "note": "6 对电子对指向八面体的 6 个顶点，相邻夹角均为 90°。属拓展内容。"
    },
    {
      "id": "co3",
      "formula": "CO₃²⁻",
      "name": "碳酸根",
      "group": "ions",
      "center": "C",
      "ligands": [
        "O",
        "O",
        "O"
      ],
      "lonePairs": 0,
      "vp": 3,
      "doubleBonds": [
        0
      ],
      "vsepr": "平面三角形",
      "shape": "平面三角形",
      "hybrid": "sp²",
      "angle": "120°",
      "polar": "非极性",
      "note": "C 的价层电子对数为 3（4 个价电子 + 2 个负电荷 = 6，即 3 对），全部用于成键，无孤对；4 个原子共平面、键角 120°。三个 C–O 键完全等同，实际存在离域 π 键（图中画一个双键示意）。"
    },
    {
      "id": "no3",
      "formula": "NO₃⁻",
      "name": "硝酸根",
      "group": "ions",
      "center": "N",
      "ligands": [
        "O",
        "O",
        "O"
      ],
      "lonePairs": 0,
      "vp": 3,
      "doubleBonds": [
        0
      ],
      "vsepr": "平面三角形",
      "shape": "平面三角形",
      "hybrid": "sp²",
      "angle": "120°",
      "polar": "非极性",
      "note": "N 的价层电子对数为 3（5 个价电子 + 1 个负电荷 = 6），全部成键、无孤对，平面三角形、键角 120°；三个 N–O 键等同，含离域 π 键（图中画一个双键示意）。"
    },
    {
      "id": "so4",
      "formula": "SO₄²⁻",
      "name": "硫酸根",
      "group": "ions",
      "center": "S",
      "ligands": [
        "O",
        "O",
        "O",
        "O"
      ],
      "lonePairs": 0,
      "vp": 4,
      "doubleBonds": [
        0,
        1
      ],
      "vsepr": "正四面体形",
      "shape": "正四面体形",
      "hybrid": "sp³",
      "angle": "109°28′",
      "polar": "非极性",
      "note": "S 的价层电子对数为 4（6 个价电子 + 2 个负电荷 = 8），无孤对，sp³ 杂化，四个氧构成正四面体；S–O 键等同，含离域 π 键（图中画两个双键示意）。"
    }
  ]
};
