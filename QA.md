# 地图版复核

本版 regions.json 与 https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json 解析后完全一致。34 个省级对象及 1 个 JD 对象。海南几何最南纬度 3.823583°，JD 最南纬度 3.39716187°。页面有南海诸岛附图。此前 18.17° 的判断不适用于本文件。这些检查无法证明界线合规。

Chromium 测试通过。HTTP 视口 1440、1280、768、390，离线视口 1440、390。内蒙古筛选 36 条，Ulanqab 搜索 20 条，检查中英文切换、缩放、41 处段落锚点等。未测正式域名或真机。

## 公开前核实

1. [DataV 来源说明](https://datav.aliyun.com/portal/school/atlas/atlas_publish) 标有仅供学习交流使用。需确认公开托管原始矢量、提供离线副本及交互设色的许可范围。
2. [地图审核管理规定](https://ghzrzyw.beijing.gov.cn/zhengwuxinxi/zcfg/gz/202205/t20220530_2724733.html) 第六条列明免审情形。应核实适用范围和本图送审要求。当前没有本专题审图证明。
3. 确认后更新中英文预览标记、来源与适用的审图信息，重新生成离线文件及校验值。使用授权账号检查目标仓库，再部署 docs 和验证正式 URL。
