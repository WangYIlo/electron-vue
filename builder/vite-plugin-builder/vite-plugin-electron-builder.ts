import { ChildProcess, spawn } from 'child_process';
import electron from 'electron';
import { basename, join, resolve } from 'path';
import type { ViteDevServer } from 'vite'
import { build, BuildOptions, Plugin as EsbuildPlugin } from "esbuild"
import { builtinModules } from 'module';
import { esbuildDecorators } from '@anatine/esbuild-decorators';
import { cp, rm } from 'fs/promises';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import {electronBuilderConfig as getElectronBuilderConfig} from '../electron-builder-config'
import { build as electronBuilder,Configuration as ElectronBuilderConfiguration} from 'electron-builder'

/**
 *  将第三方包不进行打包 
 */
function makeAllPackagesExternal(): EsbuildPlugin {
    return {
      name: 'make-all-packages-external',
      setup(build) {
        let filter = /^[^.\/]/  //Must not start with "/" or "./" or "../"
        build.onResolve({ filter }, args => {
          if (args.kind !== 'entry-point') {
            return { path: args.path, external: true }
          }
        })
      },
    }
  }

async function createEsbuildOptions(options): Promise<BuildOptions> {
    const { entryFiles, mainDir, tsconfig } = options;
    // 不打包 node内置 + electron 
    const external = Array.from(new Set([
        ...builtinModules.filter(x => !/^_|^(internal|v8|node-inspect)\/|\//.test(x)),
        'electron',
      ]))
    return {
        entryPoints: entryFiles,
        outdir: mainDir,
        target: 'es2020',
        platform: 'node',
        format: 'cjs',
        bundle: true,
        sourcemap: true,
        plugins: [
            makeAllPackagesExternal(),
            esbuildDecorators({ tsconfig }) // esbuild 支持装饰器
          ],
        external
    }
}


export function VitePluginElectronBuilder(builderOptions) {
    return { 
        name: 'vite-plugin-electron-builder',
        configureServer: ({ httpServer }: ViteDevServer) => {
            httpServer.on('listening', () => {
                const address: any = httpServer.address();
                process.env.DEV_SERVER_URL = `http://${address.address}:${address.port}`;
                process.env.VITE_DEV_SERVER_PORT = address.port
                handleDev(builderOptions)
            })
        },
        closeBundle: () => {
          handleBuild(builderOptions)
        }
    }
}


async function handleDev(options) {
    const { mainDir, devConfig, main,publicAssetsDir } = options;
    const { inspectPort = 5858 } = devConfig;
    const esbuildOptions = await createEsbuildOptions(options);
    // 提前清空后端目标文件夹 
    await clean(mainDir);
    await cp(publicAssetsDir, join(mainDir, basename(publicAssetsDir)), { recursive: true });
    let child: ChildProcess;
    build({
        ...esbuildOptions
    }).then(async() => {   
        if (child) child.kill(); 
        console.log('Electron is running:', join(mainDir, `${main}.js`))
        child = await runMainProcess(join(mainDir, `${main}.js`), inspectPort)
        child.on("exit", () => {
          process.exit();
        });
    })
}

async function handleBuild(options) {
  const { appDir, main, mainDir, electronConfig, packageConfig, publicAssetsDir } = options;
  const {buildConfig} = electronConfig
  const esbuildOptions = await createEsbuildOptions(options);
  const electronBuilderConfig = getElectronBuilderConfig(buildConfig)
  // 提前清空后端目标文件夹 
  await clean(mainDir);
  await cp(publicAssetsDir, join(mainDir, basename(publicAssetsDir)), { recursive: true });
  if (!existsSync(appDir)) {
    mkdirSync(appDir, {recursive:true});
  }
  packageConfig.main = `main/${main}.js`;
  writeFileSync(join(appDir, 'package.json'), JSON.stringify(packageConfig, null, 2));
  build({
    ...esbuildOptions,
    minify: true,// 压缩代码
    keepNames: true, // 保持原有名字
  }).then(async () => {
    await electronBuilder({
      config: electronBuilderConfig
    });
  })
}

async function runMainProcess(mainFile: string, inspectPort: number) {
    return spawn(electron as any, [`--inspect=${inspectPort}`, mainFile], { stdio: 'inherit' });
};


async function clean(destDir: string) {
  if (existsSync(destDir)) {
    await rm(destDir, {recursive: true});
  }
}