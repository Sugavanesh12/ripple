import {ViewportScroller} from '@angular/common';
import {afterNextRender, Component, inject, signal} from '@angular/core';
import {Explore} from './explore';
import {bookingStory} from './story-data';

@Component({
  imports: [Explore],
  selector: 'ripple-overview',
  host: {'(window:hashchange)': 'updateFragment()'},
  templateUrl: './story.html',
  styleUrl: './story.css'
})
export class Story {
  readonly story = bookingStory;
  readonly review = this.story.steps[3];
  readonly selected = signal(this.review);
  readonly sample = '?report=replay/report.json';
  // Resolve against the current page so the base tag cannot drop its query string.
  readonly exploreHref = new URL('#explore', location.href).href;
  fragment = location.hash;

  constructor() {
    const viewport = inject(ViewportScroller);
    // On a direct visit the browser may look for the fragment before Angular renders it.
    afterNextRender(() => {
      if (this.fragment === '#explore') viewport.scrollToAnchor('explore');
    });
  }

  updateFragment() {
    this.fragment = location.hash;
  }
}
