import { Body, Controller, Get, Post, Req, Res, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ClientService } from "./client.service";
import { FileInterceptor } from "@nestjs/platform-express";
import { getRuntime,ipcHelper } from "nestron-core/lib/main";
import { app } from "electron";
import path from "path";


@Controller('client')
export class ClientController {
    constructor(
        private clientService: ClientService
    ){}


    async onApplicationBootstrap() {
        // 打开托盘设置
        const iconPath = path.join(__dirname, `/assets/tray-icon.png`)
                console.log(iconPath,'onApplicationBootstrap')
        const trayMenuTemplate = [
            {
                label: '退出',
                click: () => {
                    app.quit();
                }
            }
        ];
        await getRuntime().createTray(iconPath,trayMenuTemplate,'electorn-vue 测热版')
                getRuntime().setCloseToTray(true)
        ipcHelper.registerAction("test", async (payload)=>{
                console.log("test",payload);
          });
        await getRuntime().saas.start(1333);
    }

    @Get()
    clientTest() {
        console.log('clientTest');
        return this.clientService.clientTest('get')
    }


    @Get('tray')
    getTray() {
        console.log(getRuntime().getTrayEnabled(),'1231');
        
       return getRuntime().getTrayEnabled()
    }

    @Post('tray')
    hadnleTray(@Body("trayOn") trayOn,@Req() req) {
        getRuntime().setCloseToTray(trayOn)
    }

    @Post('post')
    clientTestPost(@Body("data") data,@Req() req) {
        console.log(data,'clientTestPost');
        // return res.redirect('/client')
        return this.clientService.clientTest('post')
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    upload(
        @UploadedFile() file,
        @Body() body
    ) {
        console.log('body:', body);
        console.log('file:', file.originalname, file.size);
        return { ok: true };
    }

    @Post('compressed')
    handleCompressedJson(@Body() body, @Req() req) {
        console.log('✅ 收到解压后的 JSON 数据:', body);
        return {
            success: true,
            message: 'Gzip request body successfully decompressed and parsed!',
            received: body,
        };
    }
}