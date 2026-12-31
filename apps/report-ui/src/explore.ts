import {Component, signal} from '@angular/core';
import {bikeError, confirmation, unnamedButton} from './explore-data';
import {bookingStory} from './story-data';

@Component({
  selector: 'ripple-explore',
  templateUrl: './explore.html',
  styleUrl: './explore.css'
})
export class Explore {
  readonly examples = [
    {key: 'api', label: 'API request', short: 'API', detail: 'The confirmation total changed', color: '#bfa6ff'},
    {key: 'console', label: 'Console error', short: 'Console', detail: 'Selecting a bike logged an error', color: '#ff9b99'},
    {key: 'a11y', label: 'Accessibility', short: 'Accessibility', detail: 'A button had no accessible name', color: '#70dfd1'},
    {key: 'visual', label: 'Visual change', short: 'Visual', detail: 'The displayed fare went up', color: '#8fbaff'}
  ] as const;
  readonly selected = signal<typeof this.examples[number]['key']>('api');
  readonly confirmation = confirmation;
  readonly bike = bikeError;
  readonly button = unnamedButton;
  readonly story = bookingStory;
  readonly review = bookingStory.steps[3];
  readonly benchmark = 'https://github.com/Sugavanesh12/ripple/blob/main/benchmark/RESULTS.md#after-fix';
}
