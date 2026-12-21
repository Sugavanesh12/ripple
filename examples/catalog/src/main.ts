import {Component} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideRouter, RouterOutlet} from '@angular/router';
import {Catalog} from './catalog';
import {Basket} from './basket';

@Component({selector:'shop-root', imports:[RouterOutlet], template:'<main><router-outlet /></main>'})
class Shop {}

bootstrapApplication(Shop, {providers:[provideRouter([
  {path:'catalog', component:Catalog},
  {path:'basket', component:Basket},
])]});
