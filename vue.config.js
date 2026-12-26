const { defineConfig } = require('@vue/cli-service')

// Webpack 5 + Vue CLI 5. The starter is derived from un-pany/v3-admin (MIT),
// trimmed to a single self-contained SPA and tuned for route-level code splitting.
module.exports = defineConfig({
  publicPath: './',
  outputDir: 'dist',
  assetsDir: 'static',
  lintOnSave: false,
  productionSourceMap: false,
  transpileDependencies: false,
  devServer: {
    port: 8080,
    hot: true,
    client: {
      overlay: { warnings: false, errors: true }
    }
  },
  configureWebpack: () => {
    const config = {
      name: 'AdPilot 投放台',
      performance: { hints: false },
      optimization: {
        runtimeChunk: 'single',
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            elementPlus: {
              test: /[\\/]node_modules[\\/]element-plus[\\/]/,
              name: 'chunk-element-plus',
              priority: 30,
              reuseExistingChunk: true
            },
            framework: {
              test: /[\\/]node_modules[\\/](vue|vue-router|pinia|@vue)[\\/]/,
              name: 'chunk-framework',
              priority: 20,
              reuseExistingChunk: true
            },
            vendors: {
              test: /[\\/]node_modules[\\/]/,
              name: 'chunk-vendors',
              priority: 10,
              minSize: 0,
              reuseExistingChunk: true
            }
          }
        }
      }
    }
    return config
  },
  chainWebpack: config => {
    // Do not prefetch every lazy route: keeps first-load bandwidth for the current page.
    config.plugins.delete('prefetch')
    config.plugin('html').tap(args => {
      args[0].title = 'AdPilot 投放台 · 国际化广告投放后台'
      return args
    })
  }
})
