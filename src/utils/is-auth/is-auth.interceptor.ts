import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class IsAuthInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const [req, res] = context.getArgs();
    const { digybotauthheaders } = req.headers;

    try {
      if (!digybotauthheaders) throw new HttpException('No_auth_headers', 401);

      req.user = JSON.parse(digybotauthheaders.toString());

      // Uncomment this if you need it for testing or any other purpose
      
        // req.user = {
        //   id: '76093',
        //   profile: 'admin',
        //   sudo: true,
        //   organizacion: 11
        // };
      

      console.log(req.user);

      return next.handle();
    } catch (error) {
      throw new HttpException('No_auth_headers', 401);
    }
  }
}
