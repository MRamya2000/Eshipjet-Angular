import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  constructor() { }

  // Method to set an item in localStorage
  setItem(key: string, value: any): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Method to get an item from localStorage
  getItem<T>(key: string): T | null {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  }

  // Method to remove an item from localStorage
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  // Method to clear all localStorage
  clear(): void {
    localStorage.clear();
  }
}
