# Architect talent tree · 架构师天赋树

一个可以直接开学的**系统架构设计师**知识天赋树，适用于 DeepSeek Harness。装好后左侧栏出现「架构师天赋树」：23 个章节目标、718 个知识点、1,738 条直接前置关系；全部知识点第一次打开时都未点亮。

这是 [dsh-talent-tree](https://github.com/a961282799-crypto/dsh-talent-tree) 的独立衍生版本，内置了一套已经整理好的架构师课程，并把它做成开箱即用的独立插件。

## 里面有什么

- **23 个章节目标**：第 1–20 章，加上知识产权与标准化、IT 服务治理与业务连续性、数学建模 / 运筹 / 工程经济 3 个附加专题。
- **718 个知识点**：每个都有名称、类型、摘要和一句能勾起好奇心的「钩子」；公式用 LaTeX，带公式的节点带符号说明。
- **1,738 条直接前置关系**：节点按前置关系组成技能树；已点亮的共享前置在其他章节也会生效。
- **完整的点亮流程**：AI 先讲一小步，再出一道需要你亲自回答的检验题；答对才由 `archtree_record` 记录铜 / 银 / 金，答错或答不全不会假装已掌握。

课程覆盖系统架构设计师考试的常见知识范围，是独立整理的学习材料，不是考试机构的官方资料。

## 安装

在 DSH 的插件市场搜索 **Architect talent tree** 或 **架构师天赋树**，点击安装即可。市场条目附有本仓库的 [v0.1.0 预构建 tarball](https://github.com/LZJ15214/dsh-architect-talent-tree/releases/download/v0.1.0/dsh-architect-talent-tree-0.1.0.tgz)，不要求本地构建。

也可以先下载这个 tarball，再用 DSH 的插件管理功能安装该本地 tarball。命令行用户可以用：

```text
dsh plugin --profile <profile> add C:\path\to\dsh-architect-talent-tree-0.1.0.tgz
```

兼容 DeepSeek Harness `^0.3.0-rc.5`，需要 Node.js 22.13 或更新版本。

## 怎么用

1. 打开左侧栏的 **架构师天赋树**。23 个章节目标按第 1–20 章、附加专题的顺序排列；也可以切到「知识地图」看全部目标共用的一张图。
2. 选一个章节，点「开始学习」。也可以在输入框里直接说：「我想用架构师天赋树学第 7 章。」
3. 每个节点会先抛出钩子，再用例子讲清概念，最后留一道检验题。答过之后，AI 才会用 `archtree_record` 更新这个节点的等级。
4. 右侧边栏和输入框下方的进度徽章也能打开当前对话的树；左栏的「今日学习 / 待复习」会按你自己的答题记录推荐下一步。

模型可用的工具以 `archtree_` 开头：`archtree_plan`、`archtree_view`、`archtree_checkpoint`、`archtree_record`、`archtree_merge`。它们和原版 `techtree_*` 工具是两套独立记录。

## 学习记录与隐私

- **发布包里没有任何学习记录。** `seed.json` 只包含课程内容字段：`id`、`name`、`type`、`summary`、`hook`、`prerequisites`、`est_minutes`、`glossary`。它不含掌握等级、薄弱标记、复习时间、答题证据、历史、待答题、会话 ID、目标创建时间、合并建议或修改修订号。
- 首次加载时，插件把这份干净种子放进自己独立的本地数据文件：`$DSH_HOME/archtree/knowledge.json`（Windows 默认是 `%USERPROFILE%\.dsh\archtree\knowledge.json`）。**所有点都从 0 开始**；只有你亲自回答后，才会写入你自己的记录。
- 这份数据不会读取或合并原版插件 `$DSH_HOME/techtree/knowledge.json` 中的任何进度。原版 `dsh-talent-tree` 可以继续安装，两者互不干扰。
- 插件本身没有联网请求或上传代码；对话内容怎么发送给模型由 DSH 的会话与模型设置决定。卸载插件不会自动删除本地进度文件；要清空自己的记录，可以删除 `$DSH_HOME/archtree/`（请先确认路径）。
- 想要完全空白的地图，可在 `archtree` 行的 `config` 里设 `seed: false`，并同时提供一个独立的 `dataFile`；默认不设时使用内置课程。

## 数据保存位置

默认位置：

```text
$DSH_HOME/archtree/knowledge.json
```

要改到别处，在 Profile 的 `cordis.patch.yml` 里覆盖 `archtree` 这一行的配置（覆盖会替换整行 config）：

```yaml
- id: archtree
  name: dsh-architect-talent-tree
  config:
    dataFile: D:\study\architect-tree.json
```

## 开发与检查

```text
npm test
npm run check:seed
```

- `npm test`：运行 53 个引擎 / 宿主 / 界面相关测试，并验证新命名空间、种子加载和「空种子也能正常渲染」。
- `npm run check:seed`：审计 `seed.json` 的 23 个目标、718 个节点、前置闭合、无环、无学习记录字段、无隐私字段。

核心引擎来自 [dsh-talent-tree](https://github.com/a961282799-crypto/dsh-talent-tree) 0.7.1（作者 Tao，MIT 许可）。本版本新增了内置课程、首次使用时注入种子、`archtree_*` 独立工具 / 会话投影 / 路由 / 数据文件，以及按章节顺序规范化的目标顺序。原作者不因此对本课程或衍生版背书；原版权与完整 MIT 文本保留在 [LICENSE](./LICENSE)。

## License

MIT License。课程数据与衍生改动同样以 MIT 许可发布。
