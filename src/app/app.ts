import { Component } from '@angular/core';
import { ProductosComponent } from './components/productos/productos';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ProductosComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {}