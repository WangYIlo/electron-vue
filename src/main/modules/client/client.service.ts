import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class ClientService {
    private readonly logger = new Logger('xxx');
    clientTest(type){
        // console.log(logger);
        console.log(require.resolve('@nestjs/common'),'ClientService');
        this.logger.log(new Error("123"),'xxx');
        // // this.logger.fatal('fatal');
        // this.logger.error('error');
        // this.logger.warn('warn');
        // this.logger.debug('发生错误', '附加信息');
        // this.logger.verbose('发生错误', '附加信息');
        return {
            name:"123",
            test:"456",
            type
        }
    }
}