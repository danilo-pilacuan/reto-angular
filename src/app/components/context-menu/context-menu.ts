import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-context-menu',
  templateUrl: './context-menu.html',
  styleUrl: './context-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextMenu {
  readonly open = input.required<boolean>();
  readonly editSelected = output<void>();
  readonly deleteSelected = output<void>();
  readonly closed = output<void>();
}
