import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmModal {
  readonly visible = input.required<boolean>();
  readonly productName = input.required<string>();
  readonly cancelled = output<void>();
  readonly confirmed = output<void>();
}
