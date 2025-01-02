import { Component, Input, OnChanges, SimpleChanges, OnInit } from '@angular/core';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-view.component.html',
  styleUrls: ['./pdf-view.component.scss'],
})
export class PdfViewerComponent implements OnInit, OnChanges {
  @Input() src: string | null = null;

  constructor() {}

  ngOnInit(): void {
    console.log('PdfViewerComponent Initialized');
    console.log('Initial src value:', this.src);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) {
      console.log('src Input Changed:', changes['src'].currentValue);
    }
  }
}
