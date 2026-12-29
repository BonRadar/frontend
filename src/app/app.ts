import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Korenska komponenta: glava aplikacije in prostor za strani. */
@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
