import { Component, inject } from '@angular/core';
import { LoadingService } from '../../../core/services/loading';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  imports: [MatProgressSpinnerModule],
  selector: 'app-spinner',
  styleUrl: './spinner.scss',
  templateUrl: './spinner.html',
})
export class Spinner {
  protected readonly _loadingService = inject(LoadingService);
}
