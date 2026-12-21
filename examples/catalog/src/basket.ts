import {Component} from '@angular/core';
import {price} from './price';

@Component({template:'<h1>Basket</h1><p>Subtotal USD {{price}}</p><button (click)="ready=true">Checkout</button>@if(ready){<p role="status">Ready</p>}'})
export class Basket {
  readonly price = price;
  ready = false;
}
