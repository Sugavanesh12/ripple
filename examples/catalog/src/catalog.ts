import {Component} from '@angular/core';
import {price} from './price';

@Component({template:'<h1>Stationery</h1><p>Notebook USD {{price}}</p>'})
export class Catalog { readonly price = price; }
