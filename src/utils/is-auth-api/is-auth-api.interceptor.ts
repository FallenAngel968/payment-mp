import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  HttpException,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class IsAuthApiInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const [req, res] = context.getArgs();
    const { digybotauthheaders } = req.headers;

    try {
      if (!digybotauthheaders) throw new HttpException('No_auth_headers', 401);

      req.settings = JSON.parse(digybotauthheaders.toString());
      return next.handle();
    } catch (error) {
      throw new HttpException('No_auth_headers', 401);
    }
  }
}
