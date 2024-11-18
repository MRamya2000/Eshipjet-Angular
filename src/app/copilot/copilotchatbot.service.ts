import { ChangeDetectorRef, Component, Injectable } from '@angular/core';
import {
  Observable,
  retry,
  Subject,
  of,
  BehaviorSubject,
  forkJoin,
} from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ERPSHIPService } from '../erpship.service';
import { MessageService } from 'primeng/api';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { ShipNowService } from '../services/ship-now/ship-now.service';
import { CopilotAuthService } from '../services/copilot-auth.service';
import { environment } from 'src/environments/environment';
import { ImageItem } from '@ngx-gallery/core';
import { UtilityService } from './utility.service';
import { LoadingService } from '../services/loading-service.service';

export class Message {
  constructor(
    public author: string,
    public content: any,
    public type: string
  ) {}
}
@Injectable({ providedIn: 'root' })
export class CopilotchatbotService {
  shiprequest: any = {};
  base64Image: string = '';
  showImage: boolean = false;
  imagecode: any = '';
  LocationMasterData: any;
  Original_LocationMasterData: any;
  shipment: any = {};
  FreightShopResult: any[] = [];
  currentSelectedLocationid: any = {};
  activeBoxes: number[] = [];
  private imageUrlSubject = new BehaviorSubject<string>('');
  public imageUrl$ = this.imageUrlSubject.asObservable();

  private imageshowsub = new BehaviorSubject<boolean>(false);
  public imageshow = this.imageshowsub.asObservable();

  private showratecard = new BehaviorSubject<any>([]);
  public showrate = this.showratecard.asObservable();

  private columnWidthsSubject = new BehaviorSubject<
    [{ [key: string]: number }, string]
  >([{}, '']);
  // columnWidths$ = this.columnWidthsSubject.asObservable();
  messages: Message[] = [];

  constructor(
    private loadingService: LoadingService,
    private xfservice: ERPSHIPService,
    public messageService: MessageService,
    private http: HttpClient,
    private sanitizer: DomSanitizer,
    private datePipe: DatePipe,
    private ShipNowService: ShipNowService,
    private copilotAuthService: CopilotAuthService,
    private cdr: ChangeDetectorRef,
    private utilityService: UtilityService
  ) {}

  conversation = new Subject<Message[]>();
  image = new Subject<any>();
  checkspc: Boolean;
  messageMap: any = {
    Hi: 'Hello',
    'Who are you?': 'My name is Test Sat Bot',
    'What is your role?': 'Just guide for the user',
    defaultmsg: "I can't understand your text. Can you please repeat",
  };

  setRates(showrate: any[]): void {
    this.showratecard.next(showrate);
  }

  handleMissingTransitDays(data: any[]): any[] {
    return data.map((item) => {
      if (!item.transitDay) {
        item.transitDay = '1'; // Set default value for missing transitDay
      }
      return item;
    });
  }

  formatDateTime(data: any[]): any[] {
    return data.map((item) => {
      //if (!item.expectedDeliveryDate) {
      item.expectedDeliveryDate =
        this.datePipe.transform(
          item?.expectedDeliveryDate,
          'yyyy-MM-dd HH:mm:ss'
        ) || ''; // Set default value for missing transitDay

      //}
      //return item;
    });
  }

  /////////////////////////////Paccurate Changes//////////////////////////////////////
  toggleBox(id: number): void {
    const boxElems = document.querySelectorAll(`[data-volume-index="${id}"]`);
    boxElems.forEach((elem) => {
      elem.classList.toggle('shape-hidden');
    });
  }

  incomingitems: any = [];
  totitemsandboxes = [];
  getpaccurateinfo(delitems: any[]): Observable<void> {
    this.incomingitems = [];
    // Example of returning an Observable
    return new Observable((observer) => {
      // Simulate async call
      setTimeout(() => {
        interface Dimensions {
          x: number;
          y: number;
          z: number;
        }

        interface ItemSet {
          refId: number;
          color: string;
          weight: number;
          name: string;
          dimensions: Dimensions;
          quantity: number;
        }

        interface Config {
          layFlat: boolean;
          interlock: boolean;
          corners: boolean;
          itemSets: ItemSet[];
          usableSpace: number;
          boxTypeSets: string[];
          eye: Dimensions;
          packOrigin: Dimensions;
          zone: number;
          random: boolean;
          n: number;
          randomMaxDimension: number;
          randomMaxWeight: number;
          seed: boolean;
          imgSize: number;
          template: string;
          coordOrder: number[];
          cohortPacking: boolean;
          cohortMax: number;
          allowableOverhang: number;
          placementStyle: string;
        }

        delitems.forEach((item, index) => {
          let i = index;
          let dimname = '';
          let dimvalue = {};
          let color = '';
          // if(item.Dimension == "Small Box" || item.Dimension == "Box A")
          // {
          //   //dimname = "smaller box"
          //   dimname = item.Description
          //   dimvalue = {x: 1, y: 2, z: 1}
          //   color = "darkorange"
          // }
          // if(item.Dimension == "Medium Box" || item.Dimension == "Box B")
          // {
          //     //dimname = "medium box"
          //     dimname = item.Description
          //     dimvalue = {x: 4, y: 4, z: 4}
          //     color = "green"
          // }
          // if(item.Dimension == "Large Box" || item.Dimension == "Box C")
          // {
          //     //dimname = "larger box"
          //     dimname = item.Description
          //     dimvalue = {x: 10, y: 10, z: 10}
          //     color = "indigo"
          // }

          if (
            item.Dimension == 'Small Box' ||
            item.Dimension == 'Box A' ||
            item.Dimension == '10X10X10' ||
            item.Dimension == '50X21X142' ||
            item.Dimension == '50x21x142'
          ) {
            dimname = item.Description;
            dimvalue = { x: 1, y: 2, z: 1 };
            color = 'darkorange';
          } else if (
            item.Dimension == 'Medium Box' ||
            item.Dimension == 'Box B' ||
            item.Dimension == '15X10X15' ||
            item.Dimension == '52X22X145' ||
            item.Dimension == '52x22x145'
          ) {
            dimname = item.Description;
            dimvalue = { x: 4, y: 4, z: 4 };
            color = 'green';
          } else if (
            item.Dimension == 'Large Box' ||
            item.Dimension == 'Box C' ||
            item.Dimension == '40X30X40' ||
            item.Dimension == '48X20X145' ||
            item.Dimension == '48x20x145'
          ) {
            dimname = item.Description;
            dimvalue = { x: 10, y: 10, z: 10 };
            color = 'indigo';
          } else {
            dimname = item.Description;
            dimvalue = { x: 1, y: 2, z: 1 };
            color = 'darkorange';
          }

          this.incomingitems.push({
            refId: i,
            color: color,
            weight: Number(item.UnitWeight),
            name: dimname,
            dimensions: dimvalue,
            quantity: Number(item.Quantity),
          });
          // Calculate total quantity from incoming items
          let totalQuantity = this.incomingitems.reduce(
            (total, currentItem) => {
              return currentItem.quantity; // Accumulate the quantity
            },
            0
          );

          // Determine the starting point for the next set of numbers
          let currentMax =
            this.totitemsandboxes.length > 0
              ? this.totitemsandboxes[this.totitemsandboxes.length - 1]
              : 0;

          // Push values from currentMax + 1 to currentMax + totalQuantity into totitemsandboxes
          for (let i = currentMax + 1; i <= currentMax + totalQuantity; i++) {
            this.totitemsandboxes.push(i);
          }

          // Update the currentMax after pushing the first set of numbers
          currentMax = this.totitemsandboxes[this.totitemsandboxes.length - 1];
        });
        // After the loop, continue with delitems.length
        let currentMax =
          this.totitemsandboxes.length > 0
            ? this.totitemsandboxes[this.totitemsandboxes.length - 1]
            : 0;

        // Push values from currentMax + 1 to currentMax + delitems.length
        for (
          let i = currentMax + 1;
          i <= currentMax + delitems.length + 2;
          i++
        ) {
          this.totitemsandboxes.push(i);
        }
        const config: Config = {
          layFlat: false,
          interlock: false,
          corners: true,
          // itemSets: [
          //   {
          //     refId: 0,
          //     color: "darkorange",
          //     weight: 1,
          //     name: "smaller box",
          //     dimensions: { x: 1, y: 2, z: 1 },
          //     quantity: 15,
          //   },
          //   {
          //     refId: 1,
          //     color: "indigo",
          //     weight: 10,
          //     name: "larger box",
          //     dimensions: { x: 6, y: 9, z: 3 },
          //     quantity: 5,
          //   },
          // ],
          itemSets: this.incomingitems,
          usableSpace: 0.5,
          boxTypeSets: ['usps', 'fedex'],
          eye: { x: 1, y: 1, z: 1 },
          packOrigin: { x: 0, y: 0, z: 0 },
          zone: 0,
          random: false,
          n: 5,
          randomMaxDimension: 30,
          randomMaxWeight: 30,
          seed: false,
          imgSize: 400,
          template: 'demo.tmpl',
          coordOrder: [0, 1, 2],
          cohortPacking: false,
          cohortMax: 2,
          allowableOverhang: -1,
          placementStyle: 'default',
        };

        //console.log("ListofItems: " + JSON.stringify(config));

        const hideBoxes = (): void => {
          const parents = document.querySelectorAll<SVGSVGElement>('svg');
          parents.forEach((svg) => {
            svg.childNodes.forEach((element) => {
              if ((element as Element).tagName === 'polygon') {
                (element as Element).classList.add('shape-hidden');
              }
            });
          });
        };

        interface BoxItem {
          id: string;
          index: number;
          color: string;
        }

        interface Sku {
          refId: number;
          name: string;
          weight: number;
          dimensions: number[];
          boxItems: BoxItem[];
        }

        const parsedItems = (arr: any[]): Sku[] => {
          const skus: { [key: string]: Sku } = {};
          arr.forEach((element) => {
            element = element.item;
            const id = element.name || element.refId;
            if (typeof skus[id] === 'undefined') {
              skus[id] = {
                refId: element.refId,
                name: element.name,
                weight: element.weight,
                dimensions: element.dimensions
                  ? [
                      element.dimensions.x,
                      element.dimensions.y,
                      element.dimensions.z,
                    ]
                  : [1, 1, 1],
                boxItems: [
                  {
                    id: element.uniqueId,
                    index: element.index,
                    color: element.color,
                  },
                ],
              };
            } else {
              skus[id].boxItems.push({
                id: element.uniqueId,
                index: element.index,
                color: element.color,
              });
            }
          });
          return Object.keys(skus).map((key) => skus[key]);
        };

        const keyItems = (box: Sku, index: number): string => {
          return `
            <tr>
              <td>
                <ul style="list-style-type:none; margin:0; padding:0;" class="legend">
                  ${box.boxItems
                    .map(
                      (item) =>
                        `<li data-box-index="${index}" data-volume-index="${item.index}" style="width:20px; height:20px; margin:0 5px 5px 0; float:left; background-color:${item.color}"></li>`
                    )
                    .join('')}
                </ul>
              </td>
              <td>${box.name || box.refId}</td>
              <td>${box.dimensions.join('x')}</td>
              <td>${box.weight}</td>
              <td>${box.boxItems.length}</td>
            </tr>
          `;
        };

        // const generateMarkup = (svg: string, boxes: any): HTMLElement => {
        //   const parsed = parsedItems(boxes.box.items);
        //   const boxId = boxes.box.id;
        //   const layout = document.createElement('div');
        //   const svgWrap = document.createElement('div');
        //   const itemKey = document.createElement('table');
        //   itemKey.innerHTML = `
        //     <tr>
        //       <th>item</th>
        //       <th>name/id</th>
        //       <th>dims</th>
        //       <th>weight</th>
        //       <th>qty</th>
        //     </tr>
        //     ${parsed.map((item) => keyItems(item, boxId)).join('')}
        //   `;
        //   svgWrap.innerHTML = svg;
        //   layout.appendChild(svgWrap);
        //   layout.appendChild(itemKey);
        //   return layout;
        // };

        const generateMarkup = (
          svg: string,
          boxes: any,
          boxLength,
          currentIndex
        ): HTMLElement => {
          const parsed = parsedItems(boxes.box.items);
          const boxId = boxes.box.id;

          // Create the main layout container
          const layout = document.createElement('div');
          layout.style.display = 'flex';
          layout.style.flexDirection = 'column';
          layout.style.alignItems = 'flex-start';
          layout.style.marginBottom = '40px'; // Add some space below each section

          // Create a wrapper for the svg and table
          const boxWrapper = document.createElement('div');
          boxWrapper.style.display = 'flex';
          boxWrapper.style.justifyContent = 'space-between'; // Align SVG and table side by side
          boxWrapper.style.width = '100%';
          boxWrapper.style.alignItems = 'center'; // Ensure the SVG and table align at the top
          boxWrapper.style.position = 'relative';

          // Create the SVG wrapper
          const svgWrap = document.createElement('div');
          svgWrap.style.flex = '1'; // Allow the SVG to take up part of the space
          svgWrap.innerHTML = svg;

          // Create the Index Number wrapper
          const boxNumWrap = document.createElement('div');
          boxNumWrap.innerHTML = currentIndex + 1;
          boxNumWrap.classList.add('pack-num');

          // Create the table for item details
          const itemKey = document.createElement('table');
          itemKey.style.flex = '1'; // Allow the table to take up the remaining space
          itemKey.style.borderCollapse = 'collapse';
          itemKey.style.width = '100%';
          itemKey.style.height = 'auto'; // Ensure table height is based on content
          itemKey.style.margin = '0'; // Prevent margins

          // Create table headers and rows
          itemKey.innerHTML = `
            <thead>
              <tr>
                <th>Item</th>
                <th>Item Desc</th>
                <th>Dims</th>
                <th>Weight</th>
                <th>Qty</th>
              </tr>
            </thead>
            <tbody>
              ${parsed.map((item) => keyItems(item, boxId)).join('')}
            </tbody>
          `;

          // Add both elements (SVG and table) to the wrapper
          boxWrapper.appendChild(svgWrap);
          boxWrapper.appendChild(boxNumWrap);
          boxWrapper.appendChild(itemKey);

          // Add the box wrapper to the layout
          layout.appendChild(boxWrapper);

          // Add a horizontal line (separator) between SVG images
          if (currentIndex !== boxLength) {
            const separator = document.createElement('hr');
            separator.style.width = '100%';
            separator.style.margin = '10px 0'; // Control spacing around the line
            separator.style.border = '1px solid #003366'; // Customize the color of the line if necessary
            layout.appendChild(separator); // Add the separator between the sections
          }

          return layout;
        };

        const activateBox = (
          boxId: string,
          itemId: string,
          toggle: boolean
        ): void => {
          const elems = document.querySelectorAll<SVGElement>(
            `figure[data-box-index="${boxId}"] polygon[data-volume-index="${itemId}"]`
          );
          const parent = document.querySelector<HTMLElement>(
            `figure[data-box-index="${boxId}"]`
          );
          if (toggle) {
            parent?.classList.add('x-ray');
            elems.forEach((item) => item.classList.add('active'));
          } else {
            parent?.classList.remove('x-ray');
            elems.forEach((item) => item.classList.remove('active'));
          }
        };

        const addLegendListeners = (): void => {
          document.querySelectorAll('ul.legend li').forEach((element) => {
            element.addEventListener('mouseenter', (e) => {
              const box = (e.target as HTMLElement).getAttribute(
                'data-box-index'
              );
              const item = (e.target as HTMLElement).getAttribute(
                'data-volume-index'
              );
              if (box && item) activateBox(box, item, true);
            });
            element.addEventListener('mouseleave', (e) => {
              const box = (e.target as HTMLElement).getAttribute(
                'data-box-index'
              );
              const item = (e.target as HTMLElement).getAttribute(
                'data-volume-index'
              );
              if (box && item) activateBox(box, item, false);
            });
          });
        };

        const writeLegend = (json: any): void => {
          const packData = json;
          const index = this.messages.length - 1;
          const target = document.querySelector<HTMLElement>(
            `#pack-list-${index}`
          );
          const svgs = packData.svgs;
          const boxes = packData.boxes;
          boxes.forEach((box: any, index: number) => {
            target?.appendChild(
              generateMarkup(svgs[index], box, boxes.length - 1, index)
            );
          });
          try {
            target.classList.add('svg-viewer');
          } catch {}

          hideBoxes();

          addLegendListeners();
        };

        const request = new XMLHttpRequest();
        const method = 'POST';
        const url = 'https://api.paccurate.io/';
        const packObj = config;
        request.open(method, url, true);
        request.setRequestHeader(
          'Authorization',
          'apikey 6UZlPsHAqp43MMUUU4Zg83yCuiJHTvbz'
        );
        request.setRequestHeader('Content-Type', 'application/json');
        request.onreadystatechange = () => {
          if (request.readyState === XMLHttpRequest.DONE) {
            const status = request.status;
            if (status === 0 || (status >= 200 && status < 400)) {
              try {
                const packResponse = JSON.parse(request.responseText);

                writeLegend(packResponse);
                //alert("Before");
                // for (let i = 1; i < this.activeBoxes.length-1; i++) {
                //const boxId = this.activeBoxes[i];

                const botMessage = new Message(
                  'bot',
                  this.getsetpbystepboxinfo(),
                  'svg-content'
                );
                // setTimeout(()=>{
                //   this.conversation.next([botMessage]);
                // }, 300);

                //alert("After");

                // setTimeout(() => {
                //   this.toggleBox(1);
                // },  1000);

                // setTimeout(() => {
                //   this.toggleBox(2);
                // },  2500);

                // setTimeout(() => {
                //   this.toggleBox(3);
                // },  4000);

                // setTimeout(() => {
                //   this.toggleBox(4);
                // },  6500);

                // setTimeout(() => {
                //   this.toggleBox(5);
                // },  8000);

                // setTimeout(() => {
                //   this.toggleBox(6);
                // },  9500);
                //}
              } catch (e) {
                alert(e);
                console.error(e);
              }
            } else {
              console.log(status);
            }
          }
        };
        request.send(JSON.stringify(packObj));

        // document.addEventListener('DOMContentLoaded', function () {});
        // observer.next();
        // observer.complete();
      }, 2000);
    });
  }

