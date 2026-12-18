window.BLOG_POSTS = [
  {
    "slug": "pcileech-fpga",
    "date": "2026-12-16",
    "tags": [
      "FPGA",
      "PCIe",
      "PCILeech",
      "DMA"
    ],
    "cover": "media/covers/fpga-probe.svg",
    "readTime": 60,
    "title": {
      "zh": "FPGA PCIe PCILeech 项目学习笔记：从配置空间到 TLP",
      "en": "FPGA PCIe PCILeech study notes: from configuration space to TLPs"
    },
    "excerpt": {
      "zh": "以 RTL8111 网卡为例，从影子配置空间、Writemask 与 RW1C，到 Core 参数、BAR 映射、TLP 回应、Zero4K、mmiotrace 与 DNA 校验。",
      "en": "A hands-on PCILeech FPGA firmware tutorial built around a Realtek RTL8111 NIC: shadow configuration space, masks, RW1C, BAR mapping, TLP replies, Zero4K, mmiotrace and DNA."
    }
  },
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
