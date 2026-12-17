import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-bp-header',
  templateUrl: './bp-header.html',
  styleUrl: './bp-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BpHeader {}