  getsetpbystepboxinfo() {
    //const newItems = [1, 2, 3, 4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];

    // newItems.forEach(item => {
    //   this.activeBoxes.push(item);
    // });
    this.totitemsandboxes.forEach((item) => {
      this.activeBoxes.push(item);
    });
    for (let i = 1; i < this.activeBoxes.length; i++) {
      setTimeout(() => {
        this.toggleBox(i);
      }, i * 300);
    }
  }

  private cubiscanUrl = 'http://10.1.100.100';

  // Method to trigger the measurement
  triggerMeasurement(): Observable<any> {
    const url = `${this.cubiscanUrl}/csMeasure`; // Replace with the actual endpoint route
    return this.http.get(url);
  }
  ////////////////////////////End Paccurate Changes///////////////////////////////////
  askQuestion(question: string): Observable<any> {
    // Set headers
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const nodeEndpoint: string = `${environment.serviceapiUrl}/`;
    const carrierEndpoint: string = `${environment.scpapiurl}/`;
    const token: any = window.sessionStorage.getItem('X-Token');

    const body = {
      question,
      node_endpoint: nodeEndpoint, // Node endpoint
      carrier_endpoint: carrierEndpoint, // Carrier endpoint
      'X-Token': token, // Token passed as part of the request body if needed
    };
    // const url = `${environment.serviceapiUrl}/shippercopilotai/execute-query`;
    const url = `http://localhost:3000/shippercopilotai/execute-query`;

    // Call the Node.js API (localhost) without a token
    return this.http.post<any>(url, body, { headers });
    // return this.http.post<any>(`http://localhost:3000/shippercopilotai/execute-query`, body, { headers });
  }

  // copilotchatbot.service.ts
  updateConversation(gridData: any[], lastUserInput: string) {
    this.conversation.next([
      new Message(
        'bot',
        {
          content: gridData,
          copilotInputMsg: lastUserInput,
        },
        'copilot-json-array'
      ),
    ]);
  }
  gridData: any;
  // private calculateWidthsAndEmit(data: any[], columnType: any[], elementType: string) {
  //   this.copilotColumns = columnType;
  //   const widths = this.utilityService.calculateColumnWidths(data);
  //   console.log('Calculated column widths:', widths);
  //   this.columnWidthsSubject.next([widths, elementType]); // Emit widths
  // }

