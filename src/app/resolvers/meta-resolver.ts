import { Injectable } from '@angular/core';
import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { Meta } from '../services/meta-services/meta';

@Injectable({ providedIn: 'root' })
export class MetaResolver implements Resolve<any> {
  constructor(private metaService: Meta) {}

  resolve(route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<any> {
    const slug = route?.routeConfig?.path;
    console.log('MetaResolver slug:', slug);
    return this.metaService.getMetaSettings(slug?slug:"home");
  }
}
