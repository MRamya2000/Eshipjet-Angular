import { Component, OnInit } from '@angular/core';
import * as L from 'leaflet'; // Import Leaflet

@Component({
  selector: 'app-map-dialog',
  template: `
    <div id="map" style="height: 400px; width: 100%;"></div> <!-- Map container -->
  `,
  styleUrls: ['map-dialog.component.css']
})
export class MapDialogComponent implements OnInit {

  ngOnInit() {
    // Initialize the map when the dialog opens
    setTimeout(() => {
      const map = L.map('map').setView([51.505, -0.09], 13); // Set initial view of the map

      // Add OpenStreetMap tile layer to the map
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      // You can add a marker or any other feature
      L.marker([51.505, -0.09]).addTo(map)
        .bindPopup('A pretty CSS3 popup.<br> Easily customizable.')
        .openPopup();
    }, 500);  // Delay to ensure map loads after the dialog is opened
  }
}
