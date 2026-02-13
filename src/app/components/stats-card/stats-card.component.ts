import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stats-card',
  templateUrl: './stats-card.component.html',
  styleUrls: ['./stats-card.component.scss']
})
export class StatsCardComponent {
  @Input() title: string = '';
  @Input() value: number = 0;
  @Input() icon: string = 'pi-info-circle';
  @Input() color: string = 'primary';
  @Input() trend?: number;
  @Input() trendLabel?: string;
}