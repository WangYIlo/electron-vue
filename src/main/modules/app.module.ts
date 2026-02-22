import { Module } from '@nestjs/common';
import { ElectronModule} from "nestron-core/lib/main";;
import { ClientModule } from './client/client.module';
import { join } from 'path';


@Module({
    imports: [ClientModule ,ElectronModule.forRoot({
        devServerUrl: process.env.DEV_SERVER_URL,
        windowOptions: {
            width: 1600,
            height: 900,
            autoMaximize: true,
            minWidth: 800,
            minHeight: 600,
            isMain: true,
            title: "",
            // frame:true,
            // webPreferences: {
            //     // preload: join(__dirname,'assets/preload.js'),
            //     sandbox: false,
            // },
          }
    })]
})
export class AppModule {}

