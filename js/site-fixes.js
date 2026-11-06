/**
 * 站点级小修补
 *
 * 背景：Butterfly 主题是 git submodule，GitHub Actions 用 `submodules: true`
 * 按固定 commit 检出，直接改 themes/butterfly/ 下的文件不会进部署构建。
 * 所以这里在项目侧做最小修补，不动主题。
 *
 * 上游修复这两个 bug、或改为 fork 主题后，可以整个删掉本文件，
 * 并移除 _config.butterfly.yml 里 inject.bottom 对应的引用。
 */
(function () {
  'use strict'

  // 1) 移除无效的 <link rel="preconnect"/>（没有 href）
  //
  //    根因是主题 layout/includes/head/preconnect.pug 的缩进 bug：
  //    最后那个 link 没有缩进进 `if third_party_provider !== 'local'` 里，
  //    变成了 else 分支的兄弟节点，于是恒渲染。
  //    当 CDN provider 为 local 时 providers['local'] 是 undefined，
  //    就输出了一个没有 href 的 preconnect。
  //    浏览器会忽略它（不会真的去预热连接），但它属于无效 HTML。
  //    该 bug 在主题上游 master 仍未修复。
  var badPreconnects = document.querySelectorAll('link[rel="preconnect"]:not([href])')
  for (var i = 0; i < badPreconnects.length; i++) {
    badPreconnects[i].remove()
  }

  // 2) 给侧边栏头像补上显式宽高
  //
  //    主题 sidebar.pug 渲染 <img> 时没有输出 width/height。
  //    主题 CSS 其实已经用 .avatar-img 的 110×110 盒子预留好了空间
  //    （img 是 width:100%/height:100% + object-fit:cover），
  //    所以 CLS 实际已经是 0，这里补属性只是为了通过
  //    「图片元素需有显式宽高」这项审计。
  //
  //    故意不加 loading="lazy"：头像在侧边栏首屏可见，
  //    懒加载只会拖慢 LCP，没有收益。
  var avatars = document.querySelectorAll('.avatar-img img')
  for (var j = 0; j < avatars.length; j++) {
    var img = avatars[j]
    if (!img.getAttribute('width')) img.setAttribute('width', '110')
    if (!img.getAttribute('height')) img.setAttribute('height', '110')
    if (!img.getAttribute('decoding')) img.setAttribute('decoding', 'async')
    // 主题把 alt 硬编码成了 "avatar"，对读屏软件没有意义，换成站点名
    img.setAttribute('alt', 'Clover')
  }
})()
