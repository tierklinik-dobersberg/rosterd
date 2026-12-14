import { NgIcon } from '@ng-icons/core';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterModule, RouterOutlet } from '@angular/router';
import { NgIconsModule } from '@ng-icons/core';
import { moveInOutAnimation } from '@tierklinik-dobersberg/angular/animations';
import { LayoutService } from '@tierklinik-dobersberg/angular/layout';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { filter } from 'rxjs';
import { UserAvatarPipe, UserLetterPipe } from '@tierklinik-dobersberg/angular/pipes';
import { environment } from '../environments/environment';
import { TkdContainerSizeDirective } from '@tierklinik-dobersberg/angular/container';
import { injectCurrentUserIsAdmin } from './common/profile.service';
import { AppHeaderOutletDirective, AppHeaderOutletService } from './header-outlet.directive';
import { TkdRoster2Module } from './roster2/roster2.module';
import { DevSizeOutlineComponent } from './size-outline/size-outline';
import { injectCurrentProfile } from '@tierklinik-dobersberg/angular/behaviors';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NzAvatarModule,
    TkdRoster2Module,
    RouterModule,
    NzIconModule,
    NgIconsModule,
    NgIcon,
    HlmButtonImports,
    NzDrawerModule,
    TkdContainerSizeDirective,
    HlmToasterImports,
    HlmAvatarImports,
    UserLetterPipe,
    DevSizeOutlineComponent,
    AppHeaderOutletDirective,
    UserAvatarPipe,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    moveInOutAnimation,
  ]
})
export class AppComponent implements OnInit {
  protected readonly accountServer = environment.accountService;
  protected readonly mainApplication = environment.mainApplication;
  protected readonly router = inject(Router);
  protected readonly route = inject(ActivatedRoute)
  protected readonly layout = inject(LayoutService);

  protected readonly _outlet = (() => {
    const service = inject(AppHeaderOutletService);

    return computed(() => service.outlet());
  })();

  drawerVisible = false;

  closeDrawer() {
    this.drawerVisible = false;
  }

  protected readonly _isRosterView = signal(false);
  protected readonly _profile = injectCurrentProfile()
  protected readonly _isAdmin = injectCurrentUserIsAdmin()

  ngOnInit() {
    this.router
      .events
      .pipe(
        filter(evt => evt instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.drawerVisible = false;

        this._isRosterView.set(
          this.router.routerState.snapshot.url.startsWith('/roster/view')
          || this.router.routerState.snapshot.url.startsWith('/roster/plan')
        );
      })
  }
}
