import { Configuration } from "electron-builder"

// https://builder.electron.js.cn/configuration
export const electronBuilderConfig = (config): Configuration => {
    return  {
        appId: config.appId || "test.exmaple.app",
        productName: config.productName, //app 名称
        copyright: config.copyright,
        npmRebuild: false,
        buildDependenciesFromSource: false,
        directories: {
            output: config.packageDir, // 打包出口
            app: config.appDir // 打包入口
        },
        files: [
            "**/*",
          ],
        win: {
            target: [
                {
                  target: "nsis",
                  arch: config.is32bit ? ['ia32'] : ['x64'] // 32位/64位
                }
              ]
        },
        nsis: {
          oneClick: false, 
          allowToChangeInstallationDirectory: true,
          allowElevation: true,
          // installerIcon: , // 安装包图标
          // uninstallerIcon: , // 卸载包图标
        }
    }
}
