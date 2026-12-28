# 山间专注

用 Vue 3、JavaScript 和 Vite 编写的番茄钟示例。无需后端。

## 本地运行

使用 Node.js 22.12+ 或 Node.js 24。在项目目录打开终端，首次运行时用 `npm ci` 安装依赖。之后可以直接运行 `npm run dev`。

```sh
npm ci
npm run dev
```

在浏览器打开终端打印的本地地址。运行 `npm run build` 生成 dist，再运行 `npm run preview` 预览生产构建。

## 操作

- 点击任务名称选择任务，点击左侧圆圈切换完成状态，点击右侧省略号编辑或删除。
- 右上角的设置按钮可以调整三种模式的时长，范围为 1 至 120 分钟。切换模式会重置倒计时。
- 每完成一次专注，就会增加任务的专注次数并写入专注记录。达到预计次数后仍可继续，任务由你手动勾选完成。
- 初次运行有三条可修改的示例任务。任务、时长设置和记录保存在当前浏览器的 localStorage 中，任务会跨天保留。刷新会重置正在运行的倒计时。
- 单文件预览与开发服务器使用不同的存储空间，数据互相独立。

## 阅读代码

| 文件 | 示例用法 |
| --- | --- |
| src/main.js | 用 createApp 挂载应用 |
| src/App.vue | 用 ref、computed 和 watch 管理数据，通过 v-model 绑定表单 |
| src/TaskList.vue | 用 props 接收任务列表，通过 emit 通知父组件更新数据 |
| src/useTimer.js | 组合式函数封装倒计时，在 onUnmounted 中清理定时器 |
| src/style.css | 响应式布局与减少动画偏好适配 |
| src/landscape.svg | 本地山景插图 |

图标来自 Lucide，许可见 lucide-LICENSE。
