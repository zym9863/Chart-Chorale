# Chart Chorale

中文 | [English](README_EN.md)

一个使用现代Web技术栈构建的数据可视化应用。

## 技术栈

- React 18 - 用户界面构建
- Vite - 构建工具和开发服务器
- Tailwind CSS - 样式解决方案
- ESLint - 代码质量控制

## 项目结构

```
├── src/                # 源代码目录
│   ├── assets/        # 静态资源
│   ├── App.jsx        # 主应用组件
│   ├── App.css        # 应用样式
│   ├── main.jsx       # 应用入口
│   └── index.css      # 全局样式
├── public/            # 公共资源目录
├── index.html         # HTML 入口文件
└── vite.config.js     # Vite 配置
```

## 开发指南

1. 安装依赖
```bash
npm install
```

2. 启动开发服务器
```bash
npm run dev
```

3. 构建生产版本
```bash
npm run build
```

## Vite 插件

项目使用以下官方插件：

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) - 使用 Babel 实现快速刷新
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) - 使用 SWC 实现快速刷新