  getBotAnswer(msg: string) {
    msg = msg.trim();
    const msgwords: string[] = msg.split(' ');
    console.log('Received Message:', msg);

    const hasSpaces = msg.includes(' ');
    const userMessage = new Message('user', msg, 'text');

    // Send user message to the conversation
    setTimeout(() => this.conversation.next([userMessage]), 200);

    if (msg.toLowerCase().includes('png')) return;
    this.askQuestion(msg).subscribe({
      next: (data) => {
        if (data.hasOwnProperty('type') && data.type === 'RATE') {
          this.processFreightShop(data.message);
          this.checkspc = hasSpaces;
        }
        // else {
        //   const botMessage = new Message(
        //     'bot',
        //     this.getShipReqByDocNo(msg, 'RATE'),
        //     'text'
        //   );
        //   setTimeout(() => {
        //     this.conversation.next([botMessage]);
        //   }, 2000);
        // }
      },
    });
    if (msgwords[0].toLowerCase() === 'shipto') {
      // Normalize the message to check for spaces or formatting
      if (msg.toLowerCase().includes('ship to')) {
        this.checkspc = true; // Handle cases with spaces like "ship to"
      }

      console.log(msgwords);
      this.shipByName(msgwords); // Call the shipByName method
    } else if (msgwords[0].toLowerCase() === 'batchship') {
      // Normalize the message to check for spaces or formatting
      if (msg.toLowerCase().includes('ship to')) {
        this.checkspc = true; // Handle cases with spaces like "ship to"
      }

      console.log(msgwords);
      this.shipByName(msgwords); // Call the shipByName method
    } else if (
      msgwords[0] == 'SHIP' ||
      msgwords[0] == 'ship' ||
      msgwords[0] == 'Ship'
    ) {
      if (msg.includes(' ')) {
        this.checkspc = true;
      }

      if (this.checkspc) {
        const words: string[] = msg.split(' ');
        const userMessage = new Message('user', msg, 'text');
        setTimeout(() => {
          // this.conversation.next([userMessage]);
        }, 200);

        this.getShipReqByDocNo(words[1], 'SHIP');
      } else {
        const botMessage = new Message(
          'bot',
          this.getShipReqByDocNo(msg, 'SHIP'),
          'text'
        );
        setTimeout(() => {
          this.conversation.next([botMessage]);
        }, 2000);
      }
    } else if (
      msgwords[0] == 'PACKSHIP' ||
      msgwords[0] == 'Pack&Ship' ||
      msgwords[0] == 'PackShip' ||
      msgwords[0] == 'PackAndShip'
    ) {
      if (msg.includes(' ')) {
        this.checkspc = true;
      }

      if (this.checkspc) {
        const words: string[] = msg.split(' ');
        const userMessage = new Message('user', msg, 'text');
        setTimeout(() => {
          this.conversation.next([userMessage]);
        }, 200);

        setTimeout(() => {
          const botMessage = new Message('bot', '', 'svg-content');
          this.conversation.next([botMessage]);
        }, 1000);

        const abc: any[] = [];
        setTimeout(() => {
          //this.getpaccurateinfo(abc).subscribe(() => {});
          this.getShipReqByDocNo(words[1], 'PACKSHIP');
        }, 2000);
      } else {
        const botMessage = new Message('bot', 'Invalid Entry!', 'text');
        setTimeout(() => {
          this.conversation.next([botMessage]);
        }, 2000);
      }
    } else if (msgwords[0].toLowerCase() === 'shipto') {
      if (msg.toLowerCase().includes('ship to')) this.checkspc = true;
      this.shipByName(msgwords);
    } else if (this.containsKeyword(msgwords[0], ['ship', 'SHIP'])) {
      this.checkspc = hasSpaces;
      if (this.checkspc) {
        const words = msg.split(' ');
        this.getShipReqByDocNo(words[1], 'SHIP');
      } else {
        this.sendBotResponse(this.getShipReqByDocNo(msg, 'SHIP'));
      }
    } else if (
      this.containsKeyword(msgwords[0], [
        'PACKSHIP',
        'PackShip',
        'Pack&Ship',
        'PackAndShip',
      ])
    ) {
      this.handlePackShipRequest(msg, msgwords, 'PACKSHIP');
    } else if (this.containsKeyword(msgwords[0], ['PACK', 'Pack'])) {
      this.handlePackShipRequest(msg, msgwords, 'PACK');
    } else if (msg.toLowerCase() === 'hello' || msg.toLowerCase() === 'hi') {
      this.sendBotResponse('Welcome to ShipperCopilot');
    }
    //  if (
    //   msg.includes('TRACK') ||
    //   msg.includes('Track') ||
    //   msg.includes('track')
    // ) {
    //   // this.messages.push({
    //   //   author: 'user',
    //   //   content: this.value,
    //   //   type: 'text',
    //   // });
    //   const words = msg.split(' ');
    //   this.xfservice.getShipRequest(words[1]).subscribe((data) => {
    //     try {
    //       let getShipStatus = data?.[0]?.details;
    //       if(getShipStatus.HeaderInfo.Status === "Shipped" && (getShipStatus.CarrierDetails['Carrier']?.toLocaleLowerCase()==='fedex' || getShipStatus.CarrierDetails['Carrier']?.toLocaleLowerCase() === 'ups') ){
    //         const selectedCarrierType =
    //         getShipStatus.CarrierDetails['Carrier']?.toLocaleLowerCase();
    //       const payload = this.utilityService.GetStatusPayload(
    //         selectedCarrierType
    //       );
    //       this.xfservice
    //         .getTrackShippingStatus(payload, selectedCarrierType)
    //         .subscribe({
    //           next: (data: any) => {
    //             const dataResult = data[0].length > 0 ? data[0] : data;
    //             const keys = Object.keys(data[0]);
    //             this.gridData = data;
    //             this.gridData = this.gridData.filter((item) => item.TrackingNumber);
    //             // const transfromedData = this.buildDataArray(data, this.utilityService);
    //             this.gridData.forEach(element => {
    //               element.DateTime = this.utilityService.formatDateToMMDDYYYY(element.DateTime)
    //             });
    //             const alignmentKeys = keys.reduce((acc, key) => {
    //               // Check if all values for this key are numeric
    //               const isNumeric = data.every((item) =>
    //                 this.isNumber(item[key])
    //               );
    //               if (isNumeric) {
    //                 acc[key] = true; // Store alignment as 'right' for numeric keys
    //               } else {
    //                 acc[key] = false; // Default to 'left' alignment for non-numeric keys
    //               }
    //               return acc;
    //             }, {});
    //             // this.calculateWidthsAndEmit(this.gridData, 'copilot-simple-json-array')

    //             const columnWidth =
    //               this.utilityService.calculateColumnWidths(data);
    //             this.conversation.next([
    //               new Message(
    //                 'bot',
    //                 {
    //                   keys: keys,
    //                   content: this.gridData,
    //                   copilotInputMsg: msg,
    //                   columnWidths: columnWidth,
    //                   alignmentKeys: alignmentKeys,
    //                 },
    //                 'copilot-simple-json-array'
    //               ),
    //             ]);
    //           },
    //           error: (err) => {
    //             console.error('Error fetching shipping status:', err);
    //           },
    //         });
    //       }else{
    //         this.sendBotResponse('No Tracking Details Found');
    //       }

    //     } catch (error) {}
    //   });

    //   // if (words[1] == 'DL0000000085') {
    //   //   //setTimeout(()=>{
    //   //   this.carrierNamefedex = 'FedEx';
    //   //   let custommsg: any =
    //   //     'Tracking details provided for Delivery ' +
    //   //     words[1] +
    //   //     ' by ShipperCopilot.';
    //   //   //this.trackmsg = words[1];
    //   //   //DL456789098765
    //   //   this.trackmsgfedex = '411819246142';
    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   //   //}, 200);
    //   //   const data = {
    //   //     shipmentStatus: [
    //   //       {
    //   //         result: {
    //   //           pro: 531041028,
    //   //           billOfLadingNumber: 638157062344974300,
    //   //           purchaseOrder: 'NS',
    //   //           status: 'DELIVERED',
    //   //           statusDateTime: '2023-04-08T03:50:10',
    //   //           comment: '',
    //   //           consignee: {
    //   //             name: 'MARKS FARM',
    //   //             address1: '6314 CANNAN RD',
    //   //             address2: '',
    //   //             city: 'LOWVILLE',
    //   //             state: 'NY',
    //   //             zip: 133674802,
    //   //           },
    //   //           shipper: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           billTo: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           interlineFrom: '',
    //   //           interlineFromPro: '',
    //   //           interlineTo: '',
    //   //           interlineToPro: '',
    //   //           shipmentDetails: { weight: 333, pieces: 1 },
    //   //           statusHistory: {
    //   //             statusDetail: [
    //   //               {
    //   //                 description: 'PICKED UP',
    //   //                 location: 'MANCHESTER, PA',
    //   //                 start: '2023-03-29 14:15:00',
    //   //                 end: '2023-03-29T14:15:00',
    //   //               },
    //   //               {
    //   //                 description: 'DEPARTED TERMINAL',
    //   //                 location: 'YORK, PA',
    //   //                 start: '2023-03-29 19:48:00',
    //   //                 end: '2023-03-29T19:48:00',
    //   //               },
    //   //               {
    //   //                 description: 'ARRIVED AT TERMINAL',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 00:37:00',
    //   //                 end: '2023-03-30T00:37:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 09:03:00',
    //   //                 end: '2023-03-30T09:03:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-31 08:50:00',
    //   //                 end: '2023-03-31T08:50:00',
    //   //               },
    //   //               {
    //   //                 description: 'DELIVERED',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 14:22:00',
    //   //                 end: '2023-03-31T14:22:00',
    //   //               },
    //   //               {
    //   //                 description: 'ETA WINDOW',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 16:22:00',
    //   //                 end: '2023-03-31T17:22:00',
    //   //               },
    //   //             ],
    //   //           },
    //   //         },
    //   //       },
    //   //       {
    //   //         result: {
    //   //           pro: 531041028456789,
    //   //           errorMessage: 'We are unable to find this shipment.',
    //   //         },
    //   //       },
    //   //     ],
    //   //   };
    //   //   const result = data.shipmentStatus[0]?.result;
    //   //   const arraygridData = [
    //   //     {
    //   //       description: 'Picked up',
    //   //       location: 'SUWANEE, GA, US 30024',
    //   //       start: '2024-09-11 19:15:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at FedEx location',
    //   //       location: 'SUWANEE, GA, US 30024',
    //   //       start: '2024-09-11 19:36:00',
    //   //     },
    //   //     {
    //   //       description: 'Shipment arriving On-Time',
    //   //       location: 'SUWANEE, GA, US 30024',
    //   //       start: '2024-09-11 19:46:00',
    //   //     },
    //   //     {
    //   //       description: 'Left FedEx origin facility',
    //   //       location: 'SUWANEE, GA, US 30024',
    //   //       start: '2024-09-11 20:34:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at FedEx location',
    //   //       location: 'CHARLOTTE NC US 28214',
    //   //       start: '2024-09-12 03:13:00',
    //   //     },

    //   //     {
    //   //       description: 'Departed FedEx Location',
    //   //       location: 'CHARLOTTE NC US 28214',
    //   //       start: '2024-09-12 10:31:00',
    //   //     },
    //   //     {
    //   //       description: 'At local FedEx facility',
    //   //       location: 'LADSON SC US 29456',
    //   //       start: '2024-09-13 06:31:00',
    //   //     },
    //   //     {
    //   //       description: 'On FedEx vehicle for delivery',
    //   //       location: 'LADSON SC US 29456',
    //   //       start: '2024-09-13 18:35:00',
    //   //     },
    //   //     {
    //   //       description: 'Delivered',
    //   //       location: 'Huger SC US 29450',
    //   //       start: '2024-09-13 19:05:00',
    //   //     },

    //   //     // Additional rows here...
    //   //   ].map((item, index) => ({
    //   //     ...item,
    //   //     colorClass: this.getColorClass(item.description), // Assign color dots
    //   //   }));

    //   //   //this.showGrid = true;
    //   //   this.messages.push({
    //   //     author: 'bot',
    //   //     content: arraygridData,
    //   //     type: 'json-array-track-fedex',
    //   //   });
    //   // } else if (words[1] == 'DL0000000086') {
    //   //   //setTimeout(()=>{
    //   //   this.carrierNamefedex = 'FedEx';
    //   //   let custommsg: any =
    //   //     'Tracking details provided for Delivery ' +
    //   //     words[1] +
    //   //     ' by ShipperCopilot.';
    //   //   //this.trackmsg = words[1];
    //   //   //DL456789098765
    //   //   this.trackmsgfedex = '415685896990';
    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   //   //}, 200);
    //   //   const data = {
    //   //     shipmentStatus: [
    //   //       {
    //   //         result: {
    //   //           pro: 531041028,
    //   //           billOfLadingNumber: 638157062344974300,
    //   //           purchaseOrder: 'NS',
    //   //           status: 'DELIVERED',
    //   //           statusDateTime: '2023-04-08T03:50:10',
    //   //           comment: '',
    //   //           consignee: {
    //   //             name: 'MARKS FARM',
    //   //             address1: '6314 CANNAN RD',
    //   //             address2: '',
    //   //             city: 'LOWVILLE',
    //   //             state: 'NY',
    //   //             zip: 133674802,
    //   //           },
    //   //           shipper: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           billTo: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           interlineFrom: '',
    //   //           interlineFromPro: '',
    //   //           interlineTo: '',
    //   //           interlineToPro: '',
    //   //           shipmentDetails: { weight: 333, pieces: 1 },
    //   //           statusHistory: {
    //   //             statusDetail: [
    //   //               {
    //   //                 description: 'PICKED UP',
    //   //                 location: 'MANCHESTER, PA',
    //   //                 start: '2023-03-29 14:15:00',
    //   //                 end: '2023-03-29T14:15:00',
    //   //               },
    //   //               {
    //   //                 description: 'DEPARTED TERMINAL',
    //   //                 location: 'YORK, PA',
    //   //                 start: '2023-03-29 19:48:00',
    //   //                 end: '2023-03-29T19:48:00',
    //   //               },
    //   //               {
    //   //                 description: 'ARRIVED AT TERMINAL',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 00:37:00',
    //   //                 end: '2023-03-30T00:37:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 09:03:00',
    //   //                 end: '2023-03-30T09:03:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-31 08:50:00',
    //   //                 end: '2023-03-31T08:50:00',
    //   //               },
    //   //               {
    //   //                 description: 'DELIVERED',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 14:22:00',
    //   //                 end: '2023-03-31T14:22:00',
    //   //               },
    //   //               {
    //   //                 description: 'ETA WINDOW',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 16:22:00',
    //   //                 end: '2023-03-31T17:22:00',
    //   //               },
    //   //             ],
    //   //           },
    //   //         },
    //   //       },
    //   //       {
    //   //         result: {
    //   //           pro: 531041028456789,
    //   //           errorMessage: 'We are unable to find this shipment.',
    //   //         },
    //   //       },
    //   //     ],
    //   //   };
    //   //   const result = data.shipmentStatus[0]?.result;
    //   //   this.gridData = [
    //   //     {
    //   //       description: 'Picked up',
    //   //       location: 'MANCHESTER, PA',
    //   //       start: '2023-03-29 14:15:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed Terminal',
    //   //       location: 'YORK, PA',
    //   //       start: '2023-03-29 19:48:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived At Terminal',
    //   //       location: 'YORK, PA',
    //   //       start: '2023-03-29 19:48:00',
    //   //     },
    //   //     {
    //   //       description: 'Out For Delivery',
    //   //       location: 'YORK, PA',
    //   //       start: '2023-03-29 19:48:00',
    //   //     },
    //   //     {
    //   //       description: 'Delivered',
    //   //       location: 'YORK, PA',
    //   //       start: '2023-03-29 19:48:00',
    //   //     },
    //   //     {
    //   //       description: 'Eta Window',
    //   //       location: 'YORK, PA',
    //   //       start: '2023-03-29 19:48:00',
    //   //     },

    //   //     // Additional rows here...
    //   //   ].map((item, index) => ({
    //   //     ...item,
    //   //     colorClass: this.getColorClass(item.description), // Assign color dots
    //   //   }));

    //   //   //this.showGrid = true;
    //   //   this.messages.push({
    //   //     author: 'bot',
    //   //     content: this.gridData,
    //   //     type: 'json-array-track-fedex',
    //   //   });
    //   // } else if (words[1] == 'DL0000000087') {
    //   //   //setTimeout(()=>{
    //   //   this.carrierNamefedex = 'FedEx';
    //   //   let custommsg: any =
    //   //     'Tracking details provided for Delivery ' +
    //   //     words[1] +
    //   //     ' by ShipperCopilot.';
    //   //   //this.trackmsg = words[1];
    //   //   //DL456789098765
    //   //   this.trackmsgfedex = '778488243438';
    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   //   //}, 200);
    //   //   const data = {
    //   //     shipmentStatus: [
    //   //       {
    //   //         result: {
    //   //           pro: 531041028,
    //   //           billOfLadingNumber: 638157062344974300,
    //   //           purchaseOrder: 'NS',
    //   //           status: 'DELIVERED',
    //   //           statusDateTime: '2023-04-08T03:50:10',
    //   //           comment: '',
    //   //           consignee: {
    //   //             name: 'MARKS FARM',
    //   //             address1: '6314 CANNAN RD',
    //   //             address2: '',
    //   //             city: 'LOWVILLE',
    //   //             state: 'NY',
    //   //             zip: 133674802,
    //   //           },
    //   //           shipper: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           billTo: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           interlineFrom: '',
    //   //           interlineFromPro: '',
    //   //           interlineTo: '',
    //   //           interlineToPro: '',
    //   //           shipmentDetails: { weight: 333, pieces: 1 },
    //   //           statusHistory: {
    //   //             statusDetail: [
    //   //               {
    //   //                 description: 'PICKED UP',
    //   //                 location: 'MANCHESTER, PA',
    //   //                 start: '2023-03-29 14:15:00',
    //   //                 end: '2023-03-29T14:15:00',
    //   //               },
    //   //               {
    //   //                 description: 'DEPARTED TERMINAL',
    //   //                 location: 'YORK, PA',
    //   //                 start: '2023-03-29 19:48:00',
    //   //                 end: '2023-03-29T19:48:00',
    //   //               },
    //   //               {
    //   //                 description: 'ARRIVED AT TERMINAL',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 00:37:00',
    //   //                 end: '2023-03-30T00:37:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 09:03:00',
    //   //                 end: '2023-03-30T09:03:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-31 08:50:00',
    //   //                 end: '2023-03-31T08:50:00',
    //   //               },
    //   //               {
    //   //                 description: 'DELIVERED',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 14:22:00',
    //   //                 end: '2023-03-31T14:22:00',
    //   //               },
    //   //               {
    //   //                 description: 'ETA WINDOW',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 16:22:00',
    //   //                 end: '2023-03-31T17:22:00',
    //   //               },
    //   //             ],
    //   //           },
    //   //         },
    //   //       },
    //   //       {
    //   //         result: {
    //   //           pro: 531041028456789,
    //   //           errorMessage: 'We are unable to find this shipment.',
    //   //         },
    //   //       },
    //   //     ],
    //   //   };
    //   //   const result = data.shipmentStatus[0]?.result;
    //   //   this.gridData = [
    //   //     {
    //   //       description: 'Picked up',
    //   //       location: 'FREMONT CA, US 94538',
    //   //       start: '2024-09-11 19:15:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at FedEx location',
    //   //       location: 'FREMONT CA, US 94538',
    //   //       start: '2024-09-11 19:36:00',
    //   //     },
    //   //     {
    //   //       description: 'Shipment arriving On-Time',
    //   //       location: 'FREMONT CA, US 94538',
    //   //       start: '2024-09-11 19:46:00',
    //   //     },
    //   //     {
    //   //       description: 'Left FedEx origin facility',
    //   //       location: 'FREMONT CA, US 94538',
    //   //       start: '2024-09-11 20:34:00',
    //   //     },
    //   //     {
    //   //       description: 'Customs Clearance - In Progress',
    //   //       location: 'SAN FRANCISCO CA US 94016',
    //   //       start: '2024-09-13 03:13:00',
    //   //     },
    //   //     {
    //   //       description: 'Customs Clearance - Complete',
    //   //       location: 'SAN FRANCISCO CA US 94016',
    //   //       start: '2024-09-13 06:02:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed FedEx Location',
    //   //       location: 'SAN FRANCISCO CA US 94016',
    //   //       start: '2024-09-13 10:31:00',
    //   //     },
    //   //     {
    //   //       description: 'At local FedEx facility',
    //   //       location: 'HYDERABAD TS IND 500086',
    //   //       start: '2024-09-15 06:31:00',
    //   //     },
    //   //     {
    //   //       description: 'On FedEx vehicle for delivery',
    //   //       location: 'HYDERABAD TS IND 500086',
    //   //       start: '2024-09-15 18:35:00',
    //   //     },
    //   //     {
    //   //       description: 'Delivered',
    //   //       location: 'HYDERABAD TS IND 500018',
    //   //       start: '2024-09-15 19:05:00',
    //   //     },

    //   //     // Additional rows here...
    //   //   ].map((item, index) => ({
    //   //     ...item,
    //   //     colorClass: this.getColorClass(item.description), // Assign color dots
    //   //   }));

    //   //   //this.showGrid = true;
    //   //   this.messages.push({
    //   //     author: 'bot',
    //   //     content: this.gridData,
    //   //     type: 'json-array-track-fedex',
    //   //   });
    //   // } else if (words[1] == 'DL0000000088') {
    //   //   //setTimeout(()=>{
    //   //   this.carrierNameups = 'UPS';
    //   //   const words: string[] = this.value.split(' ');
    //   //   let custommsg: any =
    //   //     'Tracking details provided for Delivery ' +
    //   //     words[1] +
    //   //     ' by ShipperCopilot.';
    //   //   //this.trackmsg = words[1];
    //   //   //DL456789098765
    //   //   this.trackmsgups = '1Z846A626673015944';
    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   //   //}, 200);
    //   //   const data = {
    //   //     shipmentStatus: [
    //   //       {
    //   //         result: {
    //   //           pro: 531041028,
    //   //           billOfLadingNumber: 638157062344974300,
    //   //           purchaseOrder: 'NS',
    //   //           status: 'DELIVERED',
    //   //           statusDateTime: '2023-04-08T03:50:10',
    //   //           comment: '',
    //   //           consignee: {
    //   //             name: 'MARKS FARM',
    //   //             address1: '6314 CANNAN RD',
    //   //             address2: '',
    //   //             city: 'LOWVILLE',
    //   //             state: 'NY',
    //   //             zip: 133674802,
    //   //           },
    //   //           shipper: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           billTo: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           interlineFrom: '',
    //   //           interlineFromPro: '',
    //   //           interlineTo: '',
    //   //           interlineToPro: '',
    //   //           shipmentDetails: { weight: 333, pieces: 1 },
    //   //           statusHistory: {
    //   //             statusDetail: [
    //   //               {
    //   //                 description: 'PICKED UP',
    //   //                 location: 'MANCHESTER, PA',
    //   //                 start: '2023-03-29 14:15:00',
    //   //                 end: '2023-03-29T14:15:00',
    //   //               },
    //   //               {
    //   //                 description: 'DEPARTED TERMINAL',
    //   //                 location: 'YORK, PA',
    //   //                 start: '2023-03-29 19:48:00',
    //   //                 end: '2023-03-29T19:48:00',
    //   //               },
    //   //               {
    //   //                 description: 'ARRIVED AT TERMINAL',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 00:37:00',
    //   //                 end: '2023-03-30T00:37:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 09:03:00',
    //   //                 end: '2023-03-30T09:03:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-31 08:50:00',
    //   //                 end: '2023-03-31T08:50:00',
    //   //               },
    //   //               {
    //   //                 description: 'DELIVERED',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 14:22:00',
    //   //                 end: '2023-03-31T14:22:00',
    //   //               },
    //   //               {
    //   //                 description: 'ETA WINDOW',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 16:22:00',
    //   //                 end: '2023-03-31T17:22:00',
    //   //               },
    //   //             ],
    //   //           },
    //   //         },
    //   //       },
    //   //       {
    //   //         result: {
    //   //           pro: 531041028456789,
    //   //           errorMessage: 'We are unable to find this shipment.',
    //   //         },
    //   //       },
    //   //     ],
    //   //   };
    //   //   const result = data.shipmentStatus[0]?.result;
    //   //   const arraygridDataups = [
    //   //     {
    //   //       description: 'Shipment Created',
    //   //       location: 'New York, NY, USA',
    //   //       start: '2024-09-05 08:12:00',
    //   //     },
    //   //     {
    //   //       description: 'Origin Scan',
    //   //       location: 'New York, NY, USA',
    //   //       start: '2024-09-05 17:30:00',
    //   //     },
    //   //     {
    //   //       description: 'Departure Scan',
    //   //       location: 'New York, NY, USA',
    //   //       start: '2024-09-05 21:00:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrival Scan',
    //   //       location: 'Louisville, KY, USA',
    //   //       start: '2024-09-06 02:15:00',
    //   //     },
    //   //     {
    //   //       description: 'Departure Scan (International Hub)',
    //   //       location: 'Louisville, KY, USA',
    //   //       start: '2024-09-06 04:30:00',
    //   //     },
    //   //     {
    //   //       description: 'Customs Clearance - In Progress',
    //   //       location: 'London, UK',
    //   //       start: '2024-09-07 08:45:00',
    //   //     },

    //   //     {
    //   //       description: 'Customs Clearance - Completed',
    //   //       location: 'London, UK',
    //   //       start: '2024-09-07 12:15:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrival Scan',
    //   //       location: 'London, UK',
    //   //       start: '2024-09-07 02:30:00',
    //   //     },
    //   //     {
    //   //       description: 'Out for Delivery',
    //   //       location: 'London, UK',
    //   //       start: '2024-09-08 09:30:00',
    //   //     },
    //   //     {
    //   //       description: 'Delivered',
    //   //       location: 'London, UK',
    //   //       start: '2024-09-08 05:5:00',
    //   //     },

    //   //     // Additional rows here...
    //   //   ].map((item, index) => ({
    //   //     ...item,
    //   //     colorClass: this.getColorClass(item.description), // Assign color dots
    //   //   }));

    //   //   //this.showGrid = true;
    //   //   this.messages.push({
    //   //     author: 'bot',
    //   //     content: arraygridDataups,
    //   //     type: 'json-array-track-ups',
    //   //   });
    //   //   this.gridData = [];
    //   // } else if (words[1] == 'DL0000000089') {
    //   //   //setTimeout(()=>{
    //   //   this.carrierNameups = 'UPS';
    //   //   const words: string[] = this.value.split(' ');
    //   //   let custommsg: any =
    //   //     'Tracking details provided for Delivery ' +
    //   //     words[1] +
    //   //     ' by ShipperCopilot.';
    //   //   //this.trackmsg = words[1];
    //   //   //DL456789098765
    //   //   this.trackmsgups = '1ZY1668V0398808549';
    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   //   //}, 200);
    //   //   const data = {
    //   //     shipmentStatus: [
    //   //       {
    //   //         result: {
    //   //           pro: 531041028,
    //   //           billOfLadingNumber: 638157062344974300,
    //   //           purchaseOrder: 'NS',
    //   //           status: 'DELIVERED',
    //   //           statusDateTime: '2023-04-08T03:50:10',
    //   //           comment: '',
    //   //           consignee: {
    //   //             name: 'MARKS FARM',
    //   //             address1: '6314 CANNAN RD',
    //   //             address2: '',
    //   //             city: 'LOWVILLE',
    //   //             state: 'NY',
    //   //             zip: 133674802,
    //   //           },
    //   //           shipper: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           billTo: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           interlineFrom: '',
    //   //           interlineFromPro: '',
    //   //           interlineTo: '',
    //   //           interlineToPro: '',
    //   //           shipmentDetails: { weight: 333, pieces: 1 },
    //   //           statusHistory: {
    //   //             statusDetail: [
    //   //               {
    //   //                 description: 'PICKED UP',
    //   //                 location: 'MANCHESTER, PA',
    //   //                 start: '2023-03-29 14:15:00',
    //   //                 end: '2023-03-29T14:15:00',
    //   //               },
    //   //               {
    //   //                 description: 'DEPARTED TERMINAL',
    //   //                 location: 'YORK, PA',
    //   //                 start: '2023-03-29 19:48:00',
    //   //                 end: '2023-03-29T19:48:00',
    //   //               },
    //   //               {
    //   //                 description: 'ARRIVED AT TERMINAL',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 00:37:00',
    //   //                 end: '2023-03-30T00:37:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 09:03:00',
    //   //                 end: '2023-03-30T09:03:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-31 08:50:00',
    //   //                 end: '2023-03-31T08:50:00',
    //   //               },
    //   //               {
    //   //                 description: 'DELIVERED',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 14:22:00',
    //   //                 end: '2023-03-31T14:22:00',
    //   //               },
    //   //               {
    //   //                 description: 'ETA WINDOW',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 16:22:00',
    //   //                 end: '2023-03-31T17:22:00',
    //   //               },
    //   //             ],
    //   //           },
    //   //         },
    //   //       },
    //   //       {
    //   //         result: {
    //   //           pro: 531041028456789,
    //   //           errorMessage: 'We are unable to find this shipment.',
    //   //         },
    //   //       },
    //   //     ],
    //   //   };
    //   //   const result = data.shipmentStatus[0]?.result;
    //   //   this.gridData = [
    //   //     {
    //   //       description: 'Shipper created a label',
    //   //       location: 'New York, NY, USA',
    //   //       start: '2024-09-11 18:44:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed from Facility',
    //   //       location: 'New York, NY, USA',
    //   //       start: '2024-09-11 20:10:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at Facility',
    //   //       location: 'New Stanton PA, US',
    //   //       start: '2024-09-11 23:44:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed from Facility',
    //   //       location: 'New Stanton PA, US',
    //   //       start: '2024-09-12 03:48:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at Facility',
    //   //       location: 'Sharonville OH, US',
    //   //       start: '2024-09-12 09:19:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed from Facility',
    //   //       location: 'Sharonville OH, US',
    //   //       start: '2024-09-12 14:23:00',
    //   //     },

    //   //     {
    //   //       description: 'Arrived at Facility',
    //   //       location: 'Lexington KY, US',
    //   //       start: '2024-09-12 15:57:00',
    //   //     },
    //   //     {
    //   //       description: 'Processing at UPS Facility',
    //   //       location: 'Lexington KY, US',
    //   //       start: '2024-09-12 19:12:00',
    //   //     },
    //   //     {
    //   //       description: 'Out For Delivery Today',
    //   //       location: 'Lexington KY, US',
    //   //       start: '2024-09-13 09:05:00',
    //   //     },
    //   //     {
    //   //       description: 'Delivered',
    //   //       location: 'Paris KY US',
    //   //       start: '2024-09-13 10:15:00',
    //   //     },

    //   //     // Additional rows here...
    //   //   ].map((item, index) => ({
    //   //     ...item,
    //   //     colorClass: this.getColorClass(item.description), // Assign color dots
    //   //   }));

    //   //   //this.showGrid = true;
    //   //   this.messages.push({
    //   //     author: 'bot',
    //   //     content: this.gridData,
    //   //     type: 'json-array-track-ups',
    //   //   });
    //   // } else if (words[1] == 'DL0000000090') {
    //   //   //setTimeout(()=>{
    //   //   this.carrierNameups = 'UPS';
    //   //   const words: string[] = this.value.split(' ');
    //   //   let custommsg: any =
    //   //     'Tracking details provided for Delivery ' +
    //   //     words[1] +
    //   //     ' by ShipperCopilot.';
    //   //   //this.trackmsg = words[1];
    //   //   //DL456789098765
    //   //   this.trackmsgups = '1ZX580110134528031';
    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   //   //}, 200);
    //   //   const data = {
    //   //     shipmentStatus: [
    //   //       {
    //   //         result: {
    //   //           pro: 531041028,
    //   //           billOfLadingNumber: 638157062344974300,
    //   //           purchaseOrder: 'NS',
    //   //           status: 'DELIVERED',
    //   //           statusDateTime: '2023-04-08T03:50:10',
    //   //           comment: '',
    //   //           consignee: {
    //   //             name: 'MARKS FARM',
    //   //             address1: '6314 CANNAN RD',
    //   //             address2: '',
    //   //             city: 'LOWVILLE',
    //   //             state: 'NY',
    //   //             zip: 133674802,
    //   //           },
    //   //           shipper: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           billTo: {
    //   //             name: 'ARMOR ANIMAL HEALTH',
    //   //             address1: '3910 N GEORGE ST EXT',
    //   //             address2: '',
    //   //             city: 'MANCHESTER',
    //   //             state: 'PA',
    //   //             zip: 17345,
    //   //           },
    //   //           interlineFrom: '',
    //   //           interlineFromPro: '',
    //   //           interlineTo: '',
    //   //           interlineToPro: '',
    //   //           shipmentDetails: { weight: 333, pieces: 1 },
    //   //           statusHistory: {
    //   //             statusDetail: [
    //   //               {
    //   //                 description: 'PICKED UP',
    //   //                 location: 'MANCHESTER, PA',
    //   //                 start: '2023-03-29 14:15:00',
    //   //                 end: '2023-03-29T14:15:00',
    //   //               },
    //   //               {
    //   //                 description: 'DEPARTED TERMINAL',
    //   //                 location: 'YORK, PA',
    //   //                 start: '2023-03-29 19:48:00',
    //   //                 end: '2023-03-29T19:48:00',
    //   //               },
    //   //               {
    //   //                 description: 'ARRIVED AT TERMINAL',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 00:37:00',
    //   //                 end: '2023-03-30T00:37:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-30 09:03:00',
    //   //                 end: '2023-03-30T09:03:00',
    //   //               },
    //   //               {
    //   //                 description: 'OUT FOR DELIVERY',
    //   //                 location: 'SYRACUSE, NY',
    //   //                 start: '2023-03-31 08:50:00',
    //   //                 end: '2023-03-31T08:50:00',
    //   //               },
    //   //               {
    //   //                 description: 'DELIVERED',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 14:22:00',
    //   //                 end: '2023-03-31T14:22:00',
    //   //               },
    //   //               {
    //   //                 description: 'ETA WINDOW',
    //   //                 location: 'LOWVILLE, NY',
    //   //                 start: '2023-03-31 16:22:00',
    //   //                 end: '2023-03-31T17:22:00',
    //   //               },
    //   //             ],
    //   //           },
    //   //         },
    //   //       },
    //   //       {
    //   //         result: {
    //   //           pro: 531041028456789,
    //   //           errorMessage: 'We are unable to find this shipment.',
    //   //         },
    //   //       },
    //   //     ],
    //   //   };
    //   //   const result = data.shipmentStatus[0]?.result;
    //   //   this.gridData = [
    //   //     {
    //   //       description: 'Shipper created a label',
    //   //       location: 'Erie PA, US',
    //   //       start: '2024-09-11 18:44:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed from Facility',
    //   //       location: 'Erie PA, US',
    //   //       start: '2024-09-11 20:10:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at Facility',
    //   //       location: 'New Stanton PA, US',
    //   //       start: '2024-09-11 23:44:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed from Facility',
    //   //       location: 'New Stanton PA, US',
    //   //       start: '2024-09-12 03:48:00',
    //   //     },
    //   //     {
    //   //       description: 'Arrived at Facility',
    //   //       location: 'Sharonville OH, US',
    //   //       start: '2024-09-12 09:19:00',
    //   //     },
    //   //     {
    //   //       description: 'Departed from Facility',
    //   //       location: 'Sharonville OH, US',
    //   //       start: '2024-09-12 14:23:00',
    //   //     },

    //   //     {
    //   //       description: 'Arrived at Facility',
    //   //       location: 'Lexington KY, US',
    //   //       start: '2024-09-12 15:57:00',
    //   //     },
    //   //     {
    //   //       description: 'Processing at UPS Facility',
    //   //       location: 'Lexington KY, US',
    //   //       start: '2024-09-12 19:12:00',
    //   //     },
    //   //     {
    //   //       description: 'Out For Delivery Today',
    //   //       location: 'Lexington KY, US',
    //   //       start: '2024-09-13 09:05:00',
    //   //     },
    //   //     {
    //   //       description: 'Delivered',
    //   //       location: 'PARIS KY US',
    //   //       start: '2024-09-13 10:15:00',
    //   //     },

    //   //     // Additional rows here...
    //   //   ].map((item, index) => ({
    //   //     ...item,
    //   //     colorClass: this.getColorClass(item.description), // Assign color dots
    //   //   }));

    //   //   //this.showGrid = true;
    //   //   this.messages.push({
    //   //     author: 'bot',
    //   //     content: this.gridData,
    //   //     type: 'json-array-track-ups',
    //   //   });
    //   // } else {
    //   //   const words: string[] = this.value.split(' ');
    //   //   let custommsg: any =
    //   //     'I am unable to locate the tracking number ' + words[1] + '.';

    //   //   this.messages.push({
    //   //     author: 'user',
    //   //     content: custommsg,
    //   //     type: 'custom-text',
    //   //   });
    //   // }
    // }
    else {
      this.callInferenceAPI(msg);
    }
  }
  copilotColumns;
  // Step 1: Extract data based on columns
  buildDataArray = (data: any[], utilityService: UtilityService) => {
    const columns = utilityService.getCopilotColumns();

    // Array to store the final transformed data
    const transformedData = data.map((item) => {
      // Build each row based on the defined columns
      const row = {};
      columns.forEach((column) => {
        let fieldValue = utilityService.getNestedValue(item, column.fieldName);

        // If the field type is 'Date', format the date to 'MM/dd/yyyy'
        if (column.fieldType === 'Date' && fieldValue) {
          const date = new Date(fieldValue);
          fieldValue = isNaN(date.getTime())
            ? fieldValue
            : date.toLocaleDateString('en-US');
        }

        row[column.header] = fieldValue;
      });

      return row;
    });

    return transformedData;
  };
  isNumber(value: any): boolean {
    const identifyDataType = !isNaN(parseFloat(value)) && isFinite(value);
    return identifyDataType;
  }
  private callInferenceAPI(msg: string) {
    this.messages.push({ author: 'user', content: msg, type: 'text' });

    this.askQuestion(msg).subscribe({
      next: (data) => {
        // Verify 'details' key exists and is an object
        if (data && data.length > 0) {
          if (
            data[0].hasOwnProperty('details') &&
            typeof data[0].details === 'object'
          ) {
            this.gridData = data;
            this.copilotColumns = this.utilityService.getCopilotColumns();
            // const widths = this.utilityService.calculateColumnWidths(data, this.copilotColumns);
            const transformedData = this.buildDataArray(
              data,
              this.utilityService
            );
            // this.calculateWidthsAndEmit(transformedData, this.copilotColumns, 'copilot-json-array');
            const columnWidth =
              this.utilityService.calculateColumnWidths(transformedData);
            const firstFiveColumnWidth =
              columnWidth['Request ID'] +
              columnWidth['Created Date'] +
              columnWidth['Ship Date'] +
              columnWidth['Shipment Type'] +
              columnWidth['Carrier Name'];
            this.conversation.next([
              new Message(
                'bot',
                {
                  content: transformedData,
                  copilotInputMsg: msg,
                  columnWidths: columnWidth,
                  firstFiveColumnWidth: firstFiveColumnWidth,
                },
                'copilot-json-array'
              ),
            ]);
            // this.messages.push({ author: 'bot', content: this.gridData, type: 'copilot-json-array' });
            this.cdr.detectChanges();
          } else {
            const keys = Object.keys(data[0]);
            this.gridData = data;
            const alignmentKeys = keys.reduce((acc, key) => {
              // Check if all values for this key are numeric
              const isNumeric = data.every((item) => this.isNumber(item[key]));
              if (isNumeric) {
                acc[key] = true; // Store alignment as 'right' for numeric keys
              } else {
                acc[key] = false; // Default to 'left' alignment for non-numeric keys
              }
              return acc;
            }, {});
            // this.calculateWidthsAndEmit(this.gridData, 'copilot-simple-json-array')
            const columnWidth = this.utilityService.calculateColumnWidths(data);
            this.conversation.next([
              new Message(
                'bot',
                {
                  keys: keys,
                  content: this.gridData,
                  copilotInputMsg: msg,
                  columnWidths: columnWidth,
                  alignmentKeys: alignmentKeys,
                },
                'copilot-simple-json-array'
              ),
            ]);
          }
        } else if (data.hasOwnProperty('type') && data.type === 'MULTIPLE') {
          try {
            const dataMsg = data.message;
            const keys = Object.keys(dataMsg.addressDetails[0][1]);
            const gridDataMsg = dataMsg.addressDetails; // Assuming this is the provided data
            let formattedData: any[] = [];

            // Loop through gridData and process each item
            gridDataMsg.forEach((item: any) => {
              // Extract the second element of the array (address details object)
              if (
                Array.isArray(item) &&
                item[1] &&
                typeof item[1] === 'object'
              ) {
                formattedData.push(item[1]);
              }
            });

            const gridData = formattedData; // Assign the processed data to this.gridData
            const alignmentKeys = keys.reduce((acc, key) => {
              // Check if all values for this key are numeric
              const isNumeric = gridData.every((item) =>
                this.isNumber(item[key])
              );
              if (isNumeric) {
                acc[key] = true; // Store alignment as 'right' for numeric keys
              } else {
                acc[key] = false; // Default to 'left' alignment for non-numeric keys
              }
              return acc;
            }, {});
            // this.calculateWidthsAndEmit(this.gridData, 'copilot-simple-json-array')
            const columnWidth = this.utilityService.calculateColumnWidths(gridData);
            const firstFiveColumnWidth = columnWidth[keys[0]] + columnWidth[keys[1]] + columnWidth[keys[2]] + columnWidth[keys[3]] + columnWidth[keys[4]];
            this.conversation.next([
              new Message(
                'bot',
                {
                  keys: keys,
                  content: gridData,
                  copilotInputMsg: msg,
                  columnWidths: columnWidth,
                  alignmentKeys: alignmentKeys,
                  firstFiveColumnWidth:firstFiveColumnWidth
                },
                'copilot-selection-json-array'
              ),
            ]);
          } catch (error) {
            console.log('multiple error msg', error);
          }
        } else if (
          data.hasOwnProperty('type') &&
          data.type === 'LABEL_MULTIPLE'
        ) {
          this.conversation.next([
            new Message(
              'bot',
              {
                successLabel: [
                  {
                    shippingDocuments: [
                      {
                        contentType: data.type, // The type is already 'LABEL'
                        docType: 'PNG', // Assuming the docType is PNG, adjust as needed
                        encodedLabel: data.label, // Use the base64-encoded string from the API
                      },
                    ],
                  },
                ],
                copilotInputMsg: msg,
              },
              'shipping-label-array'
            ),
          ]);
        } else if (data.hasOwnProperty('type') && data.type === 'LABEL') {
          this.conversation.next([
            new Message(
              'bot',
              {
                contentType: data.type, // The type is already 'LABEL'
                status: data.status,
                docType: 'PNG', // Assuming the docType is PNG, adjust as needed
                encodedLabel: data.label, // Use the base64-encoded string from the API
                copilotInputMsg: msg,
              },
              'shipping-label'
            ),
          ]);
        } else if (data.hasOwnProperty('type') && data.type === 'RATE') {
          // do nothing as it is handled else where
        } else {
          this.sendBotResponse('Sorry, I could not understand your query.');
        }
      },
      error: (error) => {
        console.error('Error calling Inference API:', error);
        this.sendBotResponse('Error processing your request.');
      },
    });
  }

