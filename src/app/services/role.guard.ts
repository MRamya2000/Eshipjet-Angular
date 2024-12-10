import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { SharedService } from './ship-now/shared.service';
import { switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private router: Router, private sharedService: SharedService) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.sharedService.mappedRoleDetails$.pipe(
      switchMap((roleAccessData) => {
        if (!roleAccessData && roleAccessData?.token != window.sessionStorage.getItem('X-Token') ) {
          this.router.navigate(['/unauthorized']);
          return of(false);
        }

        const routePath = state.url;
        const matchedPath = roleAccessData?.data?.find((item) => item.path === routePath);

        if (matchedPath && matchedPath.visible) {
          return of(true); // Allow access
        } else {
          this.router.navigate(['/unauthorized']);
          return of(false); // Deny access
        }
      })
    );
  }
}
