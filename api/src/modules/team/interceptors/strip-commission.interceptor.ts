import {
  Injectable, NestInterceptor, ExecutionContext, CallHandler
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class StripCommissionInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { user } = req;

    const isAdmin = user && user?.roles?.some((r: string) => r === 'admin' || r === 'sub-admin');

    if (!isAdmin && req && req.body && Object.prototype.hasOwnProperty.call(req.body, 'commission')) {
      delete req.body.commission;
    }

    return next.handle();
  }
}
