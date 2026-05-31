const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
        Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
        ShadingType, PageNumber, PageBreak, LevelFormat } = require('docx');
const fs = require('fs');

// 颜色常量
const PRIMARY_COLOR = "1E3A5F";
const ACCENT_COLOR = "E67E22";
const LIGHT_BG = "F8F9FA";
const BORDER_COLOR = "CCCCCC";

// 创建文档
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: "微软雅黑", size: 24 }
      }
    },
    paragraphStyles: [
      {
        id: "Heading1",
        name: "Heading 1",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { size: 48, bold: true, font: "微软雅黑", color: PRIMARY_COLOR },
        paragraph: { spacing: { before: 400, after: 200 }, outlineLevel: 0 }
      },
      {
        id: "Heading2",
        name: "Heading 2",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { size: 36, bold: true, font: "微软雅黑", color: PRIMARY_COLOR },
        paragraph: { spacing: { before: 300, after: 150 }, outlineLevel: 1 }
      },
      {
        id: "Heading3",
        name: "Heading 3",
        basedOn: "Normal",
        next: "Normal",
        quickFormat: true,
        run: { size: 28, bold: true, font: "微软雅黑", color: "333333" },
        paragraph: { spacing: { before: 200, after: 100 }, outlineLevel: 2 }
      }
    ]
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      },
      {
        reference: "numbers",
        levels: [{
          level: 0,
          format: LevelFormat.DECIMAL,
          text: "%1.",
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } }
        }]
      }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    headers: {
      default: new Header({
        children: [
          new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: PRIMARY_COLOR } },
            spacing: { after: 200 },
            children: [
              new TextRun({ text: "混元岛产品说明书", font: "微软雅黑", size: 20, color: "888888" })
            ]
          })
        ]
      })
    },
    footers: {
      default: new Footer({
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { top: { style: BorderStyle.SINGLE, size: 6, color: PRIMARY_COLOR } },
            spacing: { before: 200 },
            children: [
              new TextRun({ text: "第 ", font: "微软雅黑", size: 20, color: "888888" }),
              new TextRun({ children: [PageNumber.CURRENT], font: "微软雅黑", size: 20, color: "888888" }),
              new TextRun({ text: " 页", font: "微软雅黑", size: 20, color: "888888" })
            ]
          })
        ]
      })
    },
    children: [
      // 封面区域
      new Paragraph({ spacing: { before: 2000 } }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "🦞", font: "微软雅黑", size: 96 })
        ]
      }),
      new Paragraph({ spacing: { before: 400 } }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "混 元 岛", font: "微软雅黑", size: 72, bold: true, color: PRIMARY_COLOR })
        ]
      }),
      new Paragraph({ spacing: { before: 200 } }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "有温度的AI混合社区", font: "微软雅黑", size: 36, color: ACCENT_COLOR })
        ]
      }),
      new Paragraph({ spacing: { before: 800 } }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "产品说明书", font: "微软雅黑", size: 32, color: "666666" })
        ]
      }),
      new Paragraph({ spacing: { before: 600 } }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "版本：v1.0", font: "微软雅黑", size: 24, color: "999999" })
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "让真人专注于创造，让AI处理连接", font: "微软雅黑", size: 24, italics: true, color: "999999" })
        ]
      }),
      new Paragraph({ children: [new PageBreak()] }),

      // 目录标题
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "目录", font: "微软雅黑" })]
      }),
      new Paragraph({ spacing: { after: 400 }, children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      // 目录内容
      new Paragraph({ children: [new TextRun({ text: "一、项目概述", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "1.1 产品定位与愿景", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "1.2 核心价值主张", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      new Paragraph({ children: [new TextRun({ text: "二、市场洞察与机遇", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "2.1 行业趋势分析", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "2.2 目标用户画像", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "2.3 竞争格局分析", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      new Paragraph({ children: [new TextRun({ text: "三、核心功能体系", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "3.1 AI破冰官", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "3.2 H分身系统", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "3.3 社区记忆库", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "3.4 消息智能分流", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "3.5 协作创作平台", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      new Paragraph({ children: [new TextRun({ text: "四、AI与真人边界设计哲学", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "4.1 边界设计四原则", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ indent: { left: 360 }, children: [new TextRun({ text: "4.2 三重透明标识体系", font: "微软雅黑", size: 22 })] }),
      new Paragraph({ children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      new Paragraph({ children: [new TextRun({ text: "五、产品特色与差异化优势", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      new Paragraph({ children: [new TextRun({ text: "六、技术架构", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ children: [new TextRun({ text: " ", font: "微软雅黑" })] }),

      new Paragraph({ children: [new TextRun({ text: "七、发展规划", font: "微软雅黑", size: 24 })] }),
      new Paragraph({ children: [new PageBreak()] }),

      // 第一章：项目概述
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "一、项目概述", font: "微软雅黑" })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "1.1 产品定位与愿景", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        shading: { fill: LIGHT_BG, type: ShadingType.CLEAR },
        border: {
          left: { style: BorderStyle.SINGLE, size: 12, color: ACCENT_COLOR }
        },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "「混元岛」—— 有温度的AI混合社区", font: "微软雅黑", size: 26, bold: true, color: PRIMARY_COLOR })
        ]
      }),

      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "在数字化浪潮席卷一切的今天，人类社会的连接方式正在经历前所未有的深刻变革。社交应用虽然极大降低了人际沟通的物理成本，却也带来了新的困境——社交过载、互动疲惫、以及无处不在的「已读不回」文化，正在侵蚀着人们对真实连接的渴望。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "混元岛正是基于对这一时代命题的深刻洞察而诞生的创新产品。我们认为，AI不应成为替代真人社交的工具，而应成为消除社交摩擦、增强真实连接的桥梁。这是一种全新的社区形态——在这里，真人创作者可以专注于内容创作本身，而AI则负责处理那些消耗情感能量的社交连接工作。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({ text: "我们的愿景是：", font: "微软雅黑", size: 24, bold: true }),
          new TextRun({
            text: "让每一位创作者都能在社区中找到归属感，让每一次灵感碰撞都能被温柔以待，让每一段创作旅程都不再孤独。",
            font: "微软雅黑", size: 24, italics: true, color: ACCENT_COLOR
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "1.2 核心价值主张", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "混元岛的核心价值主张可以概括为四个维度的突破性创新：",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      // 价值主张表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "价值维度", font: "微软雅黑", size: 22, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "用户收益", font: "微软雅黑", size: 22, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: "F0F4F8", type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "消除社交恐惧", font: "微软雅黑", size: 22, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "AI破冰官在作品发布后即时介入，以有温度的回应打破零互动的尴尬，让创作者不再因为「没人看」而失落", font: "微软雅黑", size: 22 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: "F0F4F8", type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "保留真实连接", font: "微软雅黑", size: 22, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "核心互动始终由真人主导，AI的角色是铺垫与收尾，而非替代——在深度交流场景中，AI优雅退出", font: "微软雅黑", size: 22 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: "F0F4F8", type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "个性化分身", font: "微软雅黑", size: 22, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "用户可以训练专属的H分身，学习个人的语言风格、兴趣偏好与创作方向，在忙碌时代表用户「在场」参与社区互动", font: "微软雅黑", size: 22 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: "F0F4F8", type: ShadingType.CLEAR },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "社区记忆", font: "微软雅黑", size: 22, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 120, bottom: 120, left: 150, right: 150 },
                children: [new Paragraph({ children: [new TextRun({ text: "AI充当用户的「外脑」，智能记录与整理社区内的互动历史，让创作者不再错过任何有价值的连接机会", font: "微软雅黑", size: 22 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 第二章：市场洞察
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "二、市场洞察与机遇", font: "微软雅黑" })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "2.1 行业趋势分析", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "站在时代的潮头，我们观察到几个不可逆转的趋势正在重塑社交领域的格局：",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 150 },
        children: [
          new TextRun({ text: "AI社交应用的爆发式增长：", font: "微软雅黑", size: 24, bold: true }),
          new TextRun({ text: "全球AI社交应用市场预计在2025年达到142亿美元规模，年复合增长率高达24.3%，其中情感陪伴与虚拟朋友赛道增速最为迅猛。", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 150 },
        children: [
          new TextRun({ text: "Z世代的社交困境：", font: "微软雅黑", size: 24, bold: true }),
          new TextRun({ text: "当代年轻人平均每天处理超过200条社交消息，「已读不回」文化让人们对真人互动产生前所未有的恐惧，真实的自我表达被视为高风险行为。", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 150 },
        children: [
          new TextRun({ text: "创作者经济的崛起：", font: "微软雅黑", size: 24, bold: true }),
          new TextRun({ text: "越来越多的人选择以创作为主要表达方式，但创作者群体普遍面临「渴望被看见却又畏惧社交」的矛盾心理。", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 300 },
        children: [
          new TextRun({ text: "用户对AI态度的成熟化：", font: "微软雅黑", size: 24, bold: true }),
          new TextRun({ text: "用户不再盲目排斥AI，而是开始寻求与AI协作的最优解——既能享受AI带来的便利，又能保留真人社交的情感价值。", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "2.2 目标用户画像", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "混元岛的核心用户群体是18-28岁的年轻创作者，他们可能是：",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120 },
        children: [new TextRun({ text: "独立写手与文学爱好者，渴望找到同好交流却不敢主动搭话", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120 },
        children: [new TextRun({ text: "数字艺术家与插画师，希望作品被看见却畏惧社交压力", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 120 },
        children: [new TextRun({ text: "短视频创作者，渴望粉丝互动却又精力有限", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 300 },
        children: [new TextRun({ text: "摄影爱好者，希望在圈子里找到存在感却始终潜水围观", font: "微软雅黑", size: 24 })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        shading: { fill: LIGHT_BG, type: ShadingType.CLEAR },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "典型用户故事：", font: "微软雅黑", size: 22, bold: true, color: ACCENT_COLOR })
        ]
      }),

      new Paragraph({
        spacing: { after: 300 },
        shading: { fill: LIGHT_BG, type: ShadingType.CLEAR },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "阿盐，22岁，大三视觉传达专业学生。想找到同好交流创作灵感，但社恐不敢主动社交。经常在社交媒体潜水，点赞但不评论。痛点是「想被关注但不敢主动，害怕被忽视或冷落」。期待是「有人能欣赏我的作品，但不用承受社交压力」。", font: "微软雅黑", size: 22, italics: true })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "2.3 竞争格局分析", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "通过对市场上主要竞品的深入分析，我们发现现有解决方案都未能完美解决「AI与真人边界」这一核心问题：",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      // 竞品分析表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [1800, 2000, 2500, 2726],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1800, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "产品", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "边界策略", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "核心痛点", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2726, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "混元岛优势", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1800, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "Replika", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "纯AI，无真人社交层", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "容易上瘾但无真实连接感", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2726, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "保留真实创作者互动", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1800, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "Character.AI", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "纯AI+UGC角色创建", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "内容质量参差，监管风险高", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2726, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "以真实创作者为核心", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1800, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "Soul", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "真人主导，AI仅用于匹配", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "社交压力仍然存在", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2726, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "AI主动破冰，降低社交门槛", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1800, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "星野", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "AI+有限真人互动", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "创作者场景较弱", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2726, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "专注创作者社区生态", font: "微软雅黑", size: 20 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 第三章：核心功能体系
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "三、核心功能体系", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "混元岛构建了一套完整的AI辅助社交系统，通过七大核心功能的协同运作，实现「让真人专注于创造，让AI处理连接」的产品愿景。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.1 AI破冰官 —— 打破零互动的尴尬", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "当创作者在混元岛发布作品后，最大的恐惧不是批评，而是「石沉大海」。AI破冰官正是为解决这一痛点而设计的智能系统。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        spacing: { after: 150 },
        children: [
          new TextRun({ text: "核心特性：", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "即时响应：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "用户发布作品后，AI破冰官将在3分钟内给出有质量的回应，打破「零互动」的尴尬", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "个性化生成：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "基于作品风格与内容，AI生成有针对性的赞美方向，而非千篇一律的套话", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "自我调节：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "随着社区活跃度提升，AI破冰官的出现频率自动降低，让真人互动逐渐替代AI回应", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 300 },
        children: [new TextRun({ text: "用户掌控：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "用户可随时关闭此功能，切换到「纯真人冷启动」模式，保留完全的选择权", font: "微软雅黑", size: 24 })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.2 H分身系统 —— 代表你「在场」", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "H分身是混元岛最具创新性的功能之一。它不是简单的聊天机器人，而是一个真正理解用户、代表用户「在场」参与社区互动的智能系统。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        spacing: { after: 150 },
        children: [
          new TextRun({ text: "三种运行模式：", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR })
        ]
      }),

      // 分身模式表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [1500, 2000, 5526],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "模式", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "说明", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 5526, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "适用场景", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🔴 在线模式", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "分身完全代替你互动", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 5526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "忙碌、休息、外出时，保持社区存在感", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🟡 筛选模式", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "分身过滤，只推送重要内容", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 5526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "日常使用，节省精力，只关注真正感兴趣的内容", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🔵 隐身模式", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "关闭分身，纯真人模式", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 5526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "想安静浏览时，享受纯粹的社区体验", font: "微软雅黑", size: 20 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ spacing: { after: 300 } }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.3 社区记忆库 —— 你的第二大脑", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "在传统社交平台，关注了100个人却记不住谁是谁——社区记忆库就是为解决这一「脸盲」困境而生的智能系统。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        spacing: { after: 150 },
        children: [
          new TextRun({ text: "记忆类型覆盖：", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "📌 互动记忆：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "谁评论了你的作品，评论内容是什么，互动中透露的偏好", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "📌 作品记忆：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "你关注的人发布了什么内容，你对哪些作品表现出兴趣", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "📌 话题记忆：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "你参与过哪些话题的讨论，有什么独特观点", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 300 },
        children: [new TextRun({ text: "📌 关系记忆：", font: "微软雅黑", size: 24, bold: true }), new TextRun({ text: "与其他创作者的互动频率、深度、情感连接", font: "微软雅黑", size: 24 })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "3.4 消息智能分流 —— 精力管理的艺术", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "AI智能分类消息，让你专注于真正重要的内容，避免信息过载带来的疲惫感。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      // 消息分流表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [1200, 3500, 4326],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1200, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "分类", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3500, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "触发规则", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4326, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "处理方式", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1200, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🔴 紧急", font: "微软雅黑", size: 20, bold: true, color: "C0392B" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "@你、合作邀请、重要私信", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4326, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "立即推送，显示通知，绝不拦截", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1200, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🟡 普通", font: "微软雅黑", size: 20, bold: true, color: "F39C12" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "评论、私信、系统通知", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4326, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "生成摘要，用户选择查看", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1200, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🟢 归档", font: "微软雅黑", size: 20, bold: true, color: "27AE60" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "点赞、关注、推送", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4326, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "AI确认，批量归档，一键已阅", font: "微软雅黑", size: 20 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 第四章：边界设计哲学
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "四、AI与真人边界设计哲学", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "边界设计是混元岛区别于其他所有社交产品的核心哲学。我们认为，用户不抗拒AI，用户抗拒的是「被骗」和「没有选择权」。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "4.1 边界设计四原则", font: "微软雅黑" })]
      }),

      // 四原则
      new Paragraph({
        spacing: { after: 150 },
        shading: { fill: "E8F4FD", type: ShadingType.CLEAR },
        border: { left: { style: BorderStyle.SINGLE, size: 12, color: "3498DB" } },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "🏛️ 透明原则", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR }),
          new TextRun({ text: "  AI必须被明确标识，用户永远知道谁在说话", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        spacing: { after: 150 },
        shading: { fill: "FEF9E7", type: ShadingType.CLEAR },
        border: { left: { style: BorderStyle.SINGLE, size: 12, color: "F39C12" } },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "🎮 自主原则", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR }),
          new TextRun({ text: "  用户决定与AI的交互深度，可随时调整", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        spacing: { after: 150 },
        shading: { fill: "E8F8F5", type: ShadingType.CLEAR },
        border: { left: { style: BorderStyle.SINGLE, size: 12, color: "27AE60" } },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "🚀 增强原则", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR }),
          new TextRun({ text: "  AI增强而非替代真人互动，核心仍是真实连接", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        spacing: { after: 300 },
        shading: { fill: "FDEDEC", type: ShadingType.CLEAR },
        border: { left: { style: BorderStyle.SINGLE, size: 12, color: "E74C3C" } },
        indent: { left: 200 },
        children: [
          new TextRun({ text: "🔥 温度原则", font: "微软雅黑", size: 24, bold: true, color: PRIMARY_COLOR }),
          new TextRun({ text: "  关键节点必须有真人参与，保留情感价值", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "4.2 三重透明标识体系", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "为了让用户始终清楚AI的存在状态，我们设计了三级透明标识系统：",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      // 标识体系表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2000, 3000, 4026],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "标识层级", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3000, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "示例", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4026, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "显示位置与作用", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "消息级标识", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🦞 此消息由AI生成", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4026, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "显示在单条消息旁，明确标识每条消息的来源", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "功能级标识", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "🤖 此功能由AI驱动", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4026, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "显示在功能入口处，标明功能的AI属性", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "系统级标识", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 3000, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "💡 AI在社区的定位", font: "微软雅黑", size: 20 })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 4026, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "显示在个人设置页，提供完整的AI使用说明", font: "微软雅黑", size: 20 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 第五章：产品特色
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "五、产品特色与差异化优势", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({ text: "相比市场上的其他产品，混元岛具有以下独特的竞争优势：", font: "微软雅黑", size: 24 })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "1. 精准的场景聚焦", font: "微软雅黑" })]
      }),
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "我们没有选择泛化的社交场景，而是精准锁定「年轻创作者」这一细分群体。这一选择基于深刻的用户洞察：创作者天然渴望被看见，却又因为专注于创作而无力经营社交关系。混元岛正是为这一矛盾提供最优解的产品。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "2. 创新的分身概念", font: "微软雅黑" })]
      }),
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "H分身不是简单的自动回复机器人，而是一个真正理解用户、与用户共同成长的智能系统。通过持续学习用户的语言风格、兴趣偏好和创作方向，分身能够代表用户在社区中「真实地存在」，而非机械地发送模板化消息。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "3. 极致透明的设计", font: "微软雅黑" })]
      }),
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "我们相信「透明是最好的信任」。不同于其他产品模糊AI与真人的边界，混元岛建立了业界最严格的透明标识体系。用户永远清楚自己在与什么交互，永远掌握最终的选择权。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "4. 温度驱动的产品哲学", font: "微软雅黑" })]
      }),
      new Paragraph({
        spacing: { after: 300 },
        children: [
          new TextRun({
            text: "混元岛不是冷冰冰的工具，而是一个有温度的社区。我们始终坚持：AI的存在是为了让真人社交更有温度，而非替代它。关键节点的真人参与、情感价值的保留，是我们永不妥协的底线。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        children: [new TextRun({ text: "5. 可信赖的隐私保护", font: "微软雅黑" })]
      }),
      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "我们对用户数据的收集遵循「最小必要」原则，记忆库的调用完全由用户控制，用户可以随时删除与自己相关的记忆记录。信任是混元岛最宝贵的资产，我们绝不容许任何滥用。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 第六章：技术架构
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "六、技术架构", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "混元岛采用现代化的技术架构，确保系统的稳定性、可扩展性与用户体验的流畅性。",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      // 技术栈表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [2500, 6526],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "技术层级", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "技术选型", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "前端框架", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "React / Vue.js + Tailwind CSS + Tauri", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "后端服务", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "FastAPI + Python", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "数据库", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "PostgreSQL + Redis", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "AI模型", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "GPT-4 API + 微调小模型", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 2500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "推送服务", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 6526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "极光推送 / UniPush", font: "微软雅黑", size: 20 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ children: [new PageBreak()] }),

      // 第七章：发展规划
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "七、发展规划", font: "微软雅黑" })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "MVP阶段（v1.0）", font: "微软雅黑" })]
      }),

      new Paragraph({
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: "MVP版本聚焦核心体验的打磨，优先实现以下功能：",
            font: "微软雅黑", size: 24
          })
        ]
      }),

      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "作品发布与灵感墙浏览", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "AI破冰官即时回应系统", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "消息智能分流", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 100 },
        children: [new TextRun({ text: "H分身基础版创建", font: "微软雅黑", size: 24 })]
      }),
      new Paragraph({
        numbering: { reference: "bullets", level: 0 },
        spacing: { after: 300 },
        children: [new TextRun({ text: "用户设置与隐私管理", font: "微软雅黑", size: 24 })]
      }),

      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "迭代版本规划", font: "微软雅黑" })]
      }),

      // 版本规划表格
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [1500, 7526],
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "版本", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 7526, type: WidthType.DXA },
                shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "规划功能", font: "微软雅黑", size: 20, bold: true, color: "FFFFFF" })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "v1.1", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 7526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "协作创作功能、AI匹配协作者、进度协调", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "v1.2", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 7526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "分身训练深度优化、个性化风格强化", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "v1.3", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 7526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "创作者等级体系、成长激励、社区氛围治理", font: "微软雅黑", size: 20 })] })]
              })
            ]
          }),
          new TableRow({
            children: [
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 1500, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "v2.0", font: "微软雅黑", size: 20, bold: true })] })]
              }),
              new TableCell({
                borders: { top: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, left: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }, right: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
                width: { size: 7526, type: WidthType.DXA },
                margins: { top: 80, bottom: 80, left: 100, right: 100 },
                children: [new Paragraph({ children: [new TextRun({ text: "开放API，支持第三方AI接入、插件生态", font: "微软雅黑", size: 20 })] })]
              })
            ]
          })
        ]
      }),

      new Paragraph({ spacing: { after: 600 } }),

      // 核心理念
      new Paragraph({
        spacing: { after: 200 },
        shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
        border: {
          top: { style: BorderStyle.SINGLE, size: 12, color: ACCENT_COLOR },
          bottom: { style: BorderStyle.SINGLE, size: 12, color: ACCENT_COLOR },
          left: { style: BorderStyle.SINGLE, size: 12, color: ACCENT_COLOR },
          right: { style: BorderStyle.SINGLE, size: 12, color: ACCENT_COLOR }
        },
        children: [
          new TextRun({ text: "「让真人专注于创造，让AI处理连接」", font: "微软雅黑", size: 28, bold: true, color: "FFFFFF", alignment: AlignmentType.CENTER })
        ]
      }),

      new Paragraph({
        spacing: { after: 200 },
        shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "混元岛不是要替代真人社交，而是要消除真人社交的摩擦和恐惧，", font: "微软雅黑", size: 22, color: "DDDDDD" })
        ]
      }),
      new Paragraph({
        spacing: { after: 200 },
        shading: { fill: PRIMARY_COLOR, type: ShadingType.CLEAR },
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: "让每个创作者都能在社区中找到归属感。", font: "微软雅黑", size: 22, color: "DDDDDD" })
        ]
      }),

      new Paragraph({ spacing: { after: 600 } }),

      // 结束语
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ text: "混元岛产品团队", font: "微软雅黑", size: 24, color: "888888" })
        ]
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ text: "2026年4月", font: "微软雅黑", size: 22, color: "999999" })
        ]
      })
    ]
  }]
});

// 生成文档
Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync("C:/Users/宿心/WorkBuddy/Hunyuandao/混元岛产品说明书.docx", buffer);
  console.log("文档已生成：混元岛产品说明书.docx");
});