  private handlePackShipRequest(msg: string, msgwords: string[], type: string) {
    const hasSpaces = msg.includes(' ');
    if (hasSpaces) {
      const words = msg.split(' ');
      this.conversation.next([new Message('user', msg, 'custom-text')]);

      setTimeout(() => {
        this.conversation.next([new Message('bot', '', 'svg-content')]);
      }, 1000);

      setTimeout(() => {
        this.getShipReqByDocNo(words[1], type);
      }, 2000);
    } else {
      this.sendBotResponse('Invalid Entry!');
    }
  }

  private sendBotResponse(content: string, delay: number = 2000) {
    const botMessage = new Message('bot', content, 'custom-text');
    setTimeout(() => this.conversation.next([botMessage]), delay);
  }

  private containsKeyword(value: string, keywords: string[]): boolean {
    return keywords.some((keyword) => value.includes(keyword));
  }
  getBotMessage(question: string) {
    let answer = this.messageMap[question];
    return answer || this.messageMap['defaultmsg'];
  }

  idforHU: any;
  getShipReqByDocNo(docno: string, type: string) {
    let msg = docno;
    let messagereturn: string = '';
    this.xfservice.getShipRequest(docno).subscribe((data) => {
      let error = '';
      try {
        console.log(data?.[0]?.details);
        let getShipStatus = data?.[0]?.details.HeaderInfo.Status;
        // data = data?.[0]?.details;
        if (getShipStatus === 'Shipped' || getShipStatus === 'shipped') {
          const shipTo = `
              Ship To:
              Company: ${data[0].details.ShipTo.COMPANY}
              Contact: ${data[0].details.ShipTo.CONTACT}
              Address: ${data[0].details.ShipTo.ADDRESS_LINE1}, ${data[0].details.ShipTo.CITY}, ${data[0].details.ShipTo.STATE}, ${data[0].details.ShipTo.COUNTRY}, ${data[0].details.ShipTo.ZIPCODE}
              Email: ${data[0].details.ShipTo.EMAIL}
              Phone: ${data[0].details.ShipTo.PHONE}`;

          const shipFrom = `
              Ship From:
              Company: ${data[0].details.ShipFrom.COMPANY}
              Contact: ${data[0].details.ShipFrom.CONTACT}
              Address: ${data[0].details.ShipFrom.ADDRESS_LINE1}, ${data[0].details.ShipFrom.CITY}, ${data[0].details.ShipFrom.STATE}, ${data[0].details.ShipFrom.COUNTRY}, ${data[0].details.ShipFrom.ZIPCODE}
              Email: ${data[0].details.ShipFrom.EMAIL}
              Phone: ${data[0].details.ShipFrom.PHONE}`;

          const carrierDetails = `
              Carrier Details:
              Carrier: ${data[0].details.CarrierDetails.Carrier}
              Service: ${data[0].details.CarrierDetails.ServiceName}
              Tracking Number: ${data[0].details.Packages[0].TrackingNumber}`;

          let packagesInfo = `Packages:\n`;
          data[0].details.Packages.forEach((pkg, index) => {
            packagesInfo += `
              Package ${index + 1}:
              Weight: ${pkg.Weight} ${pkg.Weightunits}
              Product No: ${pkg.ItemsInfo[0].ProductNo}
              Quantity: ${pkg.ItemsInfo[0].Quantity}\n`;
          });

          let resmsg = `Order Status: Shipped\n
              ${shipTo}\n
              ${shipFrom}\n
              ${carrierDetails}\n
              ${packagesInfo}`;

          const usercustomMessage = new Message('user', resmsg, 'custom-text');
          setTimeout(() => {
            this.conversation.next([usercustomMessage]);
          }, 200);
          return;
        }

        if (data.length === 0) {
          error = 'Invalid Doc Number';
          messagereturn = error;

          if (type == 'PACK') {
            let custommsg: any =
              'ShipperCopilot can perform cartonization and autopack for delivery number ' +
              docno +
              ', but I am unable to proceed as I could not find the associated order.';
            const usercustomMessage = new Message(
              'user',
              custommsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);
          } else if (type == 'PACKSHIP') {
            let custommsg: any =
              'I am unable to perform the pack and ship process for delivery number ' +
              docno +
              '.';
            const usercustomMessage = new Message(
              'user',
              custommsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);
          } else {
            let custommsg: any =
              'I am unable to process the shipment for delivery number ' +
              docno +
              ', as it appears to be an invalid number.';
            const usercustomMessage = new Message(
              'user',
              custommsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);
          }
          // const botMessage = new Message('bot', messagereturn, 'text');
          // setTimeout(() => {
          //   this.conversation.next([botMessage]);
          // }, 2000);
        } else {
          this.shiprequest = data?.[0]?.details;
          this.idforHU = data?.[0]?.id;
          console.log(this.shiprequest);

          // Extract ItemsInfo from Packages or InternationalDetails
          // const incomingItemsInfo = data[0]?.details.Items || [];
          const incomingItemsInfo =
            data[0]?.details.Packages.length === 0
              ? data[0]?.details.Items
              : data[0]?.details.Packages[0].ItemsInfo;

          if (type == 'PACK') {
            let custommsg: any =
              'Delivery ' +
              docno +
              ' with ' +
              incomingItemsInfo.length +
              ' items has been auto-packed by ShipperCopilot for enhanced optimization.';
            const usercustomMessage = new Message(
              'user',
              custommsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);

            setTimeout(() => {
              const botMessage = new Message('bot', '', 'svg-content');
              this.conversation.next([botMessage]);
            }, 1000);
            this.getpaccurateinfo(incomingItemsInfo).subscribe(
              (paccurresponse) => {}
            );
          } else if (type == 'PACKSHIP') {
            let custommsg: any =
              'Pack and ship completed for Delivery  ' +
              docno +
              ' by ShipperCopilot.';
            const usercustomMessage = new Message(
              'user',
              custommsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);
            setTimeout(() => {
              const botMessage = new Message('bot', '', 'svg-content');
              this.conversation.next([botMessage]);
            }, 1000);
            this.getpaccurateinfo(incomingItemsInfo).subscribe(
              (paccurresponse) => {}
            );
            incomingItemsInfo.forEach((item) => {
              this.products.push({
                product: item.ProductNo,
                totalQuantity: parseInt(item.Quantity),
                balanceQuantity: 0,
                partialQuantity: parseInt(item.Quantity), // Initialize partial quantity
                deducted: false, // Add any other necessary fields
                Quantity: item.Quantity,
                UnitWeight: item.UnitWeight,
              });
            });
            // this.packAllItems(this.shiprequest, 'SHIP', msg);
            if (data[0]?.details.Packages.length !== 0) {
              this.makeAPIcallFeight(this.shipment, msg);
            } else {
              this.packAllItems(this.shiprequest, 'RATE', msg);
            }
          } else {
            let custommsg: any =
              'Delivery ' +
              docno +
              ' has been processed and shipped by ShipperCopilot';
            const usercustomMessage = new Message(
              'user',
              custommsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);

            incomingItemsInfo.forEach((item) => {
              // const existingProduct = this.products.find(p => p.product === item.ProductNo);
              // if (existingProduct) {
              //   // If the product exists, update its balance quantity
              //   existingProduct.balanceQuantity += parseInt(item.Balance, 10);
              // } else {
              // If it doesn't exist, add it to products
              this.products.push({
                product: item.ProductNo,
                totalQuantity: parseInt(item.Quantity),
                balanceQuantity: 0,
                partialQuantity: parseInt(item.Quantity), // Initialize partial quantity
                deducted: false, // Add any other necessary fields
                Quantity: item.Quantity,
                UnitWeight: item.UnitWeight,
              });
            });
            this.packAllItems(this.shiprequest, 'SHIP', msg);
          }
        }
      } catch (e) {
        messagereturn = 'Invalid Doc Number';
        const userMessage = new Message('bot', messagereturn, 'custom-text');
        this.conversation.next([userMessage]);
      }
    });
    return messagereturn;
  }
  products: any = [];
  packedItems: any = [];
  messagereturn: string = '';
  packAllItems(shipmentData, type, msg): void {
    // Prepare valid products by updating partialQuantity to balanceQuantity
    if (type === 'RATE') {
      const validProducts = this.products
        .filter(
          (product) =>
            product.product &&
            product.totalQuantity > 0 &&
            product.balanceQuantity >= 0 &&
            product.partialQuantity >= 0
        )
        .map((product) => {
          // Update partialQuantity to balanceQuantity for payload
          return {
            ...product,
            partialQuantity: product.balanceQuantity,
          };
        });
      const commonUnit: any = 'kg'; // You can choose 'kg' or 'lbs' as the common unit
      const conversionFactor = 2.20462; // 1 kg = 2.20462 lbs

      // Convert weight to the common unit and calculate the total weight
      const totalWeight = this.products
        .filter((product) => product.product && product.totalQuantity > 0)
        .reduce((sum, product) => {
          const unitWeight = parseFloat(product.UnitWeight || 0);

          // Convert to common unit (e.g., kg) if needed
          if (
            product.WeightUnits &&
            product.WeightUnits.toLowerCase() === 'lbs'
          ) {
            // Convert lbs to kg if the common unit is kg
            return commonUnit === 'kg'
              ? sum + unitWeight / conversionFactor
              : sum + unitWeight;
          } else {
            // Convert kg to lbs if the common unit is lbs
            return commonUnit === 'lbs'
              ? sum + unitWeight * conversionFactor
              : sum + unitWeight;
          }
        }, 0);

      // Get dimension units from the first valid product, or default if not present
      const dimensionUnits =
        this.products.length > 0 ? this.products[0].UnitWeight : '';

      // Prepare the payload
      const payload = {
        ItemsInfo: this.products.map((product) => ({
          ...product,
          partialQuantity: product.balanceQuantity,
        })),
        SpecialServices: {},
        Weightunits: totalWeight.toFixed(2), // Set the total weight, rounded to 2 decimal places
        id: this.idforHU,
        IsInternal: true,
      };
      this.ShipNowService.packAllItems(payload).subscribe(
        (response) => {
          console.log(response);
          let res = JSON.parse(response);
          if (res && res.ItemsInfo) {
            // Mapping ItemsInfo from response to package structure
            const newPackages = res.ItemsInfo.map((item) => ({
              ItemsInfo: [
                {
                  ItemNo: '', // Update with your logic
                  ProductNo: item.product,
                  Description: item.Description || '', // Map Description if available
                  IsDG: false,
                  UnitCost: '', // Map UnitCost if needed
                  UnitWeight: item.UnitWeight,
                  Dimension:
                    item.Dimension === 'Select'
                      ? ''
                      : item.Dimension?.match(/\(([^)]+)\)/)?.[1] ||
                        item.Dimension, // Map Dimension if available
                  HTSCode: '',
                  ECCN: '',
                  UN: '',
                  Class: '50',
                  NMFC: '',
                  Category: '',
                  IsSerial: null,
                  IsBatch: null,
                  IsStackable: null,
                  IsActive: true,
                  LocationId: '',
                  id: 1,
                  Sno: 1,
                  Quantity: item.totalQuantity,
                  Partial: item.partialQuantity,
                  Balance: item.balanceQuantity,
                },
              ],
              SpecialServices: {},
              Weightunits: item.UnitWeight || '',
              DimensionUnits: res.DimensionUnits,
              Sno: 1,
              HU: res.HU, // Example HU, map as needed
              Weight: totalWeight.toString(),
              Dimension:
                res.ItemsInfo?.[0]?.Dimension === 'Select'
                  ? ''
                  : res.ItemsInfo?.[0]?.Dimension?.match(/\(([^)]+)\)/)?.[1] ||
                    res.ItemsInfo?.[0]?.Dimension, // Add dimension from response if available
              PackageSpecialServiceTyeps: [],
            }));

            // Copying current shipment data
            console.log(shipmentData);
            // Append the new packages to the existing Packages
            shipmentData.Packages = [...shipmentData.Packages, ...newPackages];

            // Ensure Items (products) stay the same unless specifically updated
            delete shipmentData.Items;

            // Assign the updated shipmentData back to this.shipment
            this.shipment = shipmentData;

            console.log('Updated Shipment Data:', this.shipment);
            // Call BookShipment as before
            this.makeAPIcallFeight(this.shipment, msg);

            console.log(this.shipment);
          }
          return;
          // Show success toast
          //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
        },
        (error) => {
          // Show error toast
        }
      );
    } else {
      const validProducts = this.products
        .filter(
          (product) =>
            product.product &&
            product.totalQuantity > 0 &&
            product.balanceQuantity >= 0 &&
            product.partialQuantity >= 0
        )
        .map((product) => {
          // Update partialQuantity to balanceQuantity for payload
          return {
            ...product,
            partialQuantity: product.balanceQuantity,
          };
        });
      const commonUnit: any = 'kg'; // You can choose 'kg' or 'lbs' as the common unit
      const conversionFactor = 2.20462; // 1 kg = 2.20462 lbs

      // Convert weight to the common unit and calculate the total weight
      const totalWeight = this.products
        .filter((product) => product.product && product.totalQuantity > 0)
        .reduce((sum, product) => {
          const unitWeight = parseFloat(product.UnitWeight || 0);

          // Convert to common unit (e.g., kg) if needed
          if (
            product.WeightUnits &&
            product.WeightUnits?.toLowerCase() === 'lbs'
          ) {
            // Convert lbs to kg if the common unit is kg
            return commonUnit === 'kg'
              ? sum + unitWeight / conversionFactor
              : sum + unitWeight;
          } else {
            // Convert kg to lbs if the common unit is lbs
            return commonUnit === 'lbs'
              ? sum + unitWeight * conversionFactor
              : sum + unitWeight;
          }
        }, 0);

      // Get dimension units from the first valid product, or default if not present
      const dimensionUnits =
        this.products.length > 0 ? this.products[0].UnitWeight : '';

      // Prepare the payload
      const payload = {
        ItemsInfo: this.products.map((product) => ({
          ...product,
          partialQuantity: product.balanceQuantity,
        })),
        SpecialServices: {},
        Weightunits: totalWeight.toFixed(2), // Set the total weight, rounded to 2 decimal places
        DimensionUnits: dimensionUnits, // Use dimension units from the first product
        id: this.idforHU,
        IsInternal: true,
      };

      this.ShipNowService.packAllItems(payload).subscribe(
        (response) => {
          console.log(response);
          let res = JSON.parse(response);
          if (res && res.ItemsInfo) {
            // Mapping ItemsInfo from response to package structure
            const newPackages = res.ItemsInfo.map((item) => ({
              ItemsInfo: [
                {
                  ItemNo: '', // Update with your logic
                  ProductNo: item.product,
                  Description: item.Description || '', // Map Description if available
                  IsDG: false,
                  UnitCost: '', // Map UnitCost if needed
                  UnitWeight: item.UnitWeight || '',
                  Dimension: item.Dimension || '', // Map Dimension if available
                  HTSCode: '',
                  ECCN: '',
                  UN: '',
                  Class: '50',
                  NMFC: '',
                  Category: '',
                  IsSerial: null,
                  IsBatch: null,
                  IsStackable: null,
                  IsActive: true,
                  LocationId: '',
                  id: 1,
                  Sno: 1,
                  Quantity: item.totalQuantity,
                  Partial: item.partialQuantity,
                  Balance: item.balanceQuantity,
                },
              ],
              SpecialServices: {},
              Weightunits: item.UnitWeight || '',
              DimensionUnits: res.DimensionUnits,
              Sno: 1,
              HU: res.HU, // Example HU, map as needed
              Weight: totalWeight.toString(),
              Dimension: item.Dimension || '', // Add dimension from response if available
              PackageSpecialServiceTyeps: [],
            }));

            // Copying current shipment data
            console.log(shipmentData);
            // Append the new packages to the existing Packages
            shipmentData.Packages = [...shipmentData.Packages, ...newPackages];

            // Ensure Items (products) stay the same unless specifically updated
            delete shipmentData.Items;

            // Assign the updated shipmentData back to this.shipment
            this.shipment = shipmentData;

            console.log(
              'Updated Shipment Data:',
              JSON.stringify(this.shipment)
            );
            // Call BookShipment as before
            let messagereturn: string = '';
            try {
              this.xfservice
                .BookShipment(
                  this.shiprequest,
                  this.shiprequest.CarrierDetails.Carrier
                )
                .pipe(
                  catchError((error) => {
                    let errorMessage = 'An unexpected error occurred.';

                    // Check if the error response is HTML content
                    if (
                      typeof error.error === 'string' &&
                      error.error.startsWith('<!DOCTYPE html>')
                    ) {
                      // Use a regular expression to capture the first line in the <pre> tag
                      const firstLineMatch =
                        error.error.match(/<pre>\s*([^<]+)<br>/);

                      if (firstLineMatch && firstLineMatch[1]) {
                        // Extracted first line message
                        errorMessage = firstLineMatch[1].trim();
                      }
                    } else if (error.message) {
                      // Fallback to error message if available
                      errorMessage = error.message;
                    }

                    // Send the extracted error message as a bot response
                    const userMessage = new Message(
                      'bot',
                      errorMessage,
                      'custom-text'
                    );
                    this.conversation.next([userMessage]);

                    // Return an observable with a user-friendly error
                    return of({ status: 'Error', message: errorMessage });
                  })
                )
                .subscribe((shipresponse) => {
                  // Existing BookShipment logic
                  console.log(
                    'Shipment_Response: ' + JSON.stringify(shipresponse)
                  );
                  let error = '';
                  const shippingDocument = shipresponse.shippingDocuments?.find(
                    (doc: any) =>
                      doc.contentType === 'LABEL' || doc.contentType === 'Label'
                  );
                  if (shippingDocument && shippingDocument.encodedLabel) {
                    this.imagecode =
                      this.sanitizer.bypassSecurityTrustResourceUrl(
                        'data:application/pdf;base64,' +
                          shippingDocument.encodedLabel
                      );
                    // this.conversation.next([
                    //   new Message(
                    //     'bot',
                    //     {
                    //       contentType: shippingDocument.contentType, // The type is already 'LABEL'
                    //       status: shipresponse.status,
                    //       docType: shippingDocument.docType, // Assuming the docType is PNG, adjust as needed
                    //       encodedLabel: shippingDocument.encodedLabel, // Use the base64-encoded string from the API
                    //       copilotInputMsg: msg,
                    //     },
                    //     'shipping-label'
                    //   ),
                    // ]);
                    const userMessage = new Message(
                      'bot',
                      {
                        docType: shippingDocument.docType,
                        content: this.imagecode,
                      },
                      'image'
                    );
                    setTimeout(() => {
                      this.conversation.next([userMessage]);
                    }, 200);
                  }
                  if (shipresponse.status == 'Error') {
                    shipresponse.Errors.forEach((err: any) => {
                      error = err;
                      messagereturn = err;
                      const userMessage = new Message(
                        'bot',
                        messagereturn,
                        'custom-text'
                      );
                      this.conversation.next([userMessage]);
                      return error;
                    });
                  } else if (shipresponse.status == 'Success') {
                    this.shiprequest = shipresponse;
                    console.log(shipresponse);
                    this.shipment = shipresponse.HeaderInfo.Status = 'Shipped';

                    // Object.keys(this.shiprequest.HeaderInfo).forEach((key) => {

                    //     console.log(key + '   ' + this.shiprequest.HeaderInfo[key])
                    //     this.shiprequest[key] = this.shiprequest.HeaderInfo[key]

                    //     console.log(this.shiprequest[key])
                    //   })

                    //   Object.keys(this.shiprequest.CarrierDetails).forEach((key) => {

                    //     console.log(key + '   ' + this.shiprequest.CarrierDetails[key])
                    //     this.shiprequest[key] = this.shiprequest.CarrierDetails[key]

                    //     console.log(this.shiprequest[key])
                    //   })

                    var manifestship = JSON.parse(
                      JSON.stringify(this.shiprequest)
                    );

                    this.xfservice
                      .SaveShipment(manifestship)
                      .subscribe((sdata) => {
                        this.messageService.add({
                          key: 'tc',
                          severity: 'success',
                          summary: 'Shipment',
                          detail: 'Shipment Processed Successfully',
                        });
                        let successmsg = 'Shipment Processed Successfully';
                        messagereturn = successmsg;
                        const botMessage = new Message(
                          'bot',
                          messagereturn,
                          'custom-text'
                        );

                        setTimeout(() => {
                          this.conversation.next([botMessage]);
                          this.loadingService.hide();
                        }, 2000);
                      });
                  }

                  console.log(
                    'Shipment_Response: ' + JSON.stringify(shipresponse)
                  );
                });
            } catch (error) {}

            console.log(this.shipment);
          }
          return;
          // Show success toast
          //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
        },
        (error) => {
          // Show error toast
        }
      );
      this.products = [];
    }
  }

  processFreightShop(docno: string): void {
    this.xfservice.getShipRequest(docno).subscribe((docdata) => {
      const msg = 'Rate shopping for Delivery ' + docno;
      let error = '';
      if (docdata.length == '') {
        error = 'Invalid Doc Number';
        let custommsg: any =
          'I am unable to perform rate shopping for order ' +
          docno +
          ', as I could not locate the necessary details.';
        const usercustomMessage = new Message('user', custommsg, 'custom-text');
        setTimeout(() => {
          this.conversation.next([usercustomMessage]);
        }, 200);
      } else {
        let custommsg: any =
          'Rate shopping for Delivery ' +
          docno +
          ' provided by ShipperCopilot offered optimal recommendations.';
        const usercustomMessage = new Message('user', custommsg, 'custom-text');
        setTimeout(() => {
          this.conversation.next([usercustomMessage]);
        }, 200);

        this.shipment = docdata[0].details;
        this.shiprequest = docdata[0]?.details;
        this.idforHU = docdata[0]?.id;
        console.log(this.shiprequest);

        // Extract ItemsInfo from Packages or InternationalDetails
        const incomingItemsInfo =
          docdata[0]?.details.Packages.length === 0
            ? docdata[0]?.details.Items
            : docdata[0]?.details.Packages[0].ItemsInfo;
        // const incomingItemsInfo = [];
        console.log(incomingItemsInfo);

        // Append incoming ItemsInfo to existing products
        incomingItemsInfo.forEach((item) => {
          // const existingProduct = this.products.find(p => p.product === item.ProductNo);
          // if (existingProduct) {
          //   // If the product exists, update its balance quantity
          //   existingProduct.balanceQuantity += parseInt(item.Balance, 10);
          // } else {
          // If it doesn't exist, add it to products
          this.products.push({
            product: item.ProductNo,
            totalQuantity: parseInt(item.Quantity),
            balanceQuantity: 0,
            partialQuantity: parseInt(item.Quantity), // Initialize partial quantity
            deducted: false, // Add any other necessary fields
            Quantity: item.Quantity,
            UnitWeight: item.UnitWeight,
            Dimension: item.Dimension,
          });
        });
        if (docdata[0]?.details.Packages.length !== 0) {
          this.makeAPIcallFeight(this.shipment, msg);
        } else {
          this.packAllItems(this.shiprequest, 'RATE', msg);
        }
      }
    });
  }

  makeAPIcallFeight(shipment, msg): void {
    this.FreightShopResult = [];
    this.xfservice.getLocationMasterData().subscribe((data) => {
      this.LocationMasterData = data;

      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      let rowdata = this.Original_LocationMasterData.location.filter(
        (item: any) => item.LocationId == data['xLocationId']
      );
      this.currentSelectedLocationid = rowdata[0];

      var activeCarriers = this.LocationMasterData.carriers.filter(
        (carrierDetails: any) => carrierDetails.IsActive == true
      );

      if (activeCarriers.length > 0) {
        this.LocationMasterData.carrieraccounts =
          this.Original_LocationMasterData.carrieraccounts.filter(
            (ca: any) =>
              ca.LocationId == this.currentSelectedLocationid['LocationId'] &&
              ca.IsActive == true
          );

        const activeCarrierAccounts =
          this.LocationMasterData.carrieraccounts.filter((accDetails: any) =>
            activeCarriers.some(
              (carrierDetails: any) =>
                carrierDetails.CarrierName == accDetails.CarrierName &&
                accDetails.IsActive == true
            )
          );

        if (activeCarrierAccounts.length > 0) {
          var carrieslist: string[] = [];
          var rateRequest: any[] = []; //JSON.parse(JSON.stringify(this.shipment))//Object.assign({},this.shipment);
          var rateResponse: Observable<any>[] = [];
          //activeCarrierAccounts.forEach((acc: any, index: number) => {
          // if(acc.CarrierName == "FedEx" || acc.CarrierName == "UPS" || acc.CarrierName == "ABF" || acc.CarrierName == "RL"){

          // }
          rateRequest.push(shipment);

          // rateRequest[index].CarrierDetails.Carrier = acc.CarrierName;
          // rateRequest[index].CarrierDetails.UserId = acc.UserId;
          // rateRequest[index].CarrierDetails.Password = acc.Password;
          // rateRequest[index].CarrierDetails.ShippingAccount = acc.Account;
          // rateRequest[index].CarrierDetails.PaymentType = 'Sender';

          // rateRequest[0].CarrierDetails.Carrier = 'FedEx';
          // rateRequest[0].CarrierDetails.UserId =
          //   'l70c717f3eaf284dc9af42169e93874b6e';
          // rateRequest[0].CarrierDetails.Password =
          //   '7f271bf486084e8f8073945bb7e6a020';
          // rateRequest[0].CarrierDetails.ShippingAccount = '740561073';
          // rateRequest[0].CarrierDetails.PaymentType = 'Sender';

          //console.log("Rate_Request_" + "FedEx" + "_" + JSON.stringify(rateRequest[index]));

          //rateResponse.push(this.xfservice.processRateShop(rateRequest[index], rateRequest[index].CarrierDetails['Carrier'] + 'Rate'))

          const sendRateRequestPromise = (payload: any, carrier: string) => {
            return new Promise((resolve, reject) => {
              this.ShipNowService.sendRateRequest(payload, carrier).subscribe({
                next: (response) => {
                  if (response.status === 'Error') {
                    reject('Error occurred in response.');
                  } else {
                    resolve(response);
                  }
                },
                error: (err) => {
                  reject(`Error in API call: ${err}`);
                },
              });
            });
          };

          if (this.shipment) {
            const rateRequests = activeCarrierAccounts.map(async (account) => {
              const carrierName =
                account.CarrierName === 'FedEx Freight'
                  ? 'FedExFreight'
                  : account.CarrierName;

              // Create a customized `rateRequest` for each carrier
              const request = {
                ...rateRequest[0], // Clone the base request object
                CarrierDetails: {
                  ...rateRequest[0].CarrierDetails,
                  Carrier: carrierName,
                  UserId: account.UserId,
                  Password: account.Password,
                  ShippingAccount: account.Account,
                  AccessKey: account.AccessKey,
                },
              };

              try {
                // Await `sendRateRequestPromise` to ensure it completes before moving on
                const response = await sendRateRequestPromise(
                  request,
                  carrierName
                );
                console.log(`Response for ${carrierName}:`, response); // Log each response
                return response; // Return the resolved response for `Promise.allSettled`
              } catch (error) {
                console.error(`Error for ${carrierName}:`, error);
                return []; // Return an empty array or handle the error as needed
              }
            });

            // Combine all responses using Promise.all
            Promise.allSettled(rateRequests)
              .then((results) => {
                // Process each fulfilled or rejected result
                setTimeout(() => {
                  results.forEach((result, index) => {
                    if (
                      result.status === 'fulfilled' &&
                      Array.isArray(result.value)
                    ) {
                      // Successful responses are in `result.value`
                      console.log(`Result ${index} fulfilled:`, result.value);
                      this.FreightShopResult.push(...result.value); // Assuming `result.value` is an array
                    } else {
                      // Rejected responses are in `result.reason`
                      console.error(
                        `Result ${index} rejected:`,
                        result || 'No reason provided'
                      );
                    }
                  });
                  console.log('Combined Responses:', this.FreightShopResult);
                  const rateData = this.FreightShopResult;
                  const formattedData = rateData.map((item) => {
                    const publishedFreight = Number(
                      item.publishedFreight
                    ).toFixed(2);
                    const discountFreight = Number(
                      item.discountFreight * 0.7
                    ).toFixed(2);
                    return {
                      Carrier: item.Carrier,
                      serviceName: item.serviceName,
                      publishedFreight: `$${publishedFreight}`,
                      discountFreight: `$${discountFreight}`,
                      expectedDeliveryDate:
                        this.utilityService.formatDateToMMDDYYYYWithDay(
                          item.expectedDeliveryDate
                        ),
                      transitDays: this.utilityService.getTransitDays(
                        item.expectedDeliveryDate
                      ),
                    };
                  });
                  const rateColumns = this.utilityService.getRateColumns();
                  // const widths = this.utilityService.calculateColumnWidths(data, this.copilotColumns);
                  // const transformedData = this.buildDataArray( rateData,this.utilityService);
                  // this.calculateWidthsAndEmit(rateData, rateColumns,'copilot-rate-json-array');
                  const columnWidth =
                    this.utilityService.calculateColumnWidths(formattedData);
                  const firstFiveColumnWidth =
                    columnWidth['Carrier'] +
                    columnWidth['serviceName'] +
                    columnWidth['publishedFreight'] +
                    columnWidth['discountFreight'] +
                    columnWidth['expectedDeliveryDate'];
                  this.conversation.next([
                    new Message(
                      'bot',
                      {
                        content: formattedData,
                        copilotInputMsg: msg,
                        columnWidths: columnWidth,
                        firstFiveColumnWidth: firstFiveColumnWidth,
                      },
                      'copilot-rate-json-array'
                    ),
                  ]);

                  // const updateJsonArr = this.FreightShopResult
                  // const keys = Object.keys(updateJsonArr[1]);

                  // const alignmentKeys = keys.reduce((acc, key) => {
                  //   // Check if all values for this key are numeric
                  //   const isNumeric = updateJsonArr.every((item) =>
                  //     this.isNumber(item[key])
                  //   );
                  //   if (isNumeric) {
                  //     acc[key] = true; // Store alignment as 'right' for numeric keys
                  //   } else {
                  //     acc[key] = false; // Default to 'left' alignment for non-numeric keys
                  //   }
                  //   return acc;
                  // }, {});

                  // this.calculateWidthsAndEmit(updateJsonArr,'copilot-simple-json-array');
                  // const columnWidth = this.utilityService.calculateColumnWidths(updateJsonArr);
                  // // Calculate the width of the first five columns, or fewer if not available
                  // // const firstFiveColumnWidth = keys.slice(0, 5).reduce((totalWidth, key) => {
                  // //   return totalWidth + (columnWidth[key] || 0); // Only add width if it exists
                  // // }, 0);
                  // const botMessage = new Message(
                  //   'bot',
                  //   {
                  //     keys: keys,
                  //     content: updateJsonArr,
                  //     copilotInputMsg: 'Rate Response',
                  //     columnWidths: columnWidth,
                  //     alignmentKeys: alignmentKeys,
                  //     // firstFiveColumnWidth: firstFiveColumnWidth
                  //   },
                  //   'copilot-simple-json-array'
                  // );
                  // setTimeout(() => {
                  //   this.conversation.next([botMessage]);
                  // }, 1000);
                }, 0);
                console.log('Combined Responses:', this.FreightShopResult);

                // Further processing for matched and unmatched items
                // this.FreightShopResult = this.FreightShopResult.filter((item) => {
                //     const isMatched = this.carrierServices.some(
                //         (carrier) =>
                //             carrier.CarrierName === item.Carrier &&
                //             carrier.ServiceCode === item.serviceCode
                //     );

                //     if (isMatched) {
                //         this.matchedArray.push(item);
                //     } else {
                //         this.unmatchedArray.push(item);
                //     }

                //     return isMatched; // Keep only matched items in FreightShopResult
                // });

                // console.log("Matched Array:", this.matchedArray);
                // console.log("Unmatched Array:", this.unmatchedArray);

                // Update minimum freight after successful response
                // this.updateMinFreight();
              })
              .catch((error) => {
                console.error('Error in processing rate requests:', error);
                // Handle error here if necessary
              });
            //     Promise.all(rateRequests).then((responses: any[]) => {
            //     // Flatten the array of arrays into a single array
            //     this.FreightShopResult = responses.reduce((acc, response) => acc.concat(response), []);
            //     console.log('Combined Responses:', this.FreightShopResult);

            //     // Filter and separate matched and unmatched responses
            //     // this.FreightShopResult = this.FreightShopResult.filter((item) => {
            //     //     const isMatched = this.carrierServices.some(
            //     //         (carrier) =>
            //     //             carrier.CarrierName === item.Carrier &&
            //     //             carrier.ServiceCode === item.serviceCode
            //     //     );

            //     //     if (isMatched) {
            //     //         this.matchedArray.push(item);
            //     //     } else {
            //     //         this.unmatchedArray.push(item);
            //     //     }

            //     //     return isMatched; // Keep only matched items in FreightShopResult
            //     // });

            //     // console.log("Matched Array:", this.matchedArray);
            //     // console.log("Unmatched Array:", this.unmatchedArray);

            //     // // Update minimum freight after successful response
            //     // this.updateMinFreight();
            // })
            // .catch((error) => {
            //     console.error('Error in processing rate requests:', error);

            //     setTimeout(() => {
            //         console.log('inside setTimeout', rateRequest[0]);
            //         this.FreightShopResult = this.FreightShopResult.filter((item) => {
            //             // Process unmatched items if necessary
            //             // const isMatched = this.carrierServices.some(
            //             //     (carrier) =>
            //             //         carrier.CarrierName === item.Carrier &&
            //             //         carrier.ServiceCode === item.serviceCode
            //             // );

            //             // if (isMatched) {
            //             //     this.matchedArray.push(item);
            //             // } else {
            //             //     this.unmatchedArray.push(item);
            //             // }

            //             // return isMatched; // Return true if matched to keep in the filtered result
            //         });

            //         // console.log("Matched Array after error:", this.matchedArray);
            //         // console.log("Unmatched Array after error:", this.unmatchedArray);

            //         // // Attempt to update minimum freight if data is available
            //         // if (this.FreightShopResult.length > 0) {
            //         //     this.updateMinFreight();
            //         // } else {
            //         //     this.selectedFreightProduct = null;
            //         //     console.log('No valid freight data available to select.');
            //         // }
            //     }, 2500);
            //   });
          }
          forkJoin(rateResponse).subscribe(
            (res) => {
              this.FreightShopResult = [];
              res.forEach((rateres) => {
                this.FreightShopResult = this.FreightShopResult.concat(rateres);
              });
              //console.log(this.handleMissingTransitDays(this.FreightShopResult));

              // this.FreightShopResult = this.FreightShopResult.map((item) => {
              //   return {
              //     ...item, // Spread the original properties
              //     expectedDeliveryDate: item.expectedDeliveryDate.replace('T', ' ') // Replace "T" with a space
              //   };
              // });
              // console.log(this.FreightShopResult);
              const jsonarr: Array<{}> = this.handleMissingTransitDays(
                this.FreightShopResult
              );
              //const finaljsonarr: Array<{}> = this.formatDateTime(jsonarr);

              const botMessage = new Message('bot', jsonarr, 'json-array');
              setTimeout(() => {
                this.conversation.next([botMessage]);
              }, 1000);
            },
            (error) => {
              // alert('An error occurred:' + error);
            }
          );
        }
      }
      this.products = [];
    });
  }
  companyName: any;
  shipByName(words: any) {
    let startMsg: any = `Shipping process started.....`;
    const usercustomMessage1 = new Message('user', startMsg, 'custom-text');

    setTimeout(() => {
      this.conversation.next([usercustomMessage1]);
    }, 200);

    console.log(words);

    let refactor = words;
    console.log(refactor);

    // Check if the first word is 'shipto' (case-insensitive)
    if (
      refactor[0].toLowerCase() === 'shipto' ||
      refactor[0].toLowerCase() === 'batchship'
    ) {
      // Combine everything after "shipto" into a single string
      this.companyName = refactor.slice(1).join(' '); // Join all elements from index 1 onwards
      console.log('Company Name:', this.companyName);

      const encodedCompanyName: any = encodeURIComponent(this.companyName);
      console.log('Encoded Company Name:', encodedCompanyName);
      let oldBlobUrls: string[] = []; // Keep track of old Blob URLs

      // Function to revoke old Blob URLs
      function revokeOldBlobUrls() {
        oldBlobUrls.forEach((url) => {
          URL.revokeObjectURL(url); // Revoke each old Blob URL
        });
        oldBlobUrls = []; // Clear the oldBlobUrls array after revocation
      }
      let galleryImagesArray = [];
      // API call to fetch shipping information
      this.ShipNowService.doShippingbyNameCopilot(refactor).subscribe(
        (res) => {
          // Success handling
          console.log(res);
          if (res.responseCode === '1001') {
            let resmsg: any = `I cannot find any company with the name ${refactor[1]}, please enter the full name.`;
            const usercustomMessage = new Message(
              'user',
              resmsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage]);
            }, 200);
          } else {
            let startMsg: any = `In total, ${res.packingResponses.length} orders were processed. ${res.successLabel.length} label(s) were generated successfully by ShipperCopilot, and ${res.failedLabel.length} label(s) failed.`;
            const usercustomMessage1 = new Message(
              'user',
              startMsg,
              'custom-text'
            );
            setTimeout(() => {
              this.conversation.next([usercustomMessage1]);
            }, 200);
            // ***************************************//
            const shippingDocuments = res.successLabel.flatMap(
              (detail) => detail.shippingDocuments || []
            );

            // Revoke old Blob URLs before processing new images
            revokeOldBlobUrls();

            const newBlobUrls = [];
            const filteredDocuments = shippingDocuments.filter(
              (doc) =>
                (doc.contentType === 'LABEL' || doc.contentType === 'Label') &&
                doc.docType !== 'PDF'
            );

            const newGalleryImages = filteredDocuments.map((doc) => {
              const image = doc.encodedLabel;
              const byteCharacters = atob(image); // Decode base64 string
              const byteNumbers = new Array(byteCharacters.length);

              // Convert to byte array
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }

              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], { type: 'image/png' }); // Create a Blob
              const blobUrl = URL.createObjectURL(blob); // Create a Blob URL

              // Add the new Blob URL to newBlobUrls for future revocation
              newBlobUrls.push(blobUrl);

              // Return a new ImageItem for the gallery
              return new ImageItem({
                src: blobUrl,
                thumb: blobUrl,
              });
            });

            // Push the new gallery images to the global array
            galleryImagesArray.push(newGalleryImages);
            console.log(galleryImagesArray);
            // Pick the last set of images for rendering
            const latestGalleryImages =
              galleryImagesArray[galleryImagesArray.length - 1];
            // Now that the new Blob URLs are generated, set oldBlobUrls to the current newBlobUrls for future revocation
            oldBlobUrls = newBlobUrls;

            // Include the latest gallery images in the response message
            const responseMessage = new Message(
              'response',
              {
                ...res, // Spread other response properties
                galleryImages: latestGalleryImages, // Include the latest gallery images
              },
              'shipping-label-array'
            );

            setTimeout(() => {
              this.conversation.next([responseMessage]);
            }, 200);

            //**************************************** */
            // const responseMessage = new Message(
            //   'response',
            //   res,
            //   'shipping-label-array'
            // );

            // setTimeout(() => {
            //   this.conversation.next([responseMessage]);
            // }, 200);
            if (res.successLabel.length === 0) {
              let startMsg2: any = `Unfortunately no labels were generated 
      `;
              const usercustomMessage12 = new Message(
                'user',
                startMsg2,
                'custom-text'
              );
              setTimeout(() => {
                this.conversation.next([usercustomMessage12]);
              }, 200);
            } else {
              let startMsg2: any = `You can download or print the label from below`;
              const usercustomMessage12 = new Message(
                'user',
                startMsg2,
                'custom-text'
              );
              setTimeout(() => {
                this.conversation.next([usercustomMessage12]);
              }, 200);
            }
          }
        },
        (error) => {
          // Error handling
          console.error('API call failed:', error);
          let errorMsg: any = `There was an error processing your request. Please try again later.`;
          const errorMessage = new Message('user', errorMsg, 'custom-text');
          setTimeout(() => {
            this.conversation.next([errorMessage]);
          }, 200);
        }
      );
    }
  }
}
