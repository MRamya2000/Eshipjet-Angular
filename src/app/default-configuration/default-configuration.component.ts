import { Component } from '@angular/core';

@Component({
  selector: 'app-default-configuration',
  templateUrl: './default-configuration.component.html',
  styleUrls: ['./default-configuration.component.scss'],
})
export class DefaultConfigurationComponent {

  profileflag: boolean = false;
  ConfigKey='carrierconfiguration'
  routingGuide: boolean = false;  
}
