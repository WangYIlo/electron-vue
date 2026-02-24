import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { join } from 'path';
import { VitePluginElectronBuilder } from './builder/vite-plugin-builder';
import packageConfig from './package.json';
import Icons from 'unplugin-icons/vite'
import IconsResolver from 'unplugin-icons/resolver'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'

const outputRoot = join(__dirname, `dist`);
const outputApp = join(outputRoot, `app`);
let main = 'app'
const vitePluginBuilderOptions = {
    tsconfig: "src/main/tsconfig.json",
    appDir: outputApp, // 整体打包根目录
    main, // 后端输出文件名
    mainDir: join(outputApp, 'main'), // 后端输出文件夹
    publicAssetsDir: join(__dirname, "src/main/assets"),
    devConfig: {
        inspectPort: 9229, // electron主进程 监听端口
    },
    entryFiles: [join(__dirname, '/src/main/app.ts')], // 后端 入口文件
    packageConfig,
    electronConfig: {
        buildConfig: {
            appId: "test.exmaple.app",
            productName: "测试框架",
            copyright: ` ${new Date().getFullYear()}`,
            packageDir: join(outputRoot, "package"),
            appDir: outputApp,
            is32bit: false
        }
    }
}

export default defineConfig(({ command, mode }) => {
    return {
        root: join(__dirname, "src/renderer"),
        plugins: [
            vue(),
            VitePluginElectronBuilder(vitePluginBuilderOptions),
            // AutoImport({
            //     resolvers: [
            //       // Auto import icon components
            //       // 自动导入图标组件
            //       IconsResolver(),
            //     ],
            //   }),
            //  https://icon-sets.iconify.design/ 图标库
            Components({ // 自动引入
                resolvers: [
                    IconsResolver(),
                ],
                dts: true,
            }),
            Icons({
                compiler: "vue3",
                autoInstall: true
            }),
        ],
        resolve: {
            alias: {
                "@renderer": join(__dirname, "src/renderer"),
              },
        },
        server: {
            host: "127.0.0.1"
        },
        build: {
            // 输出目录
            outDir: join(outputApp, "renderer"),
            emptyOutDir: true,
            rollupOptions: {
                input: {
                    // 入口文件
                    main: join(__dirname, "/src/renderer/index.html"),
                },
            }
        }
    }
})