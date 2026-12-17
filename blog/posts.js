window.BLOG_POSTS = [
  {
    "slug": "fuser-display",
    "date": "2026-12-17",
    "tags": [
      "Fuser",
      "DMA",
      "HDMI",
      "EDID"
    ],
    "cover": "media/covers/fuser-inspector.svg",
    "readTime": 9,
    "title": {
      "zh": "融合器会是反作弊的检测向量吗？",
      "en": "Can a Fuser Be an Anti-Cheat Detection Vector?"
    },
    "excerpt": {
      "zh": "融合器不是隐身硬件：它要冒充显示器，就必须改 EDID、处理 DDC/CI 与 HDCP。ACE、EAC、VGK 的内核级可见性，让这些差异成为可用的检测向量。",
      "en": "A Fuser is not invisible: to impersonate a monitor it must rewrite EDID and handle DDC/CI and HDCP. ACE, EAC and VGK have kernel-level visibility into those differences."
    }
  },
  {
    "slug": "iommu-vtd",
    "date": "2026-12-17",
    "tags": [
      "IOMMU",
      "VT-d",
      "DMA",
      "反作弊"
    ],
    "cover": "media/covers/iommu-checkpoint.svg",
    "readTime": 9,
    "title": {
      "zh": "IOMMU 与 VT-d：反作弊怎样限制并观测 DMA",
      "en": "IOMMU and VT-d: how anti-cheat constrains and observes DMA"
    },
    "excerpt": {
      "zh": "IOMMU 把 DMA 从物理地址直通改成按设备域翻译。反作弊用它隔离游戏内存，也从故障记录里读取设备、地址和读写类型。",
      "en": "IOMMU changes DMA from physical pass-through to per-device translation. Anti-cheat uses it to isolate game memory and read device, address and access details from fault records."
    }
  }
];
