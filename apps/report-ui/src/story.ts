import {Component, signal} from '@angular/core';
import {Explore} from './explore';
import {bookingStory} from './story-data';

@Component({
  imports: [Explore],
  selector: 'ripple-overview',
  templateUrl: './story.html',
  styleUrl: './story.css'
})
export class Story {
  readonly story = bookingStory;
  readonly review = this.story.steps[3];
  readonly selected = signal(this.review);
  readonly sample = '?report=replay/report.json';
}
