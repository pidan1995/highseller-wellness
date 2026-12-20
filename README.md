# Highseller Wellness 站点复刻

这是 `https://highseller-wellness.myshopify.com/` 的本地静态高保真复刻，所有字体、样式、脚本、图片和视频均已本地化，页面加载不依赖外部网络。

## 运行

```bash
python3 -m http.server 8080
```

- 首页：<http://127.0.0.1:8080/>
- About 页：<http://127.0.0.1:8080/pages/about/>

## 页面

### 首页（`/`）

- 桌面端与移动端响应式布局、字体、配色、间距与原站一致
- 顶部滚动公告条、吸顶导航、Mega Menu、移动端菜单
- 商品轮播、媒体评价轮播、用户评价轮播、文章轮播
- 倒计时、FAQ 手风琴、视频播放、滚动触发弹窗
- 搜索弹层与本地联想搜索
- 商品 Quick View 弹层
- 加入购物车、购物车抽屉、数量增减、移除商品
- 页脚订阅与地区/货币选择器界面

### About 页（`/pages/about/`）

- 完整 8 个内容区块：Media Banner、Our Mission、Image with Text、Media Cards、Press Quotes、Image Gallery、FAQ、Footer
- 桌面端（1440px）与移动端（390px）与原站逐像素比对通过（仅顶部跑马灯随动画相位变化）
- Press Quotes 与 Image Gallery 的 Swiper 轮播、FAQ 手风琴、页头 Mega Menu、搜索、购物车抽屉、促销弹窗均可用
- 页头/页脚链接可回到本地首页，站内其他链接保留原始路径信息但不会跳转到未复刻的内页

> 复刻范围覆盖首页与 About 页；站内其他链接保留原始路径信息但不会跳转到未复刻的内页。
