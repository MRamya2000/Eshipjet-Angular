import { Component , Injectable } from '@angular/core';
import { Observable, retry, Subject } from 'rxjs';
import { BehaviorSubject,forkJoin  } from 'rxjs';
import { ERPSHIPService } from '../erpship.service';
import { MessageService } from 'primeng/api';
import { HttpClient,HttpHeaders  } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { ShipNowService } from '../services/ship-now/ship-now.service';

export class Message {
  constructor(public author: string, public content: any, public type: string) {}
}
@Injectable({ providedIn: 'root' })
export class CopilotchatbotService {
    shiprequest: any = {};
    base64Image: string = '';
    showImage: boolean = false;
    imagecode: string = '';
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
    messages: Message[] = []

  constructor(
    private xfservice: ERPSHIPService,public messageService: MessageService,private http: HttpClient,
    private sanitizer: DomSanitizer,private datePipe: DatePipe,private ShipNowService: ShipNowService,
  ) {}
  conversation = new Subject<Message[]>();
  image = new Subject<any>();
  checkspc: Boolean;
  messageMap:any = {
    "Hi": "Hello",
    "Who are you?": "My name is Test Sat Bot",
    "What is your role?": "Just guide for the user",
    "defaultmsg": "I can't understand your text. Can you please repeat"
  }
  
  setRates(showrate: any[]): void{
    this.showratecard.next(showrate);
  }

  handleMissingTransitDays(data: any[]): any[] {
    return data.map(item => {
      if (!item.transitDay) {
        item.transitDay = '1'; // Set default value for missing transitDay
      }
      return item;
    });
  }

  formatDateTime(data: any[]): any[]  {
    return data.map(item => {
      //if (!item.expectedDeliveryDate) {
        item.expectedDeliveryDate = this.datePipe.transform(item?.expectedDeliveryDate, 'yyyy-MM-dd HH:mm:ss') || ''; // Set default value for missing transitDay
      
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

  incomingitems:  any = [];
  totitemsandboxes = [];
  getpaccurateinfo(delitems: any[]): Observable<void> {
    this.incomingitems =[];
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

          if(item.Dimension == "Small Box" || item.Dimension == "Box A" || item.Dimension == "10X10X10" || item.Dimension == "50X21X142" || item.Dimension == "50x21x142")
            {
              dimname = item.Description
              dimvalue = {x: 1, y: 2, z: 1}
              color = "darkorange"
            }
            else if(item.Dimension == "Medium Box" || item.Dimension == "Box B" || item.Dimension == "15X10X15" || item.Dimension == "52X22X145" || item.Dimension == "52x22x145")
            {
                dimname = item.Description
                dimvalue = {x: 4, y: 4, z: 4}
                color = "green"
            }
            else if(item.Dimension == "Large Box" || item.Dimension == "Box C" || item.Dimension == "40X30X40" || item.Dimension == "48X20X145" || item.Dimension == "48x20x145")
            {
                dimname = item.Description
                dimvalue = {x: 10, y: 10, z: 10}
                color = "indigo"
            }
            else{
              dimname = item.Description
              dimvalue = {x: 1, y: 2, z: 1}
              color = "darkorange"
            }
  
          
            this.incomingitems.push({
              refId: i,
              color: color,
              weight: Number(item.UnitWeight),
              name: dimname,
              dimensions:  dimvalue,
              quantity : Number(item.Quantity),
            });
           // Calculate total quantity from incoming items
          let totalQuantity = this.incomingitems.reduce((total, currentItem) => {
              return currentItem.quantity;  // Accumulate the quantity
          }, 0);

          // Determine the starting point for the next set of numbers
          let currentMax = this.totitemsandboxes.length > 0 ? this.totitemsandboxes[this.totitemsandboxes.length - 1] : 0;

          // Push values from currentMax + 1 to currentMax + totalQuantity into totitemsandboxes
          for (let i = currentMax + 1; i <= currentMax + totalQuantity; i++) {
              this.totitemsandboxes.push(i);
          }

          // Update the currentMax after pushing the first set of numbers
          currentMax = this.totitemsandboxes[this.totitemsandboxes.length - 1];
            });
        // After the loop, continue with delitems.length
        let currentMax = this.totitemsandboxes.length > 0 ? this.totitemsandboxes[this.totitemsandboxes.length - 1] : 0;

        // Push values from currentMax + 1 to currentMax + delitems.length
        for (let i = currentMax + 1; i <= currentMax + delitems.length + 2; i++) {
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
          boxTypeSets: ["usps", "fedex"],
          eye: { x: 1, y: 1, z: 1 },
          packOrigin: { x: 0, y: 0, z: 0 },
          zone: 0,
          random: false,
          n: 5,
          randomMaxDimension: 30,
          randomMaxWeight: 30,
          seed: false,
          imgSize: 400,
          template: "demo.tmpl",
          coordOrder: [0, 1, 2],
          cohortPacking: false,
          cohortMax: 2,
          allowableOverhang: -1,
          placementStyle: "default",
        };
        
        //console.log("ListofItems: " + JSON.stringify(config));
        
        const hideBoxes = (): void => {
          const parents = document.querySelectorAll<SVGSVGElement>('svg');
          parents.forEach((svg) => {
            svg.childNodes.forEach((element) => {
              if ((element as Element).tagName === "polygon") {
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
                dimensions: element.dimensions ? [element.dimensions.x, element.dimensions.y, element.dimensions.z] : [1, 1, 1],
                boxItems: [{ id: element.uniqueId, index: element.index, color: element.color }],
              };
            } else {
              skus[id].boxItems.push({ id: element.uniqueId, index: element.index, color: element.color });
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
                    .map((item) => `<li data-box-index="${index}" data-volume-index="${item.index}" style="width:20px; height:20px; margin:0 5px 5px 0; float:left; background-color:${item.color}"></li>`)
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

        const generateMarkup = (svg: string, boxes: any, boxLength, currentIndex): HTMLElement => {
          const parsed = parsedItems(boxes.box.items);
          const boxId = boxes.box.id;
        
          // Create the main layout container
          const layout = document.createElement('div');
          layout.style.display = 'flex';
          layout.style.flexDirection = 'column';
          layout.style.alignItems = 'flex-start';
          layout.style.marginBottom = '40px';  // Add some space below each section
        
          // Create a wrapper for the svg and table
          const boxWrapper = document.createElement('div');
          boxWrapper.style.display = 'flex';
          boxWrapper.style.justifyContent = 'space-between';  // Align SVG and table side by side
          boxWrapper.style.width = '100%';
          boxWrapper.style.alignItems = 'center'; // Ensure the SVG and table align at the top
          boxWrapper.style.position = 'relative';
        
          // Create the SVG wrapper
          const svgWrap = document.createElement('div');
          svgWrap.style.flex = '1';  // Allow the SVG to take up part of the space
          svgWrap.innerHTML = svg;

          // Create the Index Number wrapper
          const boxNumWrap = document.createElement('div');
          boxNumWrap.innerHTML = currentIndex + 1;
          boxNumWrap.classList.add('pack-num');
        
          // Create the table for item details
          const itemKey = document.createElement('table');
          itemKey.style.flex = '1';  // Allow the table to take up the remaining space
          itemKey.style.borderCollapse = 'collapse';
          itemKey.style.width = '100%';
          itemKey.style.height = 'auto'; // Ensure table height is based on content
          itemKey.style.margin = '0';  // Prevent margins
          
        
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
            separator.style.border = '1px solid #003366';  // Customize the color of the line if necessary
            layout.appendChild(separator);  // Add the separator between the sections
          }
        
          return layout;
        };
        
        
        
        
        const activateBox = (boxId: string, itemId: string, toggle: boolean): void => {
          const elems = document.querySelectorAll<SVGElement>(`figure[data-box-index="${boxId}"] polygon[data-volume-index="${itemId}"]`);
          const parent = document.querySelector<HTMLElement>(`figure[data-box-index="${boxId}"]`);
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
              const box = (e.target as HTMLElement).getAttribute('data-box-index');
              const item = (e.target as HTMLElement).getAttribute('data-volume-index');
              if (box && item) activateBox(box, item, true);
            });
            element.addEventListener('mouseleave', (e) => {
              const box = (e.target as HTMLElement).getAttribute('data-box-index');
              const item = (e.target as HTMLElement).getAttribute('data-volume-index');
              if (box && item) activateBox(box, item, false);
            });
          });
        };
        
     
        const writeLegend = (json: any): void => {
          const packData = json;
          const index = this.messages.length - 1;
          const target = document.querySelector<HTMLElement>(`#pack-list-${index}`);
          const svgs = packData.svgs;
          const boxes = packData.boxes;
          boxes.forEach((box: any, index: number) => {
            target?.appendChild(generateMarkup(svgs[index], box, boxes.length - 1, index));
          });
          try{
            target.classList.add("svg-viewer");
          }catch{}
          
    
          
          hideBoxes();
    
          
          addLegendListeners();
          
        };
        
          const request = new XMLHttpRequest();
          const method = 'POST';
          const url = 'https://api.paccurate.io/';
          const packObj = config;
          request.open(method, url, true);
          request.setRequestHeader('Authorization', 'apikey 6UZlPsHAqp43MMUUU4Zg83yCuiJHTvbz');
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

                    const botMessage = new Message('bot', this.getsetpbystepboxinfo(),'svg-content');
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

  getsetpbystepboxinfo(){
    //const newItems = [1, 2, 3, 4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];  
    
    // newItems.forEach(item => {
    //   this.activeBoxes.push(item);
    // });
    this.totitemsandboxes.forEach(item => {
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

  getBotAnswer(msg: string) {
    const msgwords: string[] = msg.split(" ");
   console.log("module here",msg);
    if(msg.includes('png')){
    
    }else if(msg.includes('RATE') || msg.includes('Rate') || msg.includes('rate')){
      
      if(msg.includes(' ')){
        this.checkspc = true;
      }

      if(this.checkspc){
        const words: string[] = msg.split(" ");
        const userMessage = new Message('user', msg,'text');
        setTimeout(()=>{
          this.conversation.next([userMessage]);
        }, 200);

        
        //this.messages.push({ author: 'user', content: custommsg ,type:'custom-text'});


        this.processFreightShop(words[1]);
      }else{
        const botMessage = new Message('bot', this.getShipReqByDocNo(msg,'RATE'),'text');
        setTimeout(()=>{
          this.conversation.next([botMessage]);
        }, 2000);
      }

    }
    else if(msgwords[0].toLowerCase() === "shipto") {
      // Normalize the message to check for spaces or formatting
      if(msg.toLowerCase().includes('ship to')) {
        this.checkspc = true; // Handle cases with spaces like "ship to"
      }
      
      console.log(msgwords);
      this.shipByName(msgwords); // Call the shipByName method
    }
    
    else if (msgwords[0] == "SHIP" || msgwords[0] == "ship" || msgwords[0] == "Ship"){
      if(msg.includes(' ')){
        this.checkspc = true;
      }

      if(this.checkspc){
        const words: string[] = msg.split(" ");
        const userMessage = new Message('user', msg,'text');
        setTimeout(()=>{
          this.conversation.next([userMessage]);
        }, 200);

        
        this.getShipReqByDocNo(words[1],'SHIP');
        
      }else{
        const botMessage = new Message('bot', this.getShipReqByDocNo(msg,'SHIP'),'text');
        setTimeout(()=>{
          this.conversation.next([botMessage]);
        }, 2000);
      }


     }
    else if(msgwords[0] == 'PACKSHIP' || msgwords[0] == 'Pack&Ship' || msgwords[0] == 'PackShip' || msgwords[0] == 'PackAndShip' ){
      if(msg.includes(' ')){
        this.checkspc = true;
      }

      if(this.checkspc){
        const words: string[] = msg.split(" ");
        const userMessage = new Message('user', msg,'text');
        setTimeout(()=>{
          this.conversation.next([userMessage]);
        }, 200);

       
        setTimeout(()=>{
          const botMessage = new Message('bot', '','svg-content');
          this.conversation.next([botMessage]);
        }, 1000);
        
        const abc: any[]=[];
        setTimeout(()=>{
          //this.getpaccurateinfo(abc).subscribe(() => {});
          this.getShipReqByDocNo(words[1],'PACKSHIP');
        },2000);
        
      }else{
        const botMessage = new Message('bot', 'Invalid Entry!','text');
        setTimeout(()=>{
          this.conversation.next([botMessage]);
        }, 2000);
      }
    }
    else if(msgwords[0] == "PACK" || msgwords[0] == "Pack"){
      if(msg.includes(' ')){
        this.checkspc = true;
      }

      if(this.checkspc){
        const words: string[] = msg.split(" ");
        const userMessage = new Message('user', msg,'text');
        setTimeout(()=>{
          this.conversation.next([userMessage]);
        }, 200);
        setTimeout(()=>{
          const botMessage = new Message('bot', '','svg-content');
          this.conversation.next([botMessage]);
        }, 1000);
        
        const abc: any[]=[];
        setTimeout(()=>{
          //this.getpaccurateinfo(abc).subscribe(() => {});
          this.getShipReqByDocNo(words[1],'PACK');
        },2000);
        
      }else{
        const botMessage = new Message('bot', 'Invalid Entry!','text');
        setTimeout(()=>{
          this.conversation.next([botMessage]);
        }, 2000);
      }
    }

    else{
      
      const userMessage = new Message('user', msg,'text');
      setTimeout(()=>{
        this.conversation.next([userMessage]);
      }, 200);
      
      if(msg == 'Hello' || msg == 'hello' || msg == 'Hi' || msg == 'hi'){
        const botMessage = new Message('bot', 'Welcome to ShipperCopilot','text');
        setTimeout(()=>{
          this.conversation.next([botMessage]);
        }, 2000);
      }else{
        const botMessage = new Message('bot', 'Invalid Entry!','text');
        setTimeout(()=>{
          this.conversation.next([botMessage]);
        }, 2000);
      }

      
    }
    
    
  }


  getBotMessage(question: string){
    let answer = this.messageMap[question];
    return answer || this.messageMap['defaultmsg'];
    
  }

  
  idforHU : any;
  getShipReqByDocNo(docno: string,type: string) {
    let messagereturn: string = '';
    this.xfservice.getShipRequest(docno).subscribe(data => {
      let error = "";       
      try {
        if (data.length === 0) {            
          error = "Invalid Doc Number";            
          messagereturn = error;

          
          if(type == "PACK"){
            let custommsg: any = "ShipperCopilot can perform cartonization and autopack for delivery number "+ docno +", but I am unable to proceed as I could not find the associated order.";
          const usercustomMessage = new Message('user', custommsg,'custom-text');
          setTimeout(()=>{
            this.conversation.next([usercustomMessage]);
          }, 200);
          }
          else if(type == "PACKSHIP"){
            let custommsg: any = "I am unable to perform the pack and ship process for delivery number "+ docno +".";
          const usercustomMessage = new Message('user', custommsg,'custom-text');
          setTimeout(()=>{
            this.conversation.next([usercustomMessage]);
          }, 200);
          }
          else{
            let custommsg: any = "I am unable to process the shipment for delivery number "+ docno +", as it appears to be an invalid number.";
          const usercustomMessage = new Message('user', custommsg,'custom-text');
          setTimeout(()=>{
            this.conversation.next([usercustomMessage]);
          }, 200);
          }
          // const botMessage = new Message('bot', messagereturn, 'text');
          // setTimeout(() => {
          //   this.conversation.next([botMessage]);
          // }, 2000);
        } else {
          this.shiprequest = data?.[0]?.details;
          this.idforHU =  data?.[0]?.id;
          console.log(this.shiprequest);

          // Extract ItemsInfo from Packages or InternationalDetails
          const incomingItemsInfo = data?.[0]?.details.Items || [];

          if(type == "PACK"){
            let custommsg: any = "Delivery "+ docno +" with "+ incomingItemsInfo.length +" items has been auto-packed by ShipperCopilot for enhanced optimization.";
            const usercustomMessage = new Message('user', custommsg,'custom-text');
            setTimeout(()=>{
              this.conversation.next([usercustomMessage]);
            }, 200);

            setTimeout(()=>{
              const botMessage = new Message('bot', '','svg-content');
              this.conversation.next([botMessage]);
            }, 1000);
            this.getpaccurateinfo(incomingItemsInfo).subscribe(paccurresponse => {});
            
          }else if(type == "PACKSHIP"){
            
            let custommsg: any = "Pack and ship completed for Delivery  "+ docno +" by ShipperCopilot.";
            const usercustomMessage = new Message('user', custommsg,'custom-text');
            setTimeout(()=>{
              this.conversation.next([usercustomMessage]);
            }, 200);
            setTimeout(()=>{
              const botMessage = new Message('bot', '','svg-content');
              this.conversation.next([botMessage]);
            }, 1000);
            this.getpaccurateinfo(incomingItemsInfo).subscribe(paccurresponse => {});
            incomingItemsInfo.forEach(item => {
                this.products.push({
                  product: item.ProductNo,
                  totalQuantity: parseInt(item.Quantity),
                  balanceQuantity: 0,
                  partialQuantity: parseInt(item.Quantity), // Initialize partial quantity
                  deducted: false, // Add any other necessary fields
                  Quantity : item.Quantity,
                  UnitWeight : item.UnitWeight
                });
            });
            this.packAllItems(this.shiprequest,'SHIP');
          }
          else{

            let custommsg: any = "Delivery "+ docno +" has been processed and shipped by ShipperCopilot";
        const usercustomMessage = new Message('user', custommsg,'custom-text');
        setTimeout(()=>{
          this.conversation.next([usercustomMessage]);
        }, 200);

            incomingItemsInfo.forEach(item => {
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
                  Quantity : item.Quantity,
                  UnitWeight : item.UnitWeight
                });
            });
            this.packAllItems(this.shiprequest,'SHIP');
          }
          
       
          
        }
      } catch (e) {
        messagereturn = "Invalid Doc Number";    
        const userMessage = new Message('bot', messagereturn, 'text');
        this.conversation.next([userMessage]);
      }
    });
    return messagereturn;
  }
  products : any = [];
  packedItems : any = [];
  messagereturn: string = '';
  packAllItems(shipmentData,type): void {
   
    // Prepare valid products by updating partialQuantity to balanceQuantity
    if(type === "RATE")
    {
      const validProducts = this.products
      .filter(product => 
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: product.balanceQuantity,
        };
      });
      const commonUnit:any = 'kg'; // You can choose 'kg' or 'lbs' as the common unit
      const conversionFactor = 2.20462; // 1 kg = 2.20462 lbs
    
      // Convert weight to the common unit and calculate the total weight
      const totalWeight = this.products
        .filter(product => product.product && product.totalQuantity > 0)
        .reduce((sum, product) => {
          const unitWeight = parseFloat(product.UnitWeight || 0);
    
          // Convert to common unit (e.g., kg) if needed
          if (product.WeightUnits && product.WeightUnits.toLowerCase() === 'lbs') {
            // Convert lbs to kg if the common unit is kg
            return commonUnit === 'kg' ? sum + (unitWeight / conversionFactor) : sum + unitWeight;
          } else {
            // Convert kg to lbs if the common unit is lbs
            return commonUnit === 'lbs' ? sum + (unitWeight * conversionFactor) : sum + unitWeight;
          }
        }, 0);
    
      // Get dimension units from the first valid product, or default if not present
      const dimensionUnits = this.products.length > 0 ? this.products[0].UnitWeight : '';
    
      // Prepare the payload
      const payload = {
        ItemsInfo: this.products.map(product => ({
          ...product,
          partialQuantity: product.balanceQuantity,
        })),
        SpecialServices: {},
        Weightunits: totalWeight.toFixed(2), // Set the total weight, rounded to 2 decimal places
        DimensionUnits: dimensionUnits, // Use dimension units from the first product
        id: this.idforHU,
        IsInternal: true,
      };

    this.ShipNowService.packAllItems(payload).subscribe((response) => {
      console.log(response);
      let res = JSON.parse(response)
      if (res && res.ItemsInfo) {
        // Mapping ItemsInfo from response to package structure
        const newPackages = res.ItemsInfo.map(item => ({
          ItemsInfo: [{
            ItemNo: '',  // Update with your logic
            ProductNo: item.product,
            Description: item.Description || '',  // Map Description if available
            IsDG: false,
            UnitCost: '',  // Map UnitCost if needed
            UnitWeight: item.UnitWeight,
            Dimension: item.Dimension || '10X10X10',  // Map Dimension if available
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
            Balance: item.balanceQuantity
          }],
          SpecialServices: {},
          Weightunits: item.UnitWeight || '',
          DimensionUnits: res.DimensionUnits,
          Sno: 1,
          HU: res.HU,  // Example HU, map as needed
          Weight: totalWeight.toString(),
          Dimension: item.Dimension || '',  // Add dimension from response if available
          PackageSpecialServiceTyeps: []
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
        this.makeAPIcallFeight(this.shipment)
  
       console.log(this.shipment);
      }
      return;
      // Show success toast
    //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
    }, (error) => {
      // Show error toast
    });
    }
    else{
      const validProducts = this.products
      .filter(product => 
        product.product &&
        product.totalQuantity > 0 &&
        product.balanceQuantity >= 0 &&
        product.partialQuantity >= 0
      )
      .map(product => {
        // Update partialQuantity to balanceQuantity for payload
        return {
          ...product,
          partialQuantity: product.balanceQuantity,
        };
      });
      const commonUnit:any = 'kg'; // You can choose 'kg' or 'lbs' as the common unit
      const conversionFactor = 2.20462; // 1 kg = 2.20462 lbs
    
      // Convert weight to the common unit and calculate the total weight
      const totalWeight = this.products
        .filter(product => product.product && product.totalQuantity > 0)
        .reduce((sum, product) => {
          const unitWeight = parseFloat(product.UnitWeight || 0);
    
          // Convert to common unit (e.g., kg) if needed
          if (product.WeightUnits && product.WeightUnits.toLowerCase() === 'lbs') {
            // Convert lbs to kg if the common unit is kg
            return commonUnit === 'kg' ? sum + (unitWeight / conversionFactor) : sum + unitWeight;
          } else {
            // Convert kg to lbs if the common unit is lbs
            return commonUnit === 'lbs' ? sum + (unitWeight * conversionFactor) : sum + unitWeight;
          }
        }, 0);
    
      // Get dimension units from the first valid product, or default if not present
      const dimensionUnits = this.products.length > 0 ? this.products[0].UnitWeight : '';
    
      // Prepare the payload
      const payload = {
        ItemsInfo: this.products.map(product => ({
          ...product,
          partialQuantity: product.balanceQuantity,
        })),
        SpecialServices: {},
        Weightunits: totalWeight.toFixed(2), // Set the total weight, rounded to 2 decimal places
        DimensionUnits: dimensionUnits, // Use dimension units from the first product
        id: this.idforHU,
        IsInternal: true,
      };

    this.ShipNowService.packAllItems(payload).subscribe((response) => {
      console.log(response);
      let res = JSON.parse(response)
      if (res && res.ItemsInfo) {
        // Mapping ItemsInfo from response to package structure
        const newPackages = res.ItemsInfo.map(item => ({
          ItemsInfo: [{
            ItemNo: '',  // Update with your logic
            ProductNo: item.product,
            Description: item.Description || '',  // Map Description if available
            IsDG: false,
            UnitCost: '',  // Map UnitCost if needed
            UnitWeight: item.UnitWeight || '',
            Dimension: item.Dimension || '',  // Map Dimension if available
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
            Balance: item.balanceQuantity
          }],
          SpecialServices: {},
          Weightunits: item.UnitWeight || '',
          DimensionUnits: res.DimensionUnits,
          Sno: 1,
          HU: res.HU,  // Example HU, map as needed
          Weight: totalWeight.toString(),
          Dimension: item.Dimension || '',  // Add dimension from response if available
          PackageSpecialServiceTyeps: []
        }));
    
        // Copying current shipment data
        console.log(shipmentData);
        // Append the new packages to the existing Packages
        shipmentData.Packages = [...shipmentData.Packages, ...newPackages];
    
        // Ensure Items (products) stay the same unless specifically updated
        delete shipmentData.Items;

        // Assign the updated shipmentData back to this.shipment
        this.shipment = shipmentData;
    
        console.log('Updated Shipment Data:', JSON.stringify(this.shipment));
           // Call BookShipment as before
           let messagereturn: string = '';
           this.xfservice.BookShipment(this.shiprequest, this.shiprequest.CarrierDetails.Carrier).subscribe(shipresponse => {
            // Existing BookShipment logic
            console.log("Shipment_Response: " + JSON.stringify(shipresponse));
            let error = "";
        const shippingDocument = shipresponse.shippingDocuments.find((doc: any) => doc.contentType === 'LABEL');
        if (shippingDocument && shippingDocument.encodedLabel) {
            this.imagecode = `data:image/png;base64,${shippingDocument.encodedLabel}`;
            const userMessage = new Message('bot', this.imagecode, 'image');
             setTimeout(()=>{
             this.conversation.next([userMessage]);
             }, 200);
             
          }
          if (shipresponse.status == "Error") {
            shipresponse.Errors.forEach((err: any) => {
                error = err;
                messagereturn = err;
                const userMessage = new Message('bot', messagereturn,'text');
            this.conversation.next([userMessage]);   
              return error;
            })
          }else if (shipresponse.status == "Success") {
            this.shiprequest = shipresponse;

            Object.keys(this.shiprequest.HeaderInfo).forEach((key) => {

                console.log(key + '   ' + this.shiprequest.HeaderInfo[key])
                this.shiprequest[key] = this.shiprequest.HeaderInfo[key]
    
                console.log(this.shiprequest[key])
              })

              Object.keys(this.shiprequest.CarrierDetails).forEach((key) => {

                console.log(key + '   ' + this.shiprequest.CarrierDetails[key])
                this.shiprequest[key] = this.shiprequest.CarrierDetails[key]
    
                console.log(this.shiprequest[key])
              })


              var manifestship = JSON.parse(JSON.stringify(this.shiprequest));
          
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
              const botMessage = new Message('bot', messagereturn,'text');
              setTimeout(()=>{
                this.conversation.next([botMessage]);
              }, 2000); 
                 

            });
          }
            
            
            
            console.log("Shipment_Response: " + JSON.stringify(shipresponse));
          });
  
       console.log(this.shipment);
      }
      return;
      // Show success toast
    //  this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Items packed successfully!', life: 3000 });
    }, (error) => {
      // Show error toast
    });
    }

  }
  

  processFreightShop(docno: string):void {

    
     
        this.xfservice.getShipRequest(docno).subscribe(docdata => {
          let error = "";      
          if(docdata.length == ''){            
            error = "Invalid Doc Number";  
            let custommsg: any = "I am unable to perform rate shopping for order "+ docno +", as I could not locate the necessary details.";
            const usercustomMessage = new Message('user', custommsg,'custom-text');
            setTimeout(()=>{
              this.conversation.next([usercustomMessage]);
            }, 200);          
            
           }else{


            let custommsg: any = "Rate shopping for Delivery "+ docno +" provided by ShipperCopilot offered optimal recommendations.";
        const usercustomMessage = new Message('user', custommsg,'custom-text');
        setTimeout(()=>{
          this.conversation.next([usercustomMessage]);
        }, 200);


            this.shipment = docdata[0].details;
            this.shiprequest = docdata?.[0]?.details;
          this.idforHU =  docdata?.[0]?.id;
          console.log(this.shiprequest);

          // Extract ItemsInfo from Packages or InternationalDetails
          const incomingItemsInfo = docdata?.[0]?.details.Items || [];
          console.log(incomingItemsInfo);
  
          // Append incoming ItemsInfo to existing products
          incomingItemsInfo.forEach(item => {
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
                Quantity : item.Quantity,
                UnitWeight : item.UnitWeight
              });
          });
          this.packAllItems(this.shiprequest,'RATE');
        
            }
           });
           
  }

  makeAPIcallFeight(shipment):void
  {
    this.FreightShopResult = [];
    this.xfservice.getLocationMasterData().subscribe((data) => {
    
              
      this.LocationMasterData = data;
      
      this.Original_LocationMasterData = JSON.parse(JSON.stringify(data));
      let rowdata = this.Original_LocationMasterData.location.filter((item: any) => item.LocationId == data['xLocationId'])
      this.currentSelectedLocationid = rowdata[0]
      
      var activeCarriers = this.LocationMasterData.carriers.filter((carrierDetails: any) => carrierDetails.IsActive == true)
      
    if (activeCarriers.length > 0) {
      this.LocationMasterData.carrieraccounts = this.Original_LocationMasterData.carrieraccounts.filter((ca: any) => ca.LocationId == this.currentSelectedLocationid['LocationId'] && ca.IsActive == true)

      const activeCarrierAccounts = this.LocationMasterData.carrieraccounts.filter(
        (accDetails: any) => activeCarriers.some((carrierDetails: any) => carrierDetails.CarrierName == accDetails.CarrierName && accDetails.IsActive == true));
      
        if (activeCarrierAccounts.length > 0) {
        var carrieslist: string[] = [];
        var rateRequest: any[] = [];//JSON.parse(JSON.stringify(this.shipment))//Object.assign({},this.shipment);
        var rateResponse: Observable<any>[] = []
        //activeCarrierAccounts.forEach((acc: any, index: number) => {
          // if(acc.CarrierName == "FedEx" || acc.CarrierName == "UPS" || acc.CarrierName == "ABF" || acc.CarrierName == "RL"){

          // }
          rateRequest.push(shipment)
          
          // rateRequest[index].CarrierDetails.Carrier = acc.CarrierName;
          // rateRequest[index].CarrierDetails.UserId = acc.UserId;
          // rateRequest[index].CarrierDetails.Password = acc.Password;
          // rateRequest[index].CarrierDetails.ShippingAccount = acc.Account;
          // rateRequest[index].CarrierDetails.PaymentType = 'Sender';

          rateRequest[0].CarrierDetails.Carrier = "FedEx";
          rateRequest[0].CarrierDetails.UserId = "l70c717f3eaf284dc9af42169e93874b6e";
          rateRequest[0].CarrierDetails.Password = "7f271bf486084e8f8073945bb7e6a020";
          rateRequest[0].CarrierDetails.ShippingAccount = "740561073";
          rateRequest[0].CarrierDetails.PaymentType = 'Sender';

          //console.log("Rate_Request_" + "FedEx" + "_" + JSON.stringify(rateRequest[index]));

          //rateResponse.push(this.xfservice.processRateShop(rateRequest[index], rateRequest[index].CarrierDetails['Carrier'] + 'Rate'))
          const request = new XMLHttpRequest();
          const method = 'POST';
          const url = 'https://shipapiv2.cfapps.eu10-004.hana.ondemand.com/' + rateRequest[0].CarrierDetails['Carrier'] + 'Rate';
          const packObj = rateRequest[0];
          request.open(method, url, true);
          request.setRequestHeader('Content-Type', 'application/json');
          request.onreadystatechange = () => {
            if (request.readyState === XMLHttpRequest.DONE) {
              const status = request.status;
              if (status === 0 || (status >= 200 && status < 400)) {
                try {
                  const packResponse = JSON.parse(request.responseText);
                  rateResponse.push(packResponse);

                  rateRequest[0].CarrierDetails.Carrier = "UPS";
                  rateRequest[0].CarrierDetails.UserId = "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA";
                  rateRequest[0].CarrierDetails.Password = "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK";
                  rateRequest[0].CarrierDetails.ShippingAccount = "B24W72";
                  rateRequest[0].CarrierDetails.PaymentType = 'Sender';

                  const upsrequest = new XMLHttpRequest();
                  const method = 'POST';
                  const url = 'https://shipapiv2.cfapps.eu10-004.hana.ondemand.com/' + 'UPSRate';
                  const upspackObj = rateRequest[0];
                  upsrequest.open(method, url, true);
                  upsrequest.setRequestHeader('Content-Type', 'application/json');
                  upsrequest.onreadystatechange = () => {
                    if (upsrequest.readyState === XMLHttpRequest.DONE) {
                      const upsstatus = upsrequest.status;
                      if (upsstatus === 0 || (upsstatus >= 200 && upsstatus < 400)) {
                        const upspackResponse = JSON.parse(upsrequest.responseText);
                        rateResponse.push(upspackResponse);
                      

                
                        let ABFdata: any[] = [];
                        ABFdata = [{"Carrier":"ABF Freight","AccountNumber":"","serviceCode":"STND","serviceName":"Standard","publishedFreight":"206.13","discountFreight":"206.13","expectedDeliveryDate":"2024-09-17","transitDays":"1 Day"},{"Carrier":"ABF Freight","AccountNumber":"","serviceCode":"GTD_NOON","serviceName":"Time Critical by noon","publishedFreight":"407.00","discountFreight":"407.00","expectedDeliveryDate":"2024-09-17","transitDays":"2024-09-17"},{"Carrier":"ABF Freight","AccountNumber":"","serviceCode":"GTD_PM","serviceName":"Time Critical by 5pm","publishedFreight":"370.00","discountFreight":"370.00","expectedDeliveryDate":"2024-09-17","transitDays":"2024-09-17"}];
                        
                        
                        // Loop through ABFdata and push each item to rateResponse
                        ABFdata.forEach((item) => {
                         rateResponse.push(item);
                        });

                        let RLData: any[] = [];
                        RLData = [{"Carrier":"RandL Freight","AccountNumber":"","serviceCode":"STD","serviceName":"Standard Service","publishedFreight":670.62,"discountFreight":670.62,"expectedDeliveryDate":"2024-09-17T00:00:00.000Z","transitDays":1,"surCharges":[{"type":"","description":"Class: 50","amount":"$3.42"},{"type":"MINIMUM","description":"Minimum Charge","amount":"$670.62"},{"type":"DISCNT","description":"R+L Discount Saves This Much","amount":"$435.90"},{"type":"DISCNF","description":"Discounted Freight Charge","amount":"$234.72"},{"type":"FUEL","description":"Fuel Surcharge","amount":"$71.12"},{"type":"NET","description":"Net Charge","amount":"$305.84"}]},{"Carrier":"RandL Freight","AccountNumber":"","serviceCode":"GSDS","serviceName":"Guaranteed Service","publishedFreight":729.22,"discountFreight":729.22,"expectedDeliveryDate":"2024-09-17T00:00:00.000Z","transitDays":1,"surCharges":[{"type":"","description":"Class: 50","amount":"$3.42"},{"type":"MINIMUM","description":"Minimum Charge","amount":"$670.62"},{"type":"DISCNT","description":"R+L Discount Saves This Much","amount":"$435.90"},{"type":"DISCNF","description":"Discounted Freight Charge","amount":"$234.72"},{"type":"FUEL","description":"Fuel Surcharge","amount":"$71.12"},{"type":"NET","description":"Net Charge","amount":"$305.84"}]}];
                        RLData.forEach((item) => {
                          rateResponse.push(item);
                         });
 
                        rateResponse.forEach(rateres => {
                                    this.FreightShopResult = this.FreightShopResult.concat(rateres);
                                    })
                                    const jsonarr: any = this.handleMissingTransitDays(this.FreightShopResult);
                                    (jsonarr || []).forEach((item: any) => {
                                      if(item.expectedDeliveryDate) {
                                        item.expectedDeliveryDate = this.datePipe.transform(item?.expectedDeliveryDate, 'yyyy-MM-dd HH:mm:ss') || '';
                                      }
                                    })
                                    const lowestDiscountFreight = jsonarr.reduce((prev, curr) => {
                                      return curr.discountFreight < prev.discountFreight ? curr : prev;
                                    }).discountFreight;
                                    const updatedjsonarr = jsonarr.map(item => ({
                                      ...item,
                                      isLowestlowestDiscountFreight: item.discountFreight === lowestDiscountFreight
                                    }));
                                    const botMessage = new Message('bot', updatedjsonarr,'json-array');
                                      setTimeout(()=>{
                                      this.conversation.next([botMessage]);
                                      }, 1000);
                        // rateRequest[0].CarrierDetails.Carrier = "ABF";
                        // rateRequest[0].CarrierDetails.UserId = "ABFESHIPJET";
                        // rateRequest[0].CarrierDetails.Password = "Legacy!@3";
                        // rateRequest[0].CarrierDetails.AccessKey = "JVG9SX85";
                        // rateRequest[0].CarrierDetails.ShippingAccount = "";
                        // rateRequest[0].CarrierDetails.PaymentType = 'Sender';
                        // const abfrequest = new XMLHttpRequest();
                        // const method = 'POST';
                        // const url = 'https://shipapiv2.cfapps.eu10-004.hana.ondemand.com/' + 'abfRate';
                        // const abfpackObj = rateRequest[0];
                        // abfrequest.open(method, url, true);
                        // abfrequest.setRequestHeader('Content-Type', 'application/json');
                        // abfrequest.onreadystatechange = () => {
                        //   if (abfrequest.readyState === XMLHttpRequest.DONE) {
                        //     const abfstatus = abfrequest.status;
                        //     if (abfstatus === 0 || (abfstatus >= 200 && abfstatus < 400)) {
                        //       const abfpackResponse = JSON.parse(abfrequest.responseText);
                        //       rateResponse.push(abfpackResponse);
                              
                        //       rateRequest[0].CarrierDetails.Carrier = "RL";
                        //       rateRequest[0].CarrierDetails.AccessKey = "ItO0YzFzIxZ1Q0MWQtZWNlZi00MDVkLTgxYzNGNiQlMzMTkTC";
                        //       rateRequest[0].CarrierDetails.PaymentType = 'Sender';


                        //       const rlrequest = new XMLHttpRequest();
                        //       const method = 'POST';
                        //       const url = 'https://shipapiv2.cfapps.eu10-004.hana.ondemand.com/' + 'RLRate';
                        //       const rlpackObj = rateRequest[0];
                        //       rlrequest.open(method, url, true);
                        //       rlrequest.setRequestHeader('Content-Type', 'application/json');
                        //       rlrequest.onreadystatechange = () => {
                        //       if (rlrequest.readyState === XMLHttpRequest.DONE) {
                        //         const rlstatus = rlrequest.status;
                        //       if (rlstatus === 0 || (rlstatus >= 200 && rlstatus < 400)) {
                        //         const rlpackResponse = JSON.parse(rlrequest.responseText);
                        //         rateResponse.push(rlpackResponse);

                        //         // rateResponse.forEach(rateres => {
                        //         // this.FreightShopResult = this.FreightShopResult.concat(rateres);
                        //         // })
                        //         // const jsonarr: Array<{}> = this.handleMissingTransitDays(this.FreightShopResult);
                        //         // const botMessage = new Message('bot', jsonarr,'json-array');
                        //         //   setTimeout(()=>{
                        //         //   this.conversation.next([botMessage]);
                        //         //   }, 1000);


                        //         rateResponse.forEach(rateres => {
                        //           this.FreightShopResult = this.FreightShopResult.concat(rateres);
                        //           })
                        //           const jsonarr: any = this.handleMissingTransitDays(this.FreightShopResult);
                        //           (jsonarr || []).forEach((item: any) => {
                        //             if(item.expectedDeliveryDate) {
                        //               item.expectedDeliveryDate = this.datePipe.transform(item?.expectedDeliveryDate, 'yyyy-MM-dd HH:mm:ss') || '';
                        //             }
                        //           })
                        //           const lowestDiscountFreight = jsonarr.reduce((prev, curr) => {
                        //             return curr.discountFreight < prev.discountFreight ? curr : prev;
                        //           }).discountFreight;
                        //           const updatedjsonarr = jsonarr.map(item => ({
                        //             ...item,
                        //             isLowestlowestDiscountFreight: item.discountFreight === lowestDiscountFreight
                        //           }));
                        //           const botMessage = new Message('bot', updatedjsonarr,'json-array');
                        //             setTimeout(()=>{
                        //             this.conversation.next([botMessage]);
                        //             }, 1000);
        
                                    

                        //           }
                        //         }
                        //       };rlrequest.send(JSON.stringify(rlpackObj));
                              
                        //     }
                        //   }
                        // };abfrequest.send(JSON.stringify(abfpackObj));






                     
                     }
                    }
                  };upsrequest.send(JSON.stringify(upspackObj));
                  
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
          
          
          
          
          
         // console.log("Rate_Response_" + acc.CarrierName + "_" + JSON.stringify(rateResponse));
       // });

        forkJoin(rateResponse).subscribe((res) => {
         
          this.FreightShopResult = [];
          rateResponse.forEach(rateres => {
            this.FreightShopResult = this.FreightShopResult.concat(rateres);
          })
          const jsonarr: Array<{}> = this.handleMissingTransitDays(this.FreightShopResult);
          const botMessage = new Message('bot', jsonarr,'json-array');
            setTimeout(()=>{
              this.conversation.next([botMessage]);
            }, 1000);
        
        }, error => {
          // alert('An error occurred:' + error);
        });
        // forkJoin(rateResponse).subscribe((res) => {
         
        //   this.FreightShopResult = [];
        //   res.forEach(rateres => {
        //     this.FreightShopResult = this.FreightShopResult.concat(rateres);
        //   })
        //   //console.log(this.handleMissingTransitDays(this.FreightShopResult));
          
        //   // this.FreightShopResult = this.FreightShopResult.map((item) => {
        //   //   return {
        //   //     ...item, // Spread the original properties
        //   //     expectedDeliveryDate: item.expectedDeliveryDate.replace('T', ' ') // Replace "T" with a space
        //   //   };
        //   // });
        //   // console.log(this.FreightShopResult);
        //   const jsonarr: Array<{}> = this.handleMissingTransitDays(this.FreightShopResult);
        //   //const finaljsonarr: Array<{}> = this.formatDateTime(jsonarr);
          
        //   const botMessage = new Message('bot', jsonarr,'json-array');
        //     setTimeout(()=>{
        //       this.conversation.next([botMessage]);
        //     }, 1000);
        
        // }, error => {
        //   // alert('An error occurred:' + error);
        // });


      }



    }
      
      
      
    });
  }
  companyName : any;
  shipByName(words:any)
  {
    let startMsg:any = `Labels generation started.....` 
    const usercustomMessage1 = new Message('user', startMsg,'custom-text');
    setTimeout(()=>{
      this.conversation.next([usercustomMessage1]);
    }, 200);
   console.log(words);
   let refactor = words
   console.log(refactor);
   // Check if the first word is 'shipto' (case-insensitive)
if (refactor[0].toLowerCase() === "shipto") {
  // Combine everything after "shipto" into a single string
  this.companyName = refactor.slice(1).join(' '); // Join all elements from index 1 onwards

  console.log("Company Name:", this.companyName );
  const encodedCompanyName:any = encodeURIComponent( this.companyName);

console.log("Encoded Company Name:", encodedCompanyName);
this.ShipNowService.doShippingbyNameCopilot(this.companyName).subscribe((res)=>{
  console.log(res);
  if(res.responseCode === '1001')
  {
    let resmsg:any = `I cannot find any company with the name ${refactor[1]} please enter the full name.` 
    const usercustomMessage = new Message('user', resmsg,'custom-text');
    setTimeout(()=>{
      this.conversation.next([usercustomMessage]);
    }, 200);
  }
  else{
    console.log(res);
    let startMsg: any = `In total, ${res.packingResponses.length} orders were processed. ${res.successLabel.length} label(s) were generated successfully by ShipperCopilot, and ${res.failedLabel.length} label(s) failed.`;
    const usercustomMessage1 = new Message('user', startMsg,'custom-text');
    setTimeout(()=>{
      this.conversation.next([usercustomMessage1]);
    }, 200);
    const responseMessage = new Message('response', res, 'shipping-label-array');
    setTimeout(()=>{
      this.conversation.next([responseMessage]);
    }, 200);
    let startMsg2: any = `You can download or print the label from below`;
    const usercustomMessage12 = new Message('user', startMsg2,'custom-text');
    setTimeout(()=>{
      this.conversation.next([usercustomMessage12]);
    }, 200);
  }

});
  // Output: "Company Name: Vinay Inc Co"
  let res = [
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000181",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:10:43.944Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:10:43.944Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 181,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "R0lGODlhIAN4BYcAAExpcYaGhr29vevr6xAQENXV1f///6GhoWRkZDk5OVFRUSgoKHZ2drCwsJSUlMnJyeDg4EZGRvX19R4eHltbW21tbX5+fqmpqTExMY2Njbe3t5ubm8/Pz8PDw0BAQObm5tvb2/r6+vDw8ExMTFZWVnJycmlpaSMjI2BgYKWlpS0tLYKCgnp6ejU1NbS0tK2trZiYmJGRkYqKij09PeLi4tfX19HR0cvLy8XFxcDAwLq6up6enklJSUNDQ/39/fj4+PPz8+7u7unp6d7e3hsbG3BwcGdnZ15eXllZWVRUVE9PTysrKyYmJiEhIePj49jY2NLS0szMzMbGxrGxsaqqqqenp6Ojo5aWlo+Pj4iIiISEhICAgHx8fHh4eHR0dGtra2JiYgMDAzs7Ozc3NzMzMy8vL/z8/Pf39/Ly8u3t7ejo6OXl5d3d3dra2tTU1M7OzsjIyMLCwr+/v7y8vLm5uba2trOzs6+vr6ysrKCgoJ2dnZqampOTk4yMjG9vb2ZmZl1dXVhYWFNTU05OTktLS0hISEVFRUJCQj8/PyoqKiUlJSAgIB0dHQICAv7+/vv7+/n5+fb29vT09PHx8e/v7+zs7Orq6ufn5+Tk5OHh4d/f39zc3NnZ2dbW1tPT09DQ0M3NzcrKysfHx8TExMHBwb6+vru7u7i4uLW1tbKysq6urqurq6ioqKampqSkpKKiop+fn5ycnJmZmZeXl5WVlZKSkpCQkI6OjouLi4mJiYeHh4WFhYODg4GBgX9/f319fXt7e3l5eXd3d3V1dXNzc3FxcW5ubmxsbGpqamhoaGVlZWNjY2FhYV9fX1xcXFpaWldXV1VVVVJSUlBQUE1NTUpKSkdHR0REREFBQT4+Pjw8PDo6Ojg4ODY2NjQ0NDIyMjAwMC4uLiwsLCkpKScnJyQkJCIiIh8fHxwcHAgICBcXFwQEBBkZGQ4ODgAAABEREQoKCgYGBhMTEwwMDBUVFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH5BAUAAAAALAAAAAAgA3gFAAj/AN0JHEiwoMGDCBMqXMiwocOHECNKnEixosWLGDNq3Mixo8ePIEOKHEmypMmTKFOqXMmypcuXMGPKnEmzps2bOA0a2Mmzp8+fQIMKHUq0qNGjSJMqXcq0qdOnUKNKnUq1qtWrWLNq3cq1q9evYJEWDEu2rNmzaNOqXcu2rdu3cOPK5Tp2rt27ePPq3cu3r9+/gOfWDUy4sOHDiBMrXsw48GCjOg0s5IlQskCgA3dWxpz5J0HO7kB/9vzYMufGqFOrXs269erSQytP1nzQcmjSlGuL3k36ss/NuSPTPu26uPHjyJMrzwo76GjTPTv/vo17OnXfRZ9Hlx4ce+7t16V7//f+fbn580ypH20OXvt69PCDd2UolvxT9r2Jci+fHzx//e5dZh9s5GG333TExaeggsABeKB1CQml0ILH4SdhgxBi6Jx793G4oXqgJWgdgv/FFlqBJ4Jo2n4o3vZgicNRKKNyszloX4YR4ijcjKntCFmN7WnY24vpeRiiiSpCJyJ3N57WYosxltgZkUpux+OVrjWUnZHdAakllo3ptt6XQYr5IZdLWQjhhUk2aZt8MG5YpYBQVmnneC/e6CaYfBbmkI1JlpkjbRP2qZiQZ9InqIWIFkkljkfqGF54ksopXoogGoinf12qCKShoPrJJJq27Vlqps+V9mioeg0KqKcBrv8qaaCOmjokrG2aqWmlxO066qSLioaqq6wW29eApKqpaqqkGutXoVvmqV2zi9pan6xDjlidnG9a+WOMvv3qLaFoTpurs+iK+qiyHDKLbbp5fUbtqYm2p5S870ZrbaSEipgfsmP2Gy6ewGlKa7dRjgvvwq0m6zCL7u7L8F0DW4vfY/N6m7G+BwOoLYkX2ikytyu6aHDBwJqocJwTt+wWu+v+SW6+LstFLaO/dmwjVWqqzCnIlsIaMLlwIswfwT4nzHLNTJ8Fs6kydypx0y/LijPBxLKp87X7Iv3zyrdu6zHR/ZbNKYr/jeov1WyH1fPTWZ+6cdto3Vxuzo2uOVXPMx//+KCGf5up8KUm52qythjquTXdjEvlo7CvChl3423ZTaW50O68d8aPGy01rsJK+/OUTWaGbOF+n0v56ld1HjaSis7KOlyW74n55NluTvPsvPfOddcPP1m6676TVfvBt+dtr+5TF+/880H+DujriS4OfetWc4nx7ss7Pvf14M/Od5fTZ1h++GDNy972zevtfb54Ux/90mvPTHK95uPfPfrPj08+7LiC2vf45xT1GYl91uPN+6aGtYgl71JjCmDgaIWyx+mKeARsHAYhB8DXBcp/GewQ8GJFwgTmboHWI1zhyKZCs1kMYrYjEuFciLUPmS2Eq9sgB7U2LNJJEId0eRdE/9xXK55xTj1qM5rBxrUqEmrOOUADmrSQaEIgpushAKxg7KJmRewxkEzdEWEVeVifr1WMiZuiH72Kpr9vkUyGaewi3bDIQy3WCIxyrMrcYre/NHGvjUgCGQRvuEQ10ulrTkrg8FLGrz/m0VB0rJ6YuMjHRxqxfbgbYBiZt7jTPbCHEPPZppaltED2Zzjb+5glaxbJ0E3yU31z5CphNx9ZanKHY8vf/HTJxrNR8ZWHG9r/PkcpRM6SYa28lR1leUxWGlCZvywhDN/4y6Lt6kegrCYNVdnMbnoTfeMD2DYJyUjPJcxrAqMiNk2pxIFx85vwjCfvwjks/4irneVMmzrtuf9PdrJJaT40pjwHSlCq0TOKpqvnnQpZrTMS82IvXCGckljQilrUZQddWUIRp1BzzgZvk8NWQCcax4ua9KTFoqc2uzVDGvYzl2UTnQ0ThDlyShSlOM0pllTKK7k1kKIwjeX9ZoUpAu1IcDpNqlLP4z9P/lB+5hwq2aT60L6d6apLzapWk9PU9jXFq1sNq1itCEKw+nGsaE1rN8tq1jKq9a1w7SII40rXuoa1q0dNpdgig9Sf0imTzemcbPA4zXf6FJofrEvgQmfXxoIPr4NB2ZIUKzi/FhWpscymUxNaycL20aeaTexo2iVBZjr2tFc8IlaVpDhVonNOHYvZNW0axVP/ArROw9TnSx302SepEbXAZVpXZ1o/3C50cLEVIAVPBzZuNhBsRpViCp+L3DEG97rIVC2/arvQ3Q6ylIYV6A3JydvRpQi6mELobKNlJaCaFrvwDdVwt9tc4+K2pPQN7xQNed/zjpd06i3mOr9D0ffG98B8mq8C69vR4+qzvLTU73rp66t8Aliju/WnQ1nbVgR7GEyQdWBoPQvblybOVnkVLX+Fhkp3CrKkIHVTEr9r4A/bmEFH9BECK2tZ6ep4hAz92IlBd+H+RlOacOznhaN64yanVLtPbK0ZLZjh8GJ1v5l950bB1WC/ig3CHA4mk51M5j4pGMJSZqMAmyvefzL5/7vEbS+lYPjKXkrMvYccb5n3nGAobylO9k0um3vpRo/i17YEnpTwhBPkkcUZaYfms6RndOZcppm8SXM0of+sZ6DmF4FaFnA7r4Xhe0761DKqtG4B3WVBrximpvacchdcqlCL+ZzTzbATj2ZdVPsaMCH2oV59vOT7DTlypRWnm4lY600XG2GI4msAZTfmX1s7McE+Gdr2SllY81hnrhNsclW8v/0yF7TVA+8EPX3tdmP7lm/psLvnTe81AlvP9c63vsnoGHjv+9+nnmu8awzwgjc524r+8YhVJ0nDTfBVnZa3wSfOP4RXdZMX5+7nqP3Zjcu61xQPecX9zGn7BZV+Mf+csL3dt+Fqi/zlciX52DCr8Rguu4OIli7Md35MVS/7r2AetKazZ2jktZznSCerzENGGXwP2ub57Y9xuSXxpFt9jga8WtSdrmlHZ+/WLpfb1cceQpVCNM5f1niW8RnHWPOb7HB/LOcwLt4kZxqxNmWo21cb9747T+CsJvfWu75ImsJ4hH5PfPEAH/Gbqx28LFtsZhvNdMVbnnWMF5ndB0/45bLYS50E+eVHL99bnjvqMbu7MY9e4kKT/vVNy2izN+1sFBs9wiw9/agfD/veO8vspDW64TgW4xFHtfgs9r3yFxbsnNsamztOHWUFb9W0L//6pSc49re/58xz//uT9j7/+MdPZvGT//wfzjbv8S15SP0ua+tm9Lcdfnv02z8uFv/t7OleSuU1NL0CBS3LdGRYdn8GyBZnBmeAtH+3tVKkJmR3VmUxpXeedIAWqBaVpnJQtXKtZ2VoB22KJIHuVVv+doEm+FUk92yJhCq7F3Em9HBCFGkt6C/md4I2KD3CNIHlhTYFVngPOCJfVHOvpV5dd4NGiEJuxWs7yIIgSHvws0gRSIDe5YNcdoRWiBUJqIFotE80RoUDxnkBFlkNVl2Qd4VmWCu5NmyR0oNiVoBfyGz+pBmbNHWYVoRneIcc835M+GhK5mJv9kWihXgzN4YzWHV4eIQ+h3KDAmn5RHsf//gmRMdebhdK+neIlrhLJVc/k7deW+aC9yJlTfRCdfhfmXOJpohLJ/d0yiY8q9c80ueIXKcxh5dsJXiKJpiIZfiKmkdiu5M6bXZ8ikZSjUhVtliMuIhuwAh2DIiMnziGm9dTh5VxQleMl3iMm2Fuw6dMKOiAted560ZUmkiNpliD4liOQESO5piOI6d96tiOf1eL7hiP78iO8liPGgSP9piP90iP+tiPGIWP/hiQ/8iPAlmQxoKOBpmQvweQCtmQoIKQDhmRIMaQElmRqUaRFpmR8AGRGtmR5sGRHhmSFYKRIlmSrAGSJpmSqIGSKtmS70aQLhmThMGSMlmTz0KSNv+Zk3tBkzrZk4KBkz4ZlLQDlEJZlGvBk0aZlGaBlErZlF/BlE4ZlVoBlVJZlXpElFaZlZdkiFrZlViIlV4Zln4Ek2JZlklBlWaZlqiolmzpFWjZlmz5lnCZlnI5l2XJkYE1WjlCc66EO3ZpjHvUIHkpbNLml6A1ZDr0l7e4MXfkIdOnG5VEVClmmIppgQjnQBxUKHj0f2IYmZV5gsB3QfHHS1zEmXpZmp+5mCIVK5iYWwy4YxFEf0+VmjYIfOfTmtLUmlqzliY3VbRJfraJc7z0miUUm7xpb3X5m/8WnG+Hm3R2ZMY5nLuUnMqpb83XcMSSm665m9LZPdRZnfWWf5L/qXCgpJt815sLBpbgaXBsNX+E9Zz+x38cCIfrCZyBKZqliWR8eULb2XH1CX6AN4ClqJ/tOZu09p/jl3nyN5p9BEtP1J/yiaDf532dqTh05n7baKDdKaHbJ36YCVXaWUAMuoEc2qH+9qHDGaIZepzfWaL0JnvDNJi+ZZ5nGX/ZRJ8uenmhCUwWyooQyjXYiZ+il6Mvt6Ow6UF7eaJJ9iktSqR8ZqTPmZlJykx3U4rz6aSKd5kk+piF2WHBA1FciaXLSZEyijpdKnrqKaaJ16RqapJsyp0KBHoypnv96ZioaVhv2qYZlKcHinFy6oUu6I20uJ9FN6R6elJ8unXIR105/yd9gbhZhumoh9pYicqfUwZug4lo2vM2T9hDk0qpabqi/BmKdgo6ESo1D8pep/qpaVWpzldTHhN8tnU5nJWqYEaWrOpNroqndAhNjXoypiRbIRiMuVpXu9qgJGZDu+ZLs7aM/jlToVqslnSsiLSsbpaskCissMiYf2Wo0mpR1GpnkFpYsMpPzRqL3FpU32qs0Sqqgapwfjqut7qkNZqY67pU4WpNjgqvU7WvtNqrvkl8YXqv8JSvLgWGOfOumwqwzlpHuEqwj2SwzfZw88p6LdSX69OpqwqxSiWx+GKhqhpGuuisd9qwxNWuHEtAEputIBt0Hzur/hptGruxKYtTK/9bqwgLqTBLpxGars9aszaLstv4h5iabJqasH16QFMntEDbP0yLhtT3iFQ2bQEbgFPEjSbbtBe1sle6iVgrdrY2jPKptEOYtVpbUVwLpoIJhaa6JlVKtaPao2erU1xrsnIKp92IQcEXtSM6tyZVt35bjU8buPoIuISLh4Z7uGeYuIp7hYZLtin3r0s6ucJne5A7bgPbuAOZuUFko+MqmzEbuo96tXtbpoOruTwCuEa1ttmZOXwES1baurIbn6iLeafbjBfqmyg6e+xTbioUTfynKt6Zu2Zbu+Jzu/VKvLw7o6Q4HnHKvPtXrucZMThqvPOEvLGZrO6ys87HcrpHvMH/c0qyar3Qc7Pd2luNJr3Fu73De3qk2rbjS77zyLlfqa5jC6ziWraNFGvxS6pr2LLyu3jYu4Q15FrCljtfqje3I3Wcpbwu1bYB3DsGe7FVC59sS7oXDL0T6Lrg68ARbLsPGxUUvIz7epu+uoAkfEausru7+8EgTL+X5LvfKzky657FyVFI67VSyLguPJMDzIcFbF4NXJ6c+rsrN77xK1QWHHY9LFw/fLRBrK+emr9Fa2EjvMEQbHIlzMRNvLneOpVfgsQjm8TXOsa6uLchG4ddjHUhLKJbdG4Um4wDFsdFV8GWW8VrnENPPJ7pO1IKLLcE/LxTXMdB94h5bFB7rC9E/3Sa8DvGVzay0XvF2mqrh4zIbXyVPsrCRhyv5XnE8RPJhNmcx1nJTnzJW4lYlmXBnxR9q2vDBPq5X0zKO5XIlAw48LfCsRs3NDy1GWuvssx8tIx7G1p96eZKWSScKKy3PPzLxxLMzGx/y/zMvRfN0vx61FzNo3fN2Gx52rzNa+rMlgqOxCewwGvInZJFuHzLq0yoVurNhlG3atso7exx6Nlm89xKf1obyYTKsezORwnOZeKwpqvMkxm1OhykrCxiXDrPXuvPhwLQ54x2rfy1cChu9PeLzzrJTpdj/ezQA2fKUEFzkuqfeIyhrVg60cl5f3OewuzRi2G+QEdhHgykCP9CxsVLybHIxVXreC790CDtxhtdgTRrq32lwUVkzjldvd3b0+8M0bkHwHQHb7JqrTeN0y7H0T/I1D4Nw5g8jA4s1We8tKa1sCaMt8jW0VptPBC9d4eJrbjLwEP4Xgtrw4qcvd3szx4bxZsIhkSNvx9nqHNNnm+rh06d1sP80YTYWV5qxn0M2JRbqnN9lodt2D/502OZ2D6a1H1dzm592Tx9zH2avJR9k5aNu7K7v2gKyafpgTTN1zhagqU92mgYL+/pcEPd0n8NgLdt1dwD2SLM1bLd1WhtFfkJyFXN0hc602+N1Ga9080Y3DsJzldrtX591Cd9w2L02XWt1NAH3Q3/E9vdnZ5CvdsHGrPhvNyDF4ih7Rks7d3458xkTcU3Cot2LJvaSN+rKrkkvZqD7N52Ea76rcODKqxsbdGU6dxtbaYizd8H7t9pQa2DfdAYG7nqC6EOut4fxdBZR7sOXjfBHOFtLbDkbM+S26mCWtDKNayF7d133eH71uIunm8wHuMvuuI0XqQ2fuMhB9Mj/b9nKoAMHdATjsI6DszgbdcV+nOQGTUXTkxDjndF3jL5+qdK/uOLqOFMmsscHuUTeeTbzXaOB+KsLcj9vVo5zuVD6eWFLBkZbdT7XUXjvb45jOYLqeZqfN7NW7nM3dpMrNx0DknSfcdhHuBLjd5hZ9N///6QgZ7igx65e57Shw7JiZ59wP3bhA7Feu7aaXyY4Wznk84XE9zLnqfUlytwr1zmOv3pOObpAo3nuY3be23oCY6+w63qPeLU89fomc7Psi6H0ynptt7llS7c5bxdYo7RXx5lwB7sV/K4c+5cl47ssM5OiM7slHbm1Etrx47fohyy1W7tFJK42W6p267Z7V2xhQ7u8SHubE2cjq7p3C3eqK7u4Q7ffIfGpO6GfM7e8l7s9H7trB63mT2f5Z7qCJ7n+XPm/+6W8A27Di/qCC3QVj7RM77wlj7sblzDRR1uGBzPU6rxCm/xnYvxYvS+GazeE37irJvAIt/sId/yTlbxMP8fXDI/86hV8zbvWDif83a18zxPV85+wZIE2tCnQ1Uq2s1NaJEqz0Ee6XNa63msuqV76hiL5Ffz9MkrqB/Y5A7a5Endyy4u9YuqbUJKqBLOWI9OzCRaqLr88Mpj8mnP1PC8LNX97OMeh6KO9XZdRzLdyQa87JuO9mOe1nPPmiwn3q6u9B0f9wteqq8K7IC/5ibN7VqdtokZvlat+HKr77spOjY93Sed7nt+voNf+bhO+pkv55Z73n5c+q0vKL+K8ppPiG849KUv96dvv6n/dUXL+hWTjarq+FRNtJjNsHcOhJ0t23mNOrU/2Zo90+w7+NHPrM8n0Tzb26v/12EP0Ff/XN72ejyYVeARRd26y7P5W9GU6b+gvP0B7+MlDfvhfdajfr9b8+wgSHn0+lCgq/7U3lIOPuUA4c6dAYIGBAosmDDhwYEKDTJk6FBhRIkOIV5suPDgRIQcM1Z82LHgRo8jSYa0KDLlx5AYK2I8CTLmS5EUUYLEmVPnTp49ff4EGlToUKJFjR5FmlTpUqZNh0J0qjSmTYlUZVrVqDLnTKhZWc68idMq2KkkyWrN6vHiVZY8wa70SvBtVLp17d7Fm1fvXr59/e7s+lcn17kte2KVW7gq2rCJYRJuu/LxV5UUz0Z2XNIxZsVsB1c2y1jwaNKlTZ9GnVr10cCrW06WjJlm/+TWn2mfnDxWtMnclH0PvDzbd9rFssXu5q22sWvmzZ0/hx5d+mbjpXujRXz8NvLixTNeH649t2bewLGL1v0RcefZtpWznx5f/nz69e2/dg5e+c/L1btLTs474jwTMECvggOQvMzgAoq9/uC7L0IJJ6SwQqmyy68/mYTbj7/zapqLKsWyE/FDrB5ksLwUfXLQRAgthDFGGWeUsLbo0jMOMtC4I7C87worK0cgd/TuQ7W2S9BAFnl8ay0an4QySimhs5HKIMfr7cDHtspyQQ6pc3JE3BhzUssyFdzsyDOLPLPJKqeEM04552TqzQx3xBI2M10SDyYV2fpxSwwN8/LI2P/WHDAuHxFVs7UQB6UzUkknpZS6+Urs8jUyr+PST0W/1BSqQW0a0kVI3cSTT0BVXe7TSl+FNdYo7ZS1VltvxTVXXZujdVdffwU2WGGHFc4/Yo9FNllll4WxV2afhTZaaafty1nrGD2Ux1BNLRahTFk9NNs+2wJvy1W13bPcU63NllMwze12O3XlfZFaeytldzRPx+XOXTDj3ZZUbP9tdNx2yzXYw3nhFbfBhQPNtNEHEU7X2HsvljRfwfY9Fzl1CS444DEHRpRjNQ92ieSBO9ZPZUhZ/lY/lLV6WL3xMMZZVo3/MvlgmFVllM+YXZ54t5IRBndRiyvOs8qk3XpY6Z7/Rb7yY6l3zjlrGbGu9ul049VT04aphhjDo4k2VU9sV/656fXYbhteipmuem6ZtcZ7Tq75YtjnmYGujdWb30XPxr4X/duys19mk+Kk4Y7bU6vpHnneqyHPO3MK997r8K/9xg9xM8e+ulvQT5ZY8sXRTVz1wDFv3N3J36Wd8C6Fhl1z3evjXC/PbSf36bpHZxPl4lOnN3jG1/Q6KLaZ7x2wwGBvk/rpHc19d+2lix6v30Um3SItxzcd+eMrPl/0TjFlHOp1r+9+fRDbF5t86QXGkfXt938ufrvCNh/q3Fe5UhXtRIYDIMjUJz+b0e9+LcJfvZxXJsyBq4Jhgp4D+bfB/9X4ry4JvFzIBtiR5tWPaeFCnvImNkISZo+BtolICVmDvfatzmIURKAGObhD03iQLiCkmggf2EJa2TCDBsyfCtGFOx2+EIbe8mH5FJgw+znRhAvkYRbvpD+eeW5wU3yieXplxNcdMIE2PIyoXGhFfq1xSTSEUNCcBbi3NVGLd8xLFJ3yReD9hov+OldsrjhI/ByRWyycGlEu+L2kGBJtyQtjFbGIR0peS4J+4WMQJRlGGRJSjXB0Uag2OTe61YldmTRlEoXntDmCEpKVhKUluYjJGKqyjBKMWCANdcXVKZCMqwRiUazXSaNYEJBgJKQQ5WjHWDYTKXpsyidpVsskKv+MkZPsCh1RJEowkvJyS3vji645QzPmcpmdcWT6nLlO7zHTd9SsGi+zl0sp+qh2nlQc/JC4tnFO0IHELGYOAXnOft1yU+5kZ0LDCc4ubqR6DnUlQ4+pztBxs5e1+yU/EylMjQFUkRnV5kHFZNBXKtSke0RoO0NDQDHWTaL0ROGBlNbNCK50n3baKEfp18+PkshurByVQEU6y5MW9YlWsmnZpjjPiQrQnjO9KO1AajaPWpN1PH0KThs3yWRiE6iXNGpYi4VUIiZ1qTu7Wz0tBVWhjg6NViUqCxGZ0o45rKYlDV8y3ShWvq51iw1ZCwaruVAoFrGt44vqv94K16gsMqf/OgUrDutYwKHita+XHSFZlSpYHf0xmytLLNmUmMJDMhaly4MpOSPL2crq0qlcxWxsi6RZe+pzmhqULFXLqcSWjvZkQmUoMp9prcBCs6ozxeebgFk02Ta3T7TtIxarmlvK+raUu7zuJocY3DS+LGV7dS1cAQvc8I4Sms6l5HmXYlvq+lF/D/Xpbv8mSNLGlLCNbeVdUwlWEy7WvualK3qdqd4LuZSleQ2v10IbXeye8LVyPS0628vduvpzeNrlpjrBK2B2EriR7HMlgtW63FDOjL4p/C+EoznGiBZ4SBU+a3xH2lkKczihHh6ugRtowP/EeLIlNl6D0ffg7eI3qCSt/3GK/7Qn4nXVyRnesI0HHOAPgtjKsWOYEYXo1wDKFMu8DeaTIesx4Ca5ya27qYwl3FQpxxbHqnVvqpL3RS0zmMupO/Hp+ohT9T5yznAWkjdFWzjvprXNzX1zQGnsXrBxjKBl3RefH6fbqVI6rkVWK3LHHOimGhrDlDPzoWOZ6DFv2c+O/mpSQ9rGPLcLzbKJcnk1LeLuHpnNt4Ycm0XdV1L39LaDbXSIjzc0Mi+YyaS1dKhlLdx7CuV5nnYwRdu2awH3Oqvb/PQ3iSxKYldn0mveLSqZrWhUvc+duQ7z5zLdRmVTO71U/qF8t63krn43bCw+LIy/KWn+YnrLtObkQv/9GXC7utvG1jZ4whV+aIQv3OEPdzO8IT5xildb4hXHeMbF2nCNd9zjG+T4x0U+cryFnOQnR/m0TJ5ylrf8WCt3ecxlniuYz9zmN6dUzXG+c55LSec9B3rQK/RzoRfd6PIh+tGVvnTXJJ3pT4f6xi4edapXvX9Tt3rWtd5DrG/d619/Z7/BPnay863rZUd72q99abW33e3kbvfb5T7359Ld7nfPMdvxvne7O53vf9+53wE/ePHq8LFdniuhUxs7uy6s1ISHfHxmx+6lpdvEXz784V8dPcFH3vPIhpvlh5x4xU9eYo23nK/j/nnWrzdqDNyp6LWN+TBrHvTHbXXrdS//dcdzsoayt/PtFYz7mpm587sHfPF9/3ueprb4nCF+zR6PfOqb/fWUXyLwnf98xhde15mtfvhV2nvYn1Lc9aU9Km0PatwLWfzv32+ql0/c82f39NGWGurFDn7499/1oGWS79u3+XuUR+Oxwvufs/O/6ss8AoSPxds36DPAtAmu9Vu71VvA/rPAyAnA+hMtsAHB+yMsvRuiDDTBTSNB00sc7CtA5fo2rNlAC8PAEwy/GHS1Tvo+aNuWEDy2EZzB3KPBICw/42OtDjw/HUyknolBG7QqIXTC7RI718G3I8Q1jSqzCmy/JnzCLQw2CpNCcwsmQSMcHsw/BKyy/ePCGgQ+/xGUISR0QysMt1liQoFLwzqMQB/swfSrrN+ZmsNZwuu7QDsURDHsvjGsqxeEKDgstyvUPx2kQ0GsQ0IUwR08RC1LQmPqw+gjv0CERDtUwTNrNnFBxMJyQeVzNe/zwBLsRE+URCVsHntDMkrcvFKEQUB0NgVcxb/7RFf0s2ZjIlrcxDwkvTVclVwcxDdMNaMpwh1TtdL7RFmstWeMRmOERE97PmccrxaDRvYzLBeSvumjRlYEoWuUwLsqm3PERgjcRij8QfcLRy40p2sEGIyasHIUQEPEwzMkwXdkwL4hxz+jR/ZKR4/6w1iTH35cxSz7x60aw5BqwXPTRBw7PoT0Ov9UI0eG3DM5S0fVu6Q5nEaKrEbBWUjSSatLBK+ClEhcBElddEjuU6aBGr6TjEhcnMiVtLpIw8FRZEaFVES2Q0maVEmb/Lrsq0ffC5947Mkk+0k0PCqhFL9CK8ohNDU+MsneWcp9PEinVMNka8YbwkRbsiUybEQsNMi600rqk0d8LL+p9MOYtEpTzEiPrKiz3L20XEex1MkDPMVb/Ma4zMKnosu6hMvms8g41MtJHMuS7Eu+xMrARDuXvEuWAUXwQcwyZMxNhMvLdEzBBEQLLMxFBM2NvMDU88sNq8nNZLnFxKqAmTXLFEbXTEyYtEXUQ03ONLTVlJsJLMTK9EHFnE3/LaxN3eu0mWQpgNxL3oxG0hy0v7yz4HRODjrN55TOKYnO6bROGqnO69ROC8nO7fTOCOnO7xTPSwnK8TRPOQnP81RPXinP9XTPGUnP95RPWfrH+rTP+8TP/NTP/eTP/vTP/wTQABXQASXQAjXQA0XQBFXQBWXQBnXQB4XQCJXQCaXQCrXQC8XQDNXQDeXQDvXQDwXREBXRESXREjXRE0XRFFXRFWXRFnVRSVS69pzPy4pPvpLRGbXRG504HcVRo6rRjWPKHmU4Hn04IhVShfrRsDLSI+2wJVU4J2XSZkpSHw3SKLW4Kk1NLLVSRINSg+vSJUuS0tE3qYRC8QCU0mRN/zBdkXlsRNgbQm8Tve/hQ5wstghctO46U/xL0y6MNy1FuS9NE1CZPcSbtkIN0/34GJ5URlhLRT0NPvTDPAKMVDxrTgOZHdkrIBRz1Ef9v8bMUk9VrTy1P01604GcrDxN1K8ktC68qkyqwjCMU1elSpGMLzudH83LVD2FqUblxKoDVEIpkEShLjVtD6/Srw45VGJVVo3CSOarHAFaJiLjrwtTksWht1w9MdRi1Nu6HwCzPlD9Uz+FLFFVkkAF1oJD1rkkVkoT1HQNxUKpVLlQxYlwxzqaLTTB03TVEHcFJnJ1FYXx1wc0kTW9iyktql9lV3zFn5461IRVVnN112WN1v+ItaYB8tdWgVh4zdd/3dd/zbBEodgoXNTw6JRkFdes9NWTXbuLRZVyBdgVsTWKPVePldiWWlPOi6MZI1g1ndaDwtdWMaOZxdiMddk3Clhtadmf1cd2HDmExdaifVa+7DGhRVaHlVl7DVqardgHWh+lndmeRRKQ1digzdpglVn3aFeBDVuxTUCVFTmnHVmCrSmprVpw01qqxVuqtSk0SSln7Vq2zViwbdiB5dey8lo1o1uzHVqFRZCwA9eTg9ttVZ4k0cQwNbe7lbGLvYn0OFuL5VozBdyvjVUVYlzCJQ7ObdfWZEeTmVXS1dQIY9q3dVsLY9lf28mXYsbOZR/NzVv/e4VYHUHOh01WfY3bTeVb1K3UssUU3v3Y1VXVDPKy112x2fW4yK3dcSTI1oVTPOFdq7XUICHeZyPK7SXZqSXVuJkvk73V0LW12LvNM1I/YqTNm6TerVXc8/23YLvfui3e4SXaxlhYjm3DnC0obk3buIrfjSpbYH1aNi3ZAzaW2ntclKU6603d0VXb5frb/+Vg7y2UABbey/3co5Vcr31T/b1g7tVY4Z039oUM5+2RPPpVrutf23HTWanfcLrelUXbFRZhDsZbD16OfLpaux1hCCbhxO3hxV1gQmngDdaOJF7iUvnW2OWdBhY3+SXPCWbYFFZKpFXhuw3cGsbcpK2t/19jXiDW3RdG4oFzH61t4k9KY/MtVsVVWzjm4mKsFe+lJ161jxl+YpHtwPDltJ3t4CcG2kQs4gL2ymKb3DZG126l2SY2DEQG3SiGZEyu2Sq2FT6Ws+id4f1Sjcw14SWOYaH1YFL2X73dQ/+FykYuYaWl5Dem5Zp95PxVYzrW5TGOYDQ25D7N4ysm447N2ycB5HLbZY3YX7ntrP091dTd5Lz6qqak4Gh2P8Gt5XVt3MmU2GU+XDZ+YI/N4eiNFU923RX2uXF+xIk1S/o7Z/WBQ9jqXTOWVlDytxVCJpdK5nA2ZVTe5k/7McDU5MHt5XdGZ2C2Yvow56lV59QI5Sp0wP9s1mYqrL8fA+dtc8RRzUhWtcfQa1V5cc2HjGVI5WdCxkQ71uJHLGcs9lkWxs6GTk5Jk1SJ/l8PtOnQJJKx4uiYFml+U+DR3dhPyU3JHWnjTWawNGCTLst71RmWfmeDbTz2xDdEellXHiZtnbOcZmqxjOkbhpmZHuiS/pOh1mNvPi6nZl3FM2o462SnttylJqstrd5QJo2FJufmNWaYlut1gupOJWEvYs7poOu95p++drG/LqHAvhG9JuxRG2zeK2rKZKOtYezGriTD/rBh9snKluFgtmwkfWzek+Jrg5LQ/uzMwezMHm3GzGvPPm2+Nm1aUuvQpelm4ezX5qHUzrv/+xVYb96c28Zt6Ixt2b5VI6Fm3e7c4JYy5Aa0fo3o0gZu5d4f5m7uWgXr1k5o6b7s4Ybskepq6oxu7d4d6oYl7hZvlTPviHPt89Yi8t7u9Wbv3E5vzJrv+F4W9343+LZvkKtvXgvv/c4a/Maj/gZwYhHwOyLwAheWA2/v/1bwi2HwLErwB/8Vv5tCotZpAZnT/GrfC4dr36ZwIHVwgaY3dcVjSDPMnlazV0xp+w1x2bJwnybqyGbgvLRoEqtKxYahF3euGE82By5cX4ZWfE6ues5uEOfxk/Lxnm4PnZ1o61oIIJzlHCLuJIfxhy7FoU3EQibacqq11RZn/RZjKzcp/x/HWEUGkJhlZSHfcTAX4CNfZTIvcywXo+5A5sVNkxZMbpde3kx2XDmnUTpP5GzsMXBT5Vwe8z5HaTjfc0CXUkEfYlKkXEOPbPclXxe23Q+Pc0eH7RFfkBf28qJ1R16uPCM+aKRO6Ann9FcxcwA23OP1DzV36UQH31P2Yx5e9YOF9ADGkbMlmkYv5nN1664R81xHb08Pi5Eh9UWmRWD/YSa+6D83diWH9M1dX8qRzEUvdUbG9PKV9mkHbWRX9mTXsXOqaeD1XHId9m8F9zkXdyKJWr8skGeedRZGXoKu8na/sWqXpzAu3R1T34+u9NmmbWDW931/950U6nXnWWyr5v8uH6pf1seDb9KEr6IIUndiXvNxH/IFdm52p/gps3hyxvgeIeW0htUETnm5POKQf+9il+SGf3VU1fM9DSE+pT1DNTJGd/lkaXWZz8ZLj9kNf+UZ43Adh+KeH3BV13WYV/oFZ3pqd/qnB5YIl++pp3pfsfodivqsj5GtF26s93qa6/pw5/mxr/CyR/izR/tdAXv+Fvu232O1r3i2l3tcefvCRva7p5Nek9McL/k6njyACmT4TewWD3a+1xq/ByJZXTXBJyWg9mKUB3zOoXvF32L97mPtvbJC/6lxKnx/VPm/vHzMl7z2pNYPFqhrJWPAhModnmIqP2zT1x7GN2iN92f/oOpebOZtMDZoPKdd2h9v1DfdscX9j7fqGgv9mJ9ovzZ4hs4pj85JD7dTaE58QjXrzANAYJTxbpzArI7X4hzFNofZe6v8Cbd986VniLfZb15VJQ5y5ndZLVVA6+bUdMtioi+uXT105x3ZGQcIdwIFGihosODAhAkPIlS4kKEBhw4hRpQ4kKJBixcPaiTIUWLDjRBFdnwYEiTGih5HrlRpMWNHlhpT0qxp8ybOk+5y8kwp8uNOoBR/npTp0ihGkwyV8iQKNKhQm05VIu1Jk6lVqVOpwozZFaXPkjJnLiVbcqrCpFvDih2K9evLsmSfxqVbF+5EtnNd3gWbVy7eul71/6qFyvfvWbl3szJu7HatY7ZjASueTJnp2rd8s2Z2Crmr5aiRn46uqfmn0tSoDT82jPl1y6MwC2t9q5kw6daxv+aGW1Yxa9jBhfdU3dI4a654H0tu/dH01tW7e8vmXfr69bTYa4cO2b3oZaKdpx9ODv3s7ragKwP/a/V29ujHxc83f344fvPGc36+iPbzd8oJJV9s9JHHHoLVWbcgTrBRJ6B3diU3Hm3FEfhgghDCtx2H99nXYYS+ibZZgCRJh5tuB6Y4WGAOitiedpwBGNlp9eUHXlMGQlXjShuOyNx/KjpHGWAE3ojjVUZiqKCPGZpE3I/+pXdgkB+iSKSC3yEHIv+X/DWJXWIwxoihifVdOdaX6HnGYnljtjhjYVaWxuODD31ZZ5kf5umlnButKWSJ0/kpqI4MnjmibdLJqeWeeOKXJYUB1mafokkWWGmXmVoK6HbqSTjehDauN+SmM4JaValu/jjanYzRaeiTcMJa5qaGNlchhFlOimqIVSIIJ2Sxkocpn0dCamB4j+Ka4a7M2eqoa7Jq2mmrrO71KZV/9nbqTe4ty6yp165Ko7QyDisqoq26GCKpqjqL65+LOqktu7NGK2+u2174bK3pXhqqsvt9+2K3+yLJqLHTKqzTwvVaOu7BGg6qp7Q+cgsxlpGCWe57BjOpI6cfm3mlt7wSCWX/sYv1Gi91wKooLKU2lpzglrYii6PGaOKr5r1giZzfzA3Hx7FjshIL7r8EXdwgoEs7/K6uTxdNdI7n9qyyz3H29TLI2VI8Mr96BS0wtv8ybSXMy7Kps3uejrpyj16nuijPZZcNcNZCb0y1qyFLTOiUeOcb8X3nHRpuwm/PyffZMV89dtBvmn045F9jGfXcqt5s9+W3tuvx2mJ2/erbdso9t4csqi5um37rXbXr1uL7t370wnio4bmTqvi3ic7euKaktz4p13kPTvhhUIt+dMFJL590yS6j3Siq1bIe+t+55Sz29FYvKfnur3PpbpdGBy545+XhDjjdXgPcfKC/Ny9//8feh91vnNzh/qyRe1nPsk4WIyyTDUxf9kPe/gzYO+dtD3/hK12waCUp8VGLcfXjU/zel6L1wax9X9Og7mwWu2aVD3RUi2DTGkjA/m0tdljpoACph8DvCch3PbNQCuMGuMstRIWemyDzfgVACo6vWuSana8CCLb2cBB76YuY25IoOfrdb2i7M6LUZog8i+1QeTgr1wslSLMT0fB7NRujCwFEtiidz4cF5FcQW3Y+IpbQgjjEYGjmAqoPrihN7mPbuqBlPOAFj31lfFgCl8TF2jHScVXM4BbRdbAm2ZBMhYIdCXW1Obv8MIRAlOQVL0nHDpGviEi0WlD06D4+as11Tv9r3eS64zZMFtJ5hxTlA3WDRmblS2P/s+XxmAey39BlXtDjpQPzt6pNLqeAuPzkDc/0zFEObYTUvCY2szk1a9YPa/1xohanCLTKeXFUs7ybDj2HMiWGcW3oASQKPZgwxKDScvAUkvDUs85zapN4/fwnQAPaN252010bAmc4wbe8Tt7GdKwTZ9jSZkzjhY6f/AxnO1OJkv51EpaZ9JdghnhRgQKHpCY9KUqxOFAeyStyyOReqjyJuQiNlE3wkaEIS5m8VsZzkBj1VVxeybtmfhSCqjQkLKmoTZ2itKlOfZ1KnyrVqVK1qla96lOZitWtcrVwXf0qWMMq1rGSdX5KLSv/WgEa1bSyta1ufStczUXQuNJ1YWutK17zqte9TlWrfP1rHc8K2MEStrCGNeVcD6vYRC62sY59LGS1FtnJ4lCwlL0sZjMbVr9qFrJ37SxoQyvagHJ2tIf9rGlTq9rV1jKxrI0ral8r29nStnGWrS1bY4vb3fJWtqXtLVx1C9zhEjezvy1uWoWL3OUy17DHba5YlQvd6VIXttKtbkrtiN3tchetz+2uVa8L3vGS16nfLW9WtYve9bJXoOdtr0nFC9/50teu8q0vVNWL3/3yF7G37e8o7wvgARPYnwXuq34PrOAF65LBTRWwgyO83/dKuGEQrjCG2UvhDLeWwx7+cDFB/7zUBIu4xODdsIn39t8Us3i7KG7xEVcM4xkz98U0luuNc0xfG+u4WD3+MXp5DGSvDrnI2BWykXOZ5CUPF8lMfuSTo8xaJ0f5wlK+8l+p/GQrY7nLeNUyk7ns5TG/FcxLFjOZ0+xdNOuYzWp+M1jNnGQ3w7nOWJWzkels5z0jmMRS1jOfA51dP1eZ0II+9J0BDWNFI7rR2cRzkRnt6EnTEdJDljSlM603SwMZ05r+9LQ4/WNPg7rUIBJ1j0lt6lVXU8ZYVjWrY90YVLfZ0LK+tX1tfWZd47rX/l01rH0tbMmaOtjDPjbBPm1sZB+b1jleNrOF7ewbQzvavZ42jatt7f9bY3vG2t52rLu9aF6Du9xiAza5za3uEJf62+tWtrsdHO93U1rcLZ43vR1tbxbjO9+I3neK++1vQQPcxAIfOJ8LXuKDI9zOChcxwxsO54eDOOISVzPFP2zxi5M54x7eOMe97HEOgzzkry45flFu8kKn+9ItX/m1Vb7jl8Oc2zKf781rHumct5fnOh+1z9cb9J8/e+jlNTrRvY308S496fxueneh7vSFS93FNJ86vK9ea9diHdkjz3DVu07ysFeX7GKv8NcxbPazRzjtaNc62/+9dujOPe4KdruE6273AuO97XDfe8L1vlzBA76/fZf33wtf58MzmPCKT7njiRv5x+P/fPLAtTzlNYx53m4+80fvPG5B7/kTi562pR+91ROvdK6jPtOMX/DpW0/d199d9bL/c+xfm/vb13j3q/U974vLs+ETv/jGPz7yk6/85TO/+c5/PvSjL/3pU7/61r8+9rOv/e1zv/ve/z74wy/+8ZO//OY/P/rTr/71s7/97n8//OMv//nTv/72vz/+86///fO///7/PwAGoAAOIAEWoAEeIAImoAIuIAM2oAM+IARGoAROIAVWoAVeIAZmoAZuIAd2oAd+IAiGoAiOIAmWoAmeIAqmoAquIAu2oAu+IAzGoAzOIA3WoA3eIA7moA7uIA/2oA/+IBAGoRAOIREWoREe/yES6mDwLSFXvSATPmF4uSAUTqFUOSEVXuFJWSEWbqFaSSEXfuGItWDm2FY9IRRPydc7pc5DVZbKjKFZsQ9nDVLdgGEXiiH3hIwcEh8ZmiHsqMkdjlTmtGEf7WEf7UzlDB8dPpoXniEhFiIgGp/sQOI98aE4CeKnNOJCEU8ZzmEiVtoiDuIbOk7x/WGYzFryOSIgVuIashMmco4anqEfdiIRaSEoaqIojuIkrmIoIiIqpuLyuaEtomIw9mIqyqJ/qSAwviIxigvybVMzLqMlspMe/mErTtEw5mIpGqOFfSIgVaMqXsszylU4Pk82YmMa1qIykmM6kuM5aqPC0GI3hv8iLMaiNJYjG0oiNFri8zGiPObiOqITPbpja61gMqIOOibVmzSYOObhHo0OSx0iREqPDa0iQ2pOMQpkJBIkNfZjPIpOiyDSQi7SRnrkPQViI/mRQdmjhPDjJGLkQCLjSP7jR8LTTF7FSrlUylRJSvpUQnakTCZVQ95iTwGfzdkhS/5km7BkNMaYjQmiN/HkJfqkQbLjB7EQPi2lSzqjRh7lVIqJUkKlKYJlTm4i3sThU5rlTqqk+hwkTWblqXGjV3JkXHYkVt6kbjll3tSlNErlHUIjT3ElW7rl4hhlYK4IYLLiXpKSWI6lULZRxeTlYlIUJ65kYWKLYHIIPM4lUuL/JT0t5j2yHmJKpS5qZmj+JC/eTmX25GW2GkwepmEWZkiNZh8KF2e6iWyqZml2ZWAMD2ryZWqu5meiYEH2JWz6zEXuoqu1ITjqZWLWpGlOBDNGJKcwJ3CqoXDGpG46J262Y1gimXLGEE62pXYSJ2qepVW2lGdWp0mW4HD+ZWD6T0CGpKslpSuOp3WOEx7OzEaB50MiDu0VXmZG5TWSpjvFZ3D6pTlGZ3iKZmTqZ2fapnSi54Kq532aYHu+ZoJ+p4Hu4UlW1Djap3WSJnlSJm8qkWuKKIUG5wleKNvMo1oCJRZpqEp+KIgWpF5KZozAJ/nUJXWmaIZ+IIv2JlVG42ky/yaCDmmEFpRDeuNaNmdFUlJ6+iiSAil2jihAYuVkcuiRXqlO9Sh91qiQ7qZqPql/EiWrBSiYkuiUms+LHmaW1uNS9uhyTiiOCod2kOl0RqmUfiMIBqmacqkRtel7big+/qZ45qaVmqhlNimK+uae2uJ1nmiY8ulZCSpJcmk+DuVjZs2NOqhFggSeSuh/Ah6aIqp7JuhgpqdsyigMBaUr8SdKTqRjSsmOguVtPiqgUqmkgqiXMqb88GidIsdNqSpkLiirwqFF2Wqv7mmpfumFLquWzmaeeuqYrCF1mmeZ6iSyYg+W6imuNuto1uZ9yWm3UquduqqvHqqbRmio3ieuKv9pCoaovDoqa6aRspqrQzZmfgarGvGrvrZrIL6rilqonzqrgL7lhOLmukZPqBpiks7rn16ppN6qwMIpCUJsIe6qW0SrtF4lvs4qWcpTreLk9UTOhhpsfVYspK5owFZpmirZwXJo8aSlrIZs9zTss7oUd/IqJaosjIrgysKiy6YOKcrneQ5qw/7rzY6sdK4nWbKjz/oqwTrtyaLsylZthU5jo4qr8lHtzioqKZ6n1kbt1bJn1mKtl3atXR5fcSZtkWaqPpJssqot2ZbtxdrtI+rpKXbn3jaq1f5sMdIthoat0mJt3eaqB8rs18Ysci6u1L7p35bomtIpjUZsS8LtqGb/XrNOrshyTOXC69iCadyy7ePqolhy6+ceLuZyYMfyYdoWakaGrqkqLOJSES5mpyO6KMWq7uaiKscOrLeerU8RaZxCruKiZawyreGq7upuoNHaK4U5bqqaYfHe6+66qLTKrO7aHkb2LvMmovd+LxiGr/hyIfmWLxaeL/pSofquLxS2r/syIfzGb/DNL/3env3eb+vlr/6OHv/2r+bCJQCnrwAPMPsWsAG/LwInsPwuMAPXrwCnYfV27r1Mhl/IR6KGRRY5E/SwEOF6RLn2SdvM0QWfC+6aUQXzivLSrkfNLopiq0aZsMU+jkyxy2Aca9MFqARbq6aKEXiUMKHkrv6M/1CQZCIL7zDxrlKO2hIQ1848lsrGDtUwKWQUHRVU2pSOOlQQzzALS42iPKi39OxW6XCYnFMp6VMskQjDsERJFsxs3JEK3zDX7udDKW9nZoywRrERExsxPc0Uo4k1umJNrU4W70iiVGJzllMNWbFxXm8UEiYHKwsThU8KO0zXsDGZMM0bV43ybI54wE8cCyUl+0sor0mJEG0f99Ix6YzirFEog6QNp/Eih1EkLwUsk/IPkdGXObAqS/JzSBG82E4AYXJCaXBDEJAfy/LEDFQnm/AQBXPgTPJzHFIrEXMvS/Ns+HAsd88T1Ysue7PMhMrAgNEBHU/2DFWZ8XIRLxMIM//SEK8zaNAHxngtAsEzOMew7XaRFLczMkeF7xTJpXSz4cjzPj/KlCiHMKOQQG8SM50IQZuMupSzQuPyLkNyOTETVwhzhXgMVajGPH9wO58OD8US0djzNZ8zInE0rUaLQD+MRxc0QAO0IfuyOWM0G1XyPQ/IatQyHlVP8eDxfFahOuuzJc90P8ezSNPUfHw0dGwyxpi0J/9SMztxTg90Umf0UjP1Rmd1Mht0VucJp7bQQqdxQ4/MTl908hayK38x1PWutrbTND/S8E5OrDBIeMaNuUx1C7GpEOMxNc91wJiIHA0rPjs1VCvNV+vQx4bzQRFysfqzYCvyXbejWp8r9wr/jVtvK1HH0daSNF4jyWQ7dU/fdLFKT8ZCDU617cl8Nmh3aTodM0xD9nqAdRjvtVZhMY6KRmT3s9xmY2WDbFCTVGZ3qM3+Na0u0ExrlF2fsaWOy5Kem/74rRzn0E6otGLDdmsTtnUsUSuHtFIb9WAXrNVypm4Pyhsl2xN9s29e9iwOtTsX9ZxG92GnMHdnkfSukCwXFX6D9/MwtTZXtVKnz0QHeGzPNj/DjU9z8wYvOEJvtlk7kn57cX2XNwjV1XC/i2VXaw7l1EhXN06jM4xy8ivD8S3DTVmWsHxrNLLkd02bzYRHdYPzt1GBZGN7EId3t4efdzebkIIfS3Cbl3uj/3Z+c/aMd3hM37gxVwQzj7iIl/gsQ/R1w7KKu3jitLhXO7dnDxB8z7N6H/U2J/iRezmI87iUs3g6W/R+r/Z7g/g203S8JM43iTabP1OwTBCW+7I9f1M04TggG1OJQyicK3YlJ/RPc/mG3zQ7c3RE2DmZ5/KEnzkLRjeiS/jjrLV6v7k6JomczxRCjjWwrvmXY7iO7lKiA/eAJ9ssHQ1tj3Bserqko3SujGwbvxFba7lRBS9VXTiUe3g5Sy69oHgGXbEhw2wiz3mngvp3Q3gi//odS8ogN5K6tjmFw+oSV3hLx3pIO5SSvXmNq81RVYUYJxqaC/isUo6GCw6wI1P1Uv/6G+o4o9YwyzhNI6N7s7/UukNTo5sTDv+38IzzSi8zNA0urTM2v08MrvdZpD8wAY+7wkMwwzc8/vIyxPuvxE98AD+8xVM8xmf8xSc8xzu8x398xG+8yANoxZe83f0vyv+cyq98zbW8y68czMd8yM08zV+czd98w+W8zg8cz/d8vv080L+b0A+9uhW90Zcb0if9ti0900eb0z+91yUh1Ve91V891me91m8913e913892Ie92I892Ze92eOg1Ke9gak92/d527/9GsP922eu3K8m3de9YN493mel3u9995qp3xNd3we+Ng4+4cui4R8++AK+4ss84zd+zT8+5OO85E///s5XvuX7POZnftBvPucTved//tGHvugrPemXftOfPupDveqv/tSzt+tfZuLHPu/NPu3Lnu3fPurlvu57Hu/3PuX9PvArnvAPP6m2vvGfKfInf7EtP/ODWvE//9lFv/R3HfVX/9RdP/YnnfZvP8s7v/c3WveHP8yNP/mbnPmfP8elv/pLHPu3P8K9P/z7m/zPP73Vv/2vG/7nv7ntP/+DG0C4EyjQQEGDBxEmVLiQYUOHDyFGlDiRYkWLFzFm1LiRY0ePH0GGFDmSZEmTJ1GmVClxIMGVL2HGlDmTZk2bN3Hm1LmTZ8+SLd35FDqUaFGjR5EmVbqUqVCgTaFGlTqV/2pVq1exRn2alWtXr1/BhhU71udWsmfRplW7lm1bqGbdxpU7l25du3cPwsW7l29fv38B39QbmHBhw4cRIx6cmHFjx48hZ10cmXJly5cxv5ycmXNnz59B520ZmnRp06cVj0a9mnVr12g3v5Y9m3btsqpt59a9m3fK2L2BBxc+HOFv4seRJ29tXHlz588tM4c+nXr1v9KtZ9e+XS127t/Bh6/qXXx58+ed4ka/nn17nuTdx5c/fyN8+vfx51doX39///H5+0/AAcMLkMADEZzOwAQZbHC4BR2MUMLaIJzQwgtPqxDDDTnMTMMOQQyxsQ9FLNHE69Q7UcUVIyORxRdhhP8txRhprBEvF23MUUetZtzRxx/DwhHIIYnMScgikUxSsx5jYtKAFIFysqAog2qIyiurnPJKiLCjcj+XEhoNS9HA/DLLhbxkaSAry3Ryxt8Gw/LM4uSkM001t3wotjG5jFJPPxmqk00+HSI0zDztBFTLMg+tUk5FDbqzUEbJnPNJQSNFtFFNrTqyIjfXrFRSUTd7FK5HJw01VU5VrXRRSEul9FVOAwX1TFst3TNOVDcdldc+MUVTyl/NpHVWSElFNlkpMzW0WVY1jdVRU1u91Fg7a6WUWGuN3XY8ZlXCNVFavX3W1GWHhXPbarmdFlllFy3W2WzZjfdZenu11Nxczx3/991y5b32WHqv7dffUY9FOGFw20XY4IYZhdfahaMNVlh9X81Xr4cplnUqTykSl0xSRb03onRvnUzhfU1udtNEA75Y45ZX9bhVkUm+mN1q/8UYW5b/nFPilScGOmdu8zXa5aNHvujmjduEWtahba53Vppl1rlRYJkuWiyQJ8LZXlex/tTqscuO9+zF+BV653oV5tnNk+F92mOk/dX5bX2hvLtpslMtVua1tZUb7l4F/3ncrZ0uPGLH3Z667qrvZthMfBUf9OW/g7T8JLG9pvlsPH0OPePLmfTcbr7hnjzy0klvPeXK97Z6zb0TXzpwmIPOHdvUIecdWJ/7xvhNv3cH/xzt09OOm3Likddc68yz3Vz3zkdfCXTZOW/cb+5f7tFzr9nm/vjZo+f6fOWFd9l8x303PWvq52c/Y+BZR5/0QSPH/PqQJdc/xjWPIOuLX/fCRjv49W6Ay/sK2PY3vf+hbXwHRKD88CY72CkOf/nDG+cqWD0DMs967gug/DRIv8s1sHolNJntTpg2Cc6QcI/bYAupBz4CBmWE7fMhnvw3wRXmMH3fyl64aihA5RkIZS4cWwqB+EEnFq149vMeCUMHuonhDoXBUyELpYhDGaoKhm3TH92Qp54kfpFrPqzdD6louBkuzmzQW2DysHbEToVwJNvzYsK8V7o3Cu98NzTh9//AV0UZ1hGLqwuiveRYyG5ZbJA1WxluxPfHMPJvVRdspMXq90kzwjFUipwiIBNILTP6SpMQ42NRIIhGOyrxasmySBPN5btKqm90mcySGqNmQ+aQ0W5WxGIc+ydJaUELfYYE5RJjWMtFnlJ0Cnwd0bontZKREkzANF4vJaY3b60rmJDD5lteGRI/PlNgczxY+Wh5TP4tc4jeZF87dWfPRRqwmJuklsaKNy9xOi+eHRNmBIMIzmuGE121I5cO9UnNhcmSY6403LwAJpVYDu+RGYVYKgUp0DAGFKT0bCAmy/nONjLPke4sJTHd1ba8efKdRVxez14H0AAacpPtWyNNgzb/yYLp8INlvOE5HVg2PT4Tg13ZaFA7KtKZcpRgKrsoHAnW0562NIs/xSNKz3hAmC6th3lMH1NDKcqc1jR/PGVWRF2ox4EalWrRLOrzYrdBrwpRp9/k6cfSCZJ1ZkR1CvXkP405vw4O8XRclej/VOPYH46VfFx041mDmcr4IRaEO0UoDa3JRgautKm+5J1RARi9vSb1pJQjy1NHG1ebpvWRmVOmocYnWXlelIcpdSdj22W61VbWXUp1LVCvV1i/NlSbxrXpW/u52dmK1rZQJOLt8Jra2E4Ws2FF7lVgi8fL/tWC5b0pb4OV23KOEoxi8q15Eejegjp3ZDCVKXCXelDS/3aWs+fVL1XnuFq5Ald6zvUgzFCbWtgNN79r/e4eB/y5BPM1igDG71Uv/Nz/7jBgDsaqClmZXf7q1rqsva4zPTtGG3JXw6E9rGUZiUYWH/hgvxUvgem73bI+MLCCLbGJRQPfD3exm3uVzi63ulPeCjmpIW4rY2EFY7MetZW0Bess47vk4T0ZxDuu8HZHStR9+fWbTGZwd2VLXh5FWML2veM8cynLArdsnZTN8ob5qqwoN1iciBtYa715X6U1lX4MQ+8+o2vgIrd10TAmKEYGjGTTxqy8ZjHOmanMXgpLpsc+LleDpQpfKOJyzLviMjP73FdDP8+cQ72m/fpr0C6r9v9hpMZgQF3NzorKGsxifGGIU33KXYNR0T3TJVrXPN02u3rLDBW1Z6Hbai8/BbfWJHOoKQxPgWG42K5D9WMtqltCppitVbUqWj266VnH9FTWtnG6s+1QY5cQ3kwJL0UR6VZn25i1+OygmEu956ya+69JnGX2uH1MdFNSxHOt8rjJPNCgKnTf9Y40Xqt9cH5/9MszBnbu6r2UeyuJ5CWHdKdNnnKVqxPlK3f5ywOpZpjPnOZ1VHbNcZ7zgeuc5z0vqc+BHvSdC53oQR950ZEuoqMnnekbWnrToS6hp0ed6gmaetWxLqCrZ53r+dl618Eun6+HnezrGXvZ0S6es6ed7dv/WXvb4U6dt8ed7s2Ze93xTpy7553vvdl73wFvm78HnvCvGXzhEY+awyee8aFZfOMhz5nHR57ylZl85THvmMtnnvOH2XznQQ+Yz4ee9HsZfelRT5fTp571bVl962EvIzbHnvameX3tce/Uluee94+5fe+Br9HdB5/4hPl98ZF/lOMnn/npmX3zoY+i50ef+jcafvWxn5blZ5/72rt+98Hvle2Hn/wiGX/50d+R86ef/Seffvvhb8Sbx5/+wn9//fGvlPXnn//b7P//wev7AHAAZWL/CLD+DPAA4y8BFbD9GLAB0+8BIbD8JHACw68CLbD7MDADs28DObD6PPADoy8E/0Ww+UiwBJPvBFGw+FRwBYOvBV2w92AwBnNvBmmw9mzwBmMvB3Ww9XiwB1PvB4Gw9IRwCEOvCI2w85AwCTNvCZmw8pzwCSMvCqWw8aiwChPvCrGw8LRwCwOvC72w78AwDPNuDMmw7szwDOMuDdWw7diwDdPuDeGw7ORwDsOuDu2w6/AwD7NuD/mw6vzwD6MuEAWx6QixEJPuEBGx6BRxEYWuER0R6CAxEntuEilR5yzxEnEuEzWR5jixE2HuE0HR5URxFFWuFE3R5FAxFUluFVkxSVzxFYtElWixFm3xFnExF3VxF3mxF33xF4ExGIVxGImxGI3xGJExGZVxGZmxGf+d8RmhMRqlcRqpsRqt8RqxMRu1cRu5sRu98RvBMRzFcRzJsRzN8RzRMR3VcR3ZsR3d8R3hMR7lcR7psR7t8R7xMR/1cR/5sR/98R8BMiAFciAJsiAN8iARMiEVciEZsiEd8iEhMiIlciIpsiIt8iIxMiM1ciM5siM98iNBMiRFciRJsiRN8iRRMiVVciVZsiVd8iVhMiZlciZpsiZt8iZxMid1cid5sid98ieBct9k8QBjcSiBpCix7pzCCZv2jKHUJeQqUQB7cOFwheLWi6DSaNgYEWVMzc6IrWEISOJKqoYmyhB3bSnRst3GKdqQ7RG5sikXzdeMJpP6aiwhCp//MPEs07Iqr5KZshIqeU5XfinQaMrIjoeO2OylLEsx5+8U9bKu+LKZnOUp29LobE245gvIhIlfEuvL3oa/EvExz200V4dYKBPbLNOwsikzCe1S6AQzHyzfXhM0g2wr4WpZ5kosDSrQFkwriU4wiYiNwOk1gSk2Fai6Zoe6am5XcrPDGK00meY06dDWPrMwEWk2n0bd5ImCHgc5ka5LBEqo1HIz/U9vptMqmdM6Q+pniEk7tWTOEq2rZM4xL048u5I3p0o6yU4wJ0c4r7Np2pM71YvdVpNAbbPFsPI+ofNo9PMOSQ1q/HM9/+alkss7JnOVpPJHhDLcnHOhFnQu2XI+/yXxMuUmQtmEg1wis5TTlgptQzdxmHTNycZzoeJs6PSQRLtTPU8UNFX0wTZNypjO3yLrtjYTP8uzQcEOOFfTRGvFO3vUPX+UxgaRKYdU3njTSGs0uOYJL0dUNSGLNYezQN+LO+ds1pJy26pU2koTS6VJSwkOKUlDSd30PdEl4GrzS7XsNnX0K0MzQQ20oQKumaIzRLnU5/gTLgfzTvhEUZCMQ7eT0I4LEDHqyoqUUmc0vQgVqbo033Cq0SwtTxjVrlg0U8o0zxrzRf1SUEvGUq80VS1JUw01Q3UQUz/0arZCvvpSRl/VRQNTVqdSUlRpcW4Vu9bUYTKVV/Py/shQUf+DdVVxtbeKVdt6U1l7lVrDME1q0VmJtYBa9d9q5jxPVQ0BJVvjDFfbFKmQ9Eat9VqHtVlraVHZFM7k1UHX1Qv9xBa3CV5rdV7Ncz99dQjvFV/fFVTj1Ub9jF7DlQmVDFoXtkYJdl8Nlo4QVkSl0KHa1P8+NWPXi6K+1V/rFQiblTQdNlQh1uHatTI3lWKfMFghM0VZNUuPDLFiLUj/tQRlljT/lFlLtkNPFjVTNhJv1uD+dE5nFN8eFmVj9WN/FVMO9VzZNGb7ZWb7NGEVllCcMk1V1WnlKmR90y2VNgnlbUuJ9mkth2sBM1mp1igjsGbVFvrgtG1t5G3hlkbkdm7/YaRu7ZZF8DZvVWRv+dZE/PZvlY5tBVcGCbdwa/BwERcHFXdxd7BxHdcHITdyg3ByKZcILfdyjzBzNVcJObdzm/BzQRcKRXd0p7B0TdcKUTd1s3B1WZcLXfd1vzB2ZVcMabd2y/B2cRcNdXd317B3fdcNgTd443B4iRdcVfZ4Jfdrlddzmbd5Q/d5oZd0pXd6T7d6rVd1sTd7W3d7uRd2vfd7Zzd8xdd2ybd8c/d80Zd31Xd9f7d93Vd44Td+i3d+6Rd575f3Ajd/wWN/+Zc7/Pd/tSOABdg6CLiA5c54ERhtk3eBzTdtHRjvDjiC7U6BKXjmJviCkSODNVjvLLiD/1eOg0E4OER4hP3ug0245Eo4hXVjhVlY8FD4hZHEhWV4Nmi4hg0vhnH4KHV4h33khn14NYA4iDOkh4k4bo34iOk2iZX4bpm4ifX2iaG4b6V4igG3iq14cO03i+3vIoliiJtXI78Yi7nY+zByjLe4jJtCjIcCjJUXdZH1J4DXjY8Xjsdu8OiYeNnWWG/LN+aYjNUYJfZYzxS0gbcMjSE4kL/Ge/9pXLuWI/AYkBVZjhP5TZ+V3QqVsP44jScZKXyVGSm5klmOkzvZKD55GUPZkEkij4P3lNEr1kAmkkm5lBHZJKSGXLN0lEXZ03aZlgOwl6cq3Eh2e2UZmH2ZKmoWUf+ZFoKKWZWPmdOMOVB9cdmc2fwk+ZnVj5GPkZoRuZqxWf78eBjDOZrr45q/WSMGWZwFeZPJ+Zz1LyO72Z3rgo2dr53lWfnguY3N+Z5trgBx0Z9nOWL5WfvmNxcB2p7dD6EHup6bJGgbt5kX2i0g12wfmp29OaKTIp0RVaXWOaD7FaO7I3wz7pUvWl7iGaRDup0fikhLujx7gpV9N5n52ErJGaJRmqBV2tusraVz+T32+aZry5ql9eB4+mJ92qOBuqOLGsjA8sZ0eanR+aeTGtwg+S+PiJgteqpfK6DjeJWzWqsXWaEtyUi6lWFXNObAOqy92E5N6anTGnvWGjkbzav/kfqtn7oioezK6Fqs7XpJzhjQniRSXLOPpPqt6ZlHt6ilYXp3D7tCeSix9xqq+1pBMgtaB1uo+Xqyk6OfKJSw61qzYTg54yiyQftAONtlSbu0B4Sz79StVfvlFvu1xa+wZfs5Yru2oTmzcZtBbpv+JBuJP3uDc7SnrXq5QMvgJBagiZMzUTTaDqWTlJPcSNWoCxaFaDa4hXswXaU4RUhbLru+XNayt2astrhEv/u8e4tOuQS9j5NnArtMiRU7uTVRkUm4LruAzjtpddvtpmU280mQWts1JWe647I47jRlaCK9CRzBgwy1++S+QWW635PV/DtqBFvCi2xKWptbx+xA/3+7PNrtSyT8Tww8v7+bw0dcxFW8ACvriYSGTp1SvQObdg5cwfeDvWtcWEa8cPJCxmd8aj8cxIc7x+mmx31cxlG8NU18yX1DvTMcyTG831KcyS0cwnd0x3+pSZGcud/7xG3ca/ebv4ccw1HMyI/cy+9HQp87wRe8zS/8zHcmwKmcwanUvwe7ajbcbd78xPc8NcN8gL98wM9crtMTzo37rH/ChBo8UfuzTuUcy8tyxbf8yM3byT2Vtuejt2civAM8QOXSzslc0i+IlLNWqwydxEGdyMe807U7v6sTwtWc6jS9ofN8viVTz1G9PUtJirBLx3HCw9IFla4cy7W7s6d8yv/n28dp3Ni1XFKx24NpqZA5Wr4hLkeP1nIFTTMx+cHtXL8Efc1PC0Pf66H6ENN3O7v//Ny1ztzV/UHYvd1JOCjlfd7pvd7t/d7xPd/1fd/5vd/9nSThPeAFfuAJvuAN/uARPuEVfuEZvuEd/uEhPuIlfuIpvuIt/uIxPuM1fuM5vuM9/uNBPuRFfuRJvuRN/uRRPuVVfuVZvuVd/uVhPuZlfuZpvuZt/uZxPud1fud5vud9/ueBPuiFfuiJvuiN/uiRPumVfumZvumd/umhPuqlfuqpvuqt/uqxPuu1fuu5vuu9/uvBPuzFfuzJvuzN/uzRPu3Vfu3Zvu3d/u3hPu675X7u6b7u7f7u8T7v9X7v+b7v/f7vAT/wBX/wCb/wDf/wET/xFX/xGb/xHf/xIT/yJX/yKb/yLf/yMT/zNX/zOb/zPf/zQT/0RX/0Sb/0Tf/0UT/1VX/1Wb/1Xf/1YT/2ZX/2ab/2bf/2cT/3dX/3eb/3ff/3gT/4hX/4ib/4jf/4kT/5lX/5mb/5nf/5oT/6pX/6qb/6rf/6sT/7tX/7ub/7vf/7wT/8xX/8yb/8zf/80T/91X/94TAgAAA7",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk0Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXTavbVhDd61fMH6gz36MLRovQNpBdW+9KF36yDIW8Qhto/n4YSX44z9fPviZBCwtZnjn3+MzMGQIEhJ8IEKIwjM8dIRCCFYRA+G/qCL50f3Tvfp7+/3ucfv/wHsbPHc6/+jz+0/3b0UWE97v1IQEbQqhvMBh2z927XxnIYXfs/twaDhAKW6UBzGCrok9adNJgNNFRS76Bf8HuY/fLrvstgZUFmOAZshsIyMD72Kj0LwB0BSDeewlkVA8egHrY+tEPjCsgcnV9+cZCQl4DIkJ47rjYfPfpPkhs4G4bigWRJN8zIrVYMfneLTSJ8KN7aMSQb22dgt0YtfjkwtM3eO5Ia1xJaxLqNuQL2/AhKdvOSQ6ZLiG1ppFSSSMmISTBqGOmm9PEAPlBLsuDKAO4wZZHkzAviYxRWEyQx1Yc7LXjoo9OPvmRR1PrGSUyvLAk42bSmoaknqb3o09usude5osLo6h4JhIWEZcLjVNfTpLqC3y6LSfBmxL3g5tPKSjVFJaTFx9fyZnLSc+OuOr5dnLCK2I+Ky91WhR2P616NS6j7Gf2lj/sICTIB0Fx0/npPp/IXlSEJymiorZvyT2fSbFWoDJXBHtxy8bQeJ5qzOU8ZoZtwptR0hXmLTjci8sDrFdjrqyjNGO0Uju16QCS9c5Z+/7k2dCCkZvi69X4C97mWFE2SBeNi2xv/dtXMyv1AaBuPnp53YuDozzAzBv1o6qj4NlF0gs1n6KqaGM390SdXSc12BZZr0Zu/1dnlPUquUTZXNH1yI+h1KqONcfUpEd3xvRDtE5Lf3LySFPSirmeZ63vZgVovffrAH3aleM8a8Y0LDkB/PAA3remQBPLZGB9/7YVHEAQZvyFE3+LGWQ8Te68u2N4soF5zTsoKaskazrlZ3IXkvNbmvp5JrBqiWZrIcqT+JRaCuXJn1pjS9R8ns7Whhk1m/vitXT1raNPPL68MUamT2H4AJyCyTFgrq1AWGssHlx0mSzTyXCe+ctz6xeCD1k/I7ph/UQFZ/Mn0qdJkSLlQjiFTsIpdI9wyEB7rylZ05uMOUOWeXq/eoVOIPLuPvWqV3n/0WuMWpX1773GqPQ/Zo1pXmSUq132ey8yStX18JFFJnVUTruxlGWXmD39ssKXeYO/R+hEvulRX4TO37bswJPUc1QujfK1tL23davJu0TyFfaGdAoKZW5kc3RyZWFtCmVuZG9iagoxMSAwIG9iagooUERGS2l0KQplbmRvYmoKMTIgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEzIDAgb2JqCihEOjIwMjQxMDA3MTcyNjE2WikKZW5kb2JqCjEwIDAgb2JqCjw8Ci9Qcm9kdWNlciAxMSAwIFIKL0NyZWF0b3IgMTIgMCBSCi9DcmVhdGlvbkRhdGUgMTMgMCBSCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtQm9sZAovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjkgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Sb21hbgovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjQgMCBvYmoKPDwKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDEgMCBSCi9OYW1lcyAyIDAgUgo+PgplbmRvYmoKMSAwIG9iago8PAovVHlwZSAvUGFnZXMKL0NvdW50IDEKL0tpZHMgWzcgMCBSXQo+PgplbmRvYmoKMiAwIG9iago8PAovRGVzdHMgPDwKICAvTmFtZXMgWwpdCj4+Cj4+CmVuZG9iagp4cmVmCjAgMTQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAxNjI2IDAwMDAwIG4gCjAwMDAwMDE2ODMgMDAwMDAgbiAKMDAwMDAwMTU2NCAwMDAwMCBuIAowMDAwMDAxNTQzIDAwMDAwIG4gCjAwMDAwMDAyMTggMDAwMDAgbiAKMDAwMDAwMDExOSAwMDAwMCBuIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDEzNDYgMDAwMDAgbiAKMDAwMDAwMTQ0NCAwMDAwMCBuIAowMDAwMDAxMjcwIDAwMDAwIG4gCjAwMDAwMDExODQgMDAwMDAgbiAKMDAwMDAwMTIwOSAwMDAwMCBuIAowMDAwMDAxMjM0IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgMTQKL1Jvb3QgMyAwIFIKL0luZm8gMTAgMCBSCi9JRCBbPDM3ZTc0OGY5ZWExOGFiZWFjZjI0YTM2OGIyOTA3MTUxPiA8MzdlNzQ4ZjllYTE4YWJlYWNmMjRhMzY4YjI5MDcxNTE+XQo+PgpzdGFydHhyZWYKMTczMAolJUVPRgo=",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000173",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T19:46:25.701Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T19:46:25.701Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 173,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk0Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXTavbVhDd61fMH6gz36MLRovQNpBdW+9KF36yDIW8Qhto/n4YSX44z/fZviZBCwtbnjn36MzMGQIEhJ8IEKIwjM8dIRCCFYRA+G/qCL50f3Tvfp7+/3ucfv/wHsbPHc7/+jz+0/3b0UWE97v1SwI2hFDfYDDsnrt3vzKQw+7Y/bk1HCAUtkoDmMFWRZ+06KTBaKKjlnwC/4Ldx+6XXfdbAisLMMEzZDcQkIH3sVHpXwDoCkC89xLIqB48APWw9aMfGFdA5Or68ouFhLwGRITw3HGx+e7TfZDYwN02FAsiSb5nRGqxYvK9W2gS4Uf30Ighn9o6BbsxavHJhadv8NyR1riS1iTUbcgHtuFDUradkxwyXUJqTSOlkkZMQkiCUcdMN6eJAfKDXJYvogzgBlseTcK8JDJGYTFBHltxsNeOiz46+eRHHk2tZ5TI8MKSjJtJaxqSeprejz65yZ57mS8ujKLimUhYRFwuNE59OUmqL/DptpwEb0rcD24+paBUU1hOXnx8JWcuJz074qrn28kJ3xDzWXmp06Kw+2nVN+Myyn5mb3lhByFBPgiKmwpJkf3M8D41w5OEoJDtW3LPZ1KsFajMFcFe3LIxNJ6nGnM5j5lhm/BmlPQG8xYc7sXlAdarMVfWUZoxWqmd2nQAyXrnrH1/8mxowchN8fXN+Ave5lhRNkgXjYtsb/31q5mV+gBQNx+9vO7FwVEeYOZK/ajqKHh2kcQD77aqaGM390SdXSc1KNSM/UqtNKOsV8klyuaKrkd+DKVWdaw5piY9ujOmH6J1WvqTk0eaklbM9TxrfTe9pxl1vffrAH3aleM8a8Y0LDkB/PAA3mtToIllMrC+v24FBxCEGX/hxN9iBhlPkzvv7hiebGBe8w5KyirJmk75mdyF5PyWpn6eCaxaotlaiPIkPqWWQnnyp9bYEjWfp7O1YUbN5r54LV196+gTjy9PjJHpUxg+AKdgcgyYaysQ1hqLBxddJst0Mpxn/vLc+oXgQ9bPiG5YP1HB2fyJ9GlSpEi5EE6hk3AK3SMcMtDea0rW9CZjzpBlnt6vXqETiLy7T73qVd5/9BqjVmX9e68xKv2PWWOaFxnlapf93ouMUnU9fGSRSR2V024sZdklZk+/rPBl3uDvETqRb3rUF6Hzty078CT1HJVLo3wtbe9t3WryLpF8BWEbdBMKZW5kc3RyZWFtCmVuZG9iagoxMSAwIG9iagooUERGS2l0KQplbmRvYmoKMTIgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEzIDAgb2JqCihEOjIwMjQxMDA3MTcyNjE2WikKZW5kb2JqCjEwIDAgb2JqCjw8Ci9Qcm9kdWNlciAxMSAwIFIKL0NyZWF0b3IgMTIgMCBSCi9DcmVhdGlvbkRhdGUgMTMgMCBSCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtQm9sZAovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjkgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Sb21hbgovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjQgMCBvYmoKPDwKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDEgMCBSCi9OYW1lcyAyIDAgUgo+PgplbmRvYmoKMSAwIG9iago8PAovVHlwZSAvUGFnZXMKL0NvdW50IDEKL0tpZHMgWzcgMCBSXQo+PgplbmRvYmoKMiAwIG9iago8PAovRGVzdHMgPDwKICAvTmFtZXMgWwpdCj4+Cj4+CmVuZG9iagp4cmVmCjAgMTQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAxNjI2IDAwMDAwIG4gCjAwMDAwMDE2ODMgMDAwMDAgbiAKMDAwMDAwMTU2NCAwMDAwMCBuIAowMDAwMDAxNTQzIDAwMDAwIG4gCjAwMDAwMDAyMTggMDAwMDAgbiAKMDAwMDAwMDExOSAwMDAwMCBuIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDEzNDYgMDAwMDAgbiAKMDAwMDAwMTQ0NCAwMDAwMCBuIAowMDAwMDAxMjcwIDAwMDAwIG4gCjAwMDAwMDExODQgMDAwMDAgbiAKMDAwMDAwMTIwOSAwMDAwMCBuIAowMDAwMDAxMjM0IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgMTQKL1Jvb3QgMyAwIFIKL0luZm8gMTAgMCBSCi9JRCBbPDNmOWU5ODQxOGVhY2M0ZjQ2MWY4NDlmYTBjMmMzN2FmPiA8M2Y5ZTk4NDE4ZWFjYzRmNDYxZjg0OWZhMGMyYzM3YWY+XQo+PgpzdGFydHhyZWYKMTczMAolJUVPRgo=",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000182",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:13:32.762Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:13:32.762Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 182,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk2Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXTavbVhDd61fMH6gz36MLRovQNpBdW+9KF36yDIW8Qhto/n4YSX44z/fZviZBCwtZnjn3+MzMGQIEhJ8IEKIwjM8dIRCCFYRA+G/qCL50f3Tvfp7+/3ucfv/wHsbPHc6/+jz+0/3b0UWE97v1IQEbQqhvMBh2z927XxnIYXfs/twaDhAKW6UBzGCrok9adNJgNNFRS76Bf8HuY/fLrvstgZUFmOAZshsIyMD72Kj0LwB0BSDeewlkVA8egHrY+tEPjCsgcnV9+cZCQl4DIkJ47rjYfPfpPkhs4G4bigWRJN8zIrVYMfneLTSJ8KN7aMSQb22dgt0YtfjkwtM3eO5Ia1xJaxLqNuQL2/AhKdvOSQ6ZLiG1ppFSSSMmISTBqGOmm9PEAPlBLsuDKAO4wZZHkzAviYxRWEyQx1Yc7LXjoo9OPvmRR1PrGSUyvLAk42bSmoaknqb3o09usude5osLo6h4JhIWEZcLjVNfTpLqC3y6LSfBmxL3g5tPKSjVFJaTFx9fyZnLSc+OuOr5dnLCN8R8Vl7qtCjsflr1zbiMsp/ZW/6wg5AgHwTFTeeneyER2YsI8yQhLmz7ltzzmRRrBSpzRbAXt2wMjeepxlzOY2bYJrwZJb3BvAWHe3F5gPVqzJV1lGaMVmqnNh1Ast45a9+fPBtaMHJTfH0z/oK3OVaUDdJF4yLbW3/9amalPgDUzUcvr3txcJQHmLlSP6o6Cp5dJL00KXo+RVXRxm7uiTq7TmpQqBn7lVppRlmvkkuUzRVdj/wYSq3qWHNMTXp0Z0w/ROu09CcnjzQlrZjredb6bvqfZtT13q8D9GlXjvOsGdOw5ATwwwN4r02BJpbJwPr+uhUcQBBm/IUTf4sZZDxN7ry7Y3iygXnNOygpqyRrOuVncheS81ua+nkmsGqJZmshypP4lFoK5cmfWmNL1HyeztaGGTWb++K1dPWto088vrwxRqZPYfgAnILJMWCurUBYayweXHSZLNPJcJ75y3PrF4IPWT8jumH9RAVn8yfSp0mRIuVCOIVOwil0j3DIQHuvKVnTm4w5Q5Z5er96hU4g8u4+9apXef/Ra4xalfXvvcao9D9mjWleZJSrXfZ7LzJK1fXwkUUmdVROu7GUZZeYPf2ywpd5g79H6ES+6VFfhM7ftuzAk9RzVC6N8rW0vbd1q8m7RPIV83J0CgplbmRzdHJlYW0KZW5kb2JqCjExIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMiAwIG9iagooUERGS2l0KQplbmRvYmoKMTMgMCBvYmoKKEQ6MjAyNDEwMDcxNzI2MTdaKQplbmRvYmoKMTAgMCBvYmoKPDwKL1Byb2R1Y2VyIDExIDAgUgovQ3JlYXRvciAxMiAwIFIKL0NyZWF0aW9uRGF0ZSAxMyAwIFIKPj4KZW5kb2JqCjggMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Cb2xkCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKOSAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLVJvbWFuCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKNCAwIG9iago8PAo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMSAwIFIKL05hbWVzIDIgMCBSCj4+CmVuZG9iagoxIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbNyAwIFJdCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9EZXN0cyA8PAogIC9OYW1lcyBbCl0KPj4KPj4KZW5kb2JqCnhyZWYKMCAxNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDE2MjggMDAwMDAgbiAKMDAwMDAwMTY4NSAwMDAwMCBuIAowMDAwMDAxNTY2IDAwMDAwIG4gCjAwMDAwMDE1NDUgMDAwMDAgbiAKMDAwMDAwMDIxOCAwMDAwMCBuIAowMDAwMDAwMTE5IDAwMDAwIG4gCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMTM0OCAwMDAwMCBuIAowMDAwMDAxNDQ2IDAwMDAwIG4gCjAwMDAwMDEyNzIgMDAwMDAgbiAKMDAwMDAwMTE4NiAwMDAwMCBuIAowMDAwMDAxMjExIDAwMDAwIG4gCjAwMDAwMDEyMzYgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSAxNAovUm9vdCAzIDAgUgovSW5mbyAxMCAwIFIKL0lEIFs8ZGJiOTgxNWI0NjIyMjNhYWFjNDNkOTZjNmZlYWNiNDQ+IDxkYmI5ODE1YjQ2MjIyM2FhYWM0M2Q5NmM2ZmVhY2I0ND5dCj4+CnN0YXJ0eHJlZgoxNzMyCiUlRU9GCg==",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000176",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T19:53:08.996Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T19:53:08.996Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK",
            "AccessKey": null
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 176,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk2Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXy4ojVwzd11foB+LRW/eCqcWQB2SXxLuQhbtchsB0IBlIfj+oym487dtuXzNDLVyUy9K5x0fSEQECwncECFEZpueBEAjBKkIg/DMPBP8Nvw0fvp///XOaf/3pI0yfB1x+9Xn6a/h7oKsIH3enhwRsCKG+wWDYPQ8ffmQgh91x+H1rOEIobJVGMIOtij5p1VmD0UQnrfkG/gG7n4cfdsMvCayuwAQvkL2DgAy8xEalvADQEwDx4jWQUT14BCqw9aMfGE+AyNX15RsLCXkNiAjheeBqy92n+yCxgbttKFZEknwviNTihMn3bqFJhB/dQyPGfGvrFOzGqNVnF56/wHNHWuNGWpNQtzFf2IaPSdl2SXLIdAmpN43URhoxCSEJRp0y3ZImRsgPclkfRB3BDbY8mYR5TWSMwmKCPPXiYG8dF31y8tmPPJlaYZTI8MKSjJtJbxqSdpriR5/dZM9Flosro6h4JhIWEZcrjVOpZ0mVCp/el5PguxL3g5vPKSjVFJaTV59eyZnrWc+OeNLz+8kJ3xDzRXmp06qw+2nVN+Myyn5hb/3DDkKCfBAUNxWSKnsxEdkLSuFZqlRx2/fkXs6k2CpQWSqCvbplY+g8TzPmeh4zwz7hLSjpDeYtONyrywOsN2OeWEfpxmi1dWrTESTrnbP2/cmzoQUjd8XXN+OveLtjRd0gXTUusr2V21c3K+0BoG4+eX3di4OjPsDMjfpR1Unw4iIJ8e5TNBVt7OaeqLPrpAaFurHfqJVulO0quUbZXdHtyI+h1KaONcfUrEd3xvRDdJqW/uTkkaakF3M7z6m+u/6nBXW79+sIJe3KcZk1UxqWnAB+eADvrSnQxTIZWCm3reAIgrDgr5z4e8wg43ly590dw5MNzFveQUlZJVnTOT+Tu5Cc39LVzzOBNUs0WwtRnsTn1FIoz/7UG1ui5fN0sTbMqNncV6+lJ986+czTyxtTZPoUho/AKZgcA+baC4S1xeLBRdfJMp8N54W/vLR+IfiQ9TOid6yfaBoRKSJS0qSkIbkSTqWzcCrdIxwy0OItJWt6kylnyDpP71ev0BlE3t2nXvUm7996jVFrsv611xiV8m3WmO5FRrnZZb/2IqPUXA8fWWRSR/W8G0tdd4nF068rfF02+HuETuSbgvoidP6yZQeepZ6jcm2Ur6XtxU5bTd4lkv8BMPp0JQplbmRzdHJlYW0KZW5kb2JqCjExIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMiAwIG9iagooUERGS2l0KQplbmRvYmoKMTMgMCBvYmoKKEQ6MjAyNDEwMDcxNzI2MTdaKQplbmRvYmoKMTAgMCBvYmoKPDwKL1Byb2R1Y2VyIDExIDAgUgovQ3JlYXRvciAxMiAwIFIKL0NyZWF0aW9uRGF0ZSAxMyAwIFIKPj4KZW5kb2JqCjggMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Cb2xkCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKOSAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLVJvbWFuCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKNCAwIG9iago8PAo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMSAwIFIKL05hbWVzIDIgMCBSCj4+CmVuZG9iagoxIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbNyAwIFJdCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9EZXN0cyA8PAogIC9OYW1lcyBbCl0KPj4KPj4KZW5kb2JqCnhyZWYKMCAxNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDE2MjggMDAwMDAgbiAKMDAwMDAwMTY4NSAwMDAwMCBuIAowMDAwMDAxNTY2IDAwMDAwIG4gCjAwMDAwMDE1NDUgMDAwMDAgbiAKMDAwMDAwMDIxOCAwMDAwMCBuIAowMDAwMDAwMTE5IDAwMDAwIG4gCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMTM0OCAwMDAwMCBuIAowMDAwMDAxNDQ2IDAwMDAwIG4gCjAwMDAwMDEyNzIgMDAwMDAgbiAKMDAwMDAwMTE4NiAwMDAwMCBuIAowMDAwMDAxMjExIDAwMDAwIG4gCjAwMDAwMDEyMzYgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSAxNAovUm9vdCAzIDAgUgovSW5mbyAxMCAwIFIKL0lEIFs8YTE5MzA4NjYxMjUyY2IxNTdjYzU5Y2IzMzYyNGI3MjE+IDxhMTkzMDg2NjEyNTJjYjE1N2NjNTljYjMzNjI0YjcyMT5dCj4+CnN0YXJ0eHJlZgoxNzMyCiUlRU9GCg==",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000177",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:00:05.679Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:00:05.679Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 177,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODkzCi9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXy4rjVhDd6yvqB+Kpd+mC0WLIA7JL4l3Iwi3LEJgOJAPJ74fSo+lp37Z9zQyCtlDLVecen6o6RYCA8B0BQhSG8bkjBEKwghAI/0wdwX/db92H76d//xynX3/6COPnDudvfR7/6v7u6CLCx8P6kIANIdR3GAyH5+7DjwzkcDh3v+8NBwiFvdIAZrBX0SctOmkwmuioJd/AP+Dwc/fDofslgZUFmOArZDcQkIH3sVPpXwDoCkC89xLIqB48APWw97OfGFdA5Or68h8LCXkLiAjhueNi892n+yCxgbvtKBZEknzPiNRixeRHt9Akws/uoRFDvrV3CnZj1OKTC09f4LkjrXElrUmo25Av7MOHpGw/JzlluoTUmkZKJY2YhJAEo46Zbk4TA+QHuSwPogzgBnseTcK8JDJGYTFBHltxsNeOiz46+eRnHk2tZ5TI8MKSjJtJaxqSeprezz65yZF7mS8ujKLimUhYRFwuNE592STVF/h0W06CNyXuJzefUlCqKSwnLz6+kTOXTc+OuOr5dnLCd8T8qrzUaVHY/bTqu3EZ5Tizt/xgJyFBPgmKm85Pj4LrX+NJXEKKHVtyz2dSrBWozBXBXtyyMTSepxpzOY+ZYZvwZpT0DvMWHO7F5QHWqzFX1lGaMVqpndp0AMl656x9f/JsaMHITfH13fgL3uZYUXZIF42L7Gj99auZlfoAUDcfvbztxcFRHmDmSv2o6jjXyXaRhETzKaqKNnZzT9TZdVKDQs3Yr9RKM8p6lVyibK7oeuTHUGpVx5pjatKzO2P6IVqnpT85eaQpacVcz7PWd9PvNKOu934doE+7cp5nzZiGJSeAnx7Ae20KNLFMBtb3163gAIIw4y+c+FvMIOM2ufPujuHJBuY176CkrJKs6ZSfyV1Izm9p6ueZwKolmq2FKE/iU2oplCd/ao0tUfN5OlsbZtRs7ovX0tW3jj7x+PLGGJk+heEDcAomx4C5tgJhrbF4ctFlskyb4XzlL19bvxB8yPoZ0Q3rJyo4mz+RPk2KFCkXwim0CafQPcIhA+29pmRNbzLmDFnm6f3qFdpA5N196lWv8v6t1xi1Kutfe41R6b/NGtO8yChXu+zXXmSUquvhI4tM6qhsu7GUZZeYPf2ywpd5g79H6ES+61FfhM5ftuzATeo5KpdG+Vba3tu61eRdIvkfOxt0EQplbmRzdHJlYW0KZW5kb2JqCjExIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMiAwIG9iagooUERGS2l0KQplbmRvYmoKMTMgMCBvYmoKKEQ6MjAyNDEwMDcxNzI2MTdaKQplbmRvYmoKMTAgMCBvYmoKPDwKL1Byb2R1Y2VyIDExIDAgUgovQ3JlYXRvciAxMiAwIFIKL0NyZWF0aW9uRGF0ZSAxMyAwIFIKPj4KZW5kb2JqCjggMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Cb2xkCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKOSAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLVJvbWFuCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKNCAwIG9iago8PAo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMSAwIFIKL05hbWVzIDIgMCBSCj4+CmVuZG9iagoxIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbNyAwIFJdCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9EZXN0cyA8PAogIC9OYW1lcyBbCl0KPj4KPj4KZW5kb2JqCnhyZWYKMCAxNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDE2MjUgMDAwMDAgbiAKMDAwMDAwMTY4MiAwMDAwMCBuIAowMDAwMDAxNTYzIDAwMDAwIG4gCjAwMDAwMDE1NDIgMDAwMDAgbiAKMDAwMDAwMDIxOCAwMDAwMCBuIAowMDAwMDAwMTE5IDAwMDAwIG4gCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMTM0NSAwMDAwMCBuIAowMDAwMDAxNDQzIDAwMDAwIG4gCjAwMDAwMDEyNjkgMDAwMDAgbiAKMDAwMDAwMTE4MyAwMDAwMCBuIAowMDAwMDAxMjA4IDAwMDAwIG4gCjAwMDAwMDEyMzMgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSAxNAovUm9vdCAzIDAgUgovSW5mbyAxMCAwIFIKL0lEIFs8NDQzMGI0MmFjYTAwOGU3NjdjNzg2YWU0ODU2NzM1MjM+IDw0NDMwYjQyYWNhMDA4ZTc2N2M3ODZhZTQ4NTY3MzUyMz5dCj4+CnN0YXJ0eHJlZgoxNzI5CiUlRU9GCg==",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000178",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:00:05.679Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:00:05.679Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 178,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODkzCi9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXy4rjVhDd6yvqB+Kpd+mC0WLIA7JL4l3Iwi3LEJgOJAPJ74fSo+lp37Z9zQyCtlDLVecen6o6RYCA8B0BQhSG8bkjBEKwghAI/0wdwX/db92H76d//xynX3/6COPnDudvfR7/6v7u6CLCx8P6kIANIdR3GAyH5+7DjwzkcDh3v+8NBwiFvdIAZrBX0SctOmkwmuioJd/AP+Dwc/fDofslgZUFmOArZDcQkIH3sVPpXwDoCkC89xLIqB48APWw97OfGFdA5Or68h8LCXkLiAjhueNi892n+yCxgbvtKBZEknzPiNRixeRHt9Akws/uoRFDvrV3CnZj1OKTC09f4LkjrXElrUmo25Av7MOHpGw/JzlluoTUmkZKJY2YhJAEo46Zbk4TA+QHuSwPogzgBnseTcK8JDJGYTFBHltxsNeOiz46+eRnHk2tZ5TI8MKSjJtJaxqSeprezz65yZF7mS8ujKLimUhYRFwuNE592STVF/h0W06CNyXuJzefUlCqKSwnLz6+kTOXTc+OuOr5dnLCd8T8qrzUaVHY/bTqu3EZ5Tizt/xgJyFBPgmKm85Pj4LrX+NJXEKKHVtyz2dSrBWozBXBXtyyMTSepxpzOY+ZYZvwZpT0DvMWHO7F5QHWqzFX1lGaMVqpndp0AMl656x9f/JsaMHITfH13fgL3uZYUXZIF42L7Gj99auZlfoAUDcfvbztxcFRHmDmSv2o6jjXyXaRhLSfoqpoYzf3RJ1dJzUo1Iz9Sq00o6xXySXK5oquR34MpVZ1rDmmJj27M6YfonVa+pOTR5qSVsz1PGt9N/1OM+p679cB+rQr53nWjGlYcgL46QG816ZAE8tkYH1/3QoOIAgz/sKJv8UMMm6TO+/uGJ5sYF7zDkrKKsmaTvmZ3IXk/Jamfp4JrFqi2VqI8iQ+pZZCefKn1tgSNZ+ns7VhRs3mvngtXX3r6BOPL2+MkelTGD4Ap2ByDJhrKxDWGosnF10my7QZzlf+8rX1C8GHrJ8R3bB+ooKz+RPp06RIkXIhnEKbcArdIxwy0N5rStb0JmPOkGWe3q9eoQ1E3t2nXvUq7996jVGrsv611xiV/tusMc2LjHK1y37tRUapuh4+ssikjsq2G0tZdonZ0y8rfJk3+HuETuS7HvVF6Pxlyw7cpJ6jcmmUb6Xtva1bTd4lkv8BRAV0EgplbmRzdHJlYW0KZW5kb2JqCjExIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMiAwIG9iagooUERGS2l0KQplbmRvYmoKMTMgMCBvYmoKKEQ6MjAyNDEwMDcxNzI2MTVaKQplbmRvYmoKMTAgMCBvYmoKPDwKL1Byb2R1Y2VyIDExIDAgUgovQ3JlYXRvciAxMiAwIFIKL0NyZWF0aW9uRGF0ZSAxMyAwIFIKPj4KZW5kb2JqCjggMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Cb2xkCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKOSAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLVJvbWFuCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKNCAwIG9iago8PAo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMSAwIFIKL05hbWVzIDIgMCBSCj4+CmVuZG9iagoxIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbNyAwIFJdCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9EZXN0cyA8PAogIC9OYW1lcyBbCl0KPj4KPj4KZW5kb2JqCnhyZWYKMCAxNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDE2MjUgMDAwMDAgbiAKMDAwMDAwMTY4MiAwMDAwMCBuIAowMDAwMDAxNTYzIDAwMDAwIG4gCjAwMDAwMDE1NDIgMDAwMDAgbiAKMDAwMDAwMDIxOCAwMDAwMCBuIAowMDAwMDAwMTE5IDAwMDAwIG4gCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMTM0NSAwMDAwMCBuIAowMDAwMDAxNDQzIDAwMDAwIG4gCjAwMDAwMDEyNjkgMDAwMDAgbiAKMDAwMDAwMTE4MyAwMDAwMCBuIAowMDAwMDAxMjA4IDAwMDAwIG4gCjAwMDAwMDEyMzMgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSAxNAovUm9vdCAzIDAgUgovSW5mbyAxMCAwIFIKL0lEIFs8ZDRiYmYzMGE1NmNiYTM5NGRjMTdiZDI0MjU3NjdlYTg+IDxkNGJiZjMwYTU2Y2JhMzk0ZGMxN2JkMjQyNTc2N2VhOD5dCj4+CnN0YXJ0eHJlZgoxNzI5CiUlRU9GCg==",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000179",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:04:44.719Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:04:44.719Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 179,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk1Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXTavbVhDd61fMH6gz36MLRovQNpBdW+9KF36yDIW8Qhto/n4YSX44fvfZviZBCwtZnjn3+MzMGQIEhJ8IEKIwjM8dIRCCFYRA+G/qCL50f3Tvfp7+/3ucfv/wHsbPHc6/+jz+0/3b0asI73frQwI2hFDfYDDsnrt3vzKQw+7Y/bk1HCAUtkoDmMFWRZ+06KTBaKKjlnwD/4Ldx+6XXfdbAisLMMEzZDcQkIH3sVHpXwDoCkC89xLIqB48APWw9aMfGFdA5Or68o2FhFwCIkJ47rjYfPfpPkhs4G4bigWRJN8zIrVYMfneLTSJ8KN7aMSQb22dgt0YtfjkwtM3eO5Ia1xJaxLqNuQL2/AhKdvOSQ6ZLiG1ppFSSSMmISTBqGOmm9PEAPlBLsuDKAO4wZZHkzAviYxRWEyQx1Yc7LXjoo9OPvmRR1PrGSUyvLAk42bSmoaknqb3o09usude5osLo6h4JhIWEZdXGqe+nCTVF/h0W06CNyXuBzefUlCqKSwnLz5eyJnLSc+OuOr5dnLCN8R8Vl7qtCjsflr1zbiMsp/ZW/6wg5AgHwTFTeene0mO96KiPM2SK7ZvyT2fSbFWoDJXBHtxy8bQeJ5qzOU8ZoZtwptR0hvMW3C4F5cHWK/GXFlHacZopXZq0wEk652z9v3Js6EFIzfF1zfjL3ibY0XZIL1qXGR7669fzazUB4C6+ejlshcHR3mAmSv1o6qj4NlFElKaT1FVtLGbe6LOrpMaFGrGfqVWmlHWq+Q1yuaKrkd+DKVWdaw5piY9ujOmH6J1WvqTk0eaklbM9TxrfTf9TzPqeu/XAfq0K8d51oxpWHIC+OEBvNemQBPLZGB9f90KDiAIM/7Cib/FDDKeJnfe3TE82cC85h2UlFWSNZ3yM7kLyfktTf08E1i1RLO1EOVJfEothfLkT62xJWo+T2drw4yazX3xWrr61tEnHl/eGCPTpzB8AE7B5Bgw11YgrDUWDy66TJbpZDjP/OW59QvBh6yfEd2wfqKCs/kT6dOkSLlosymcQifhFLpHOGSgvdeUrOlNxpwhyzy9X71CJxB5d5961au8/+g1Rq3K+vdeY1T6H7PGNC8yytUu+70XGaXqevjIIpM6KqfdWMqyS8yeflnhy7zB3yN0It/0qC9C529bduBJ6jkql0Z5KW3vbd1q8i6RfAVlY3QVCmVuZHN0cmVhbQplbmRvYmoKMTEgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEyIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMyAwIG9iagooRDoyMDI0MTAwNzE3MjYxOFopCmVuZG9iagoxMCAwIG9iago8PAovUHJvZHVjZXIgMTEgMCBSCi9DcmVhdG9yIDEyIDAgUgovQ3JlYXRpb25EYXRlIDEzIDAgUgo+PgplbmRvYmoKOCAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLUJvbGQKL1N1YnR5cGUgL1R5cGUxCi9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nCj4+CmVuZG9iago5IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtUm9tYW4KL1N1YnR5cGUgL1R5cGUxCi9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nCj4+CmVuZG9iago0IDAgb2JqCjw8Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9UeXBlIC9DYXRhbG9nCi9QYWdlcyAxIDAgUgovTmFtZXMgMiAwIFIKPj4KZW5kb2JqCjEgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9Db3VudCAxCi9LaWRzIFs3IDAgUl0KPj4KZW5kb2JqCjIgMCBvYmoKPDwKL0Rlc3RzIDw8CiAgL05hbWVzIFsKXQo+Pgo+PgplbmRvYmoKeHJlZgowIDE0CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMTYyNyAwMDAwMCBuIAowMDAwMDAxNjg0IDAwMDAwIG4gCjAwMDAwMDE1NjUgMDAwMDAgbiAKMDAwMDAwMTU0NCAwMDAwMCBuIAowMDAwMDAwMjE4IDAwMDAwIG4gCjAwMDAwMDAxMTkgMDAwMDAgbiAKMDAwMDAwMDAxNSAwMDAwMCBuIAowMDAwMDAxMzQ3IDAwMDAwIG4gCjAwMDAwMDE0NDUgMDAwMDAgbiAKMDAwMDAwMTI3MSAwMDAwMCBuIAowMDAwMDAxMTg1IDAwMDAwIG4gCjAwMDAwMDEyMTAgMDAwMDAgbiAKMDAwMDAwMTIzNSAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDE0Ci9Sb290IDMgMCBSCi9JbmZvIDEwIDAgUgovSUQgWzw2NDAzNGZiY2ZkMDc2NjZhNDk4ZTM5ZDAzNzg4MWM5ND4gPDY0MDM0ZmJjZmQwNzY2NmE0OThlMzlkMDM3ODgxYzk0Pl0KPj4Kc3RhcnR4cmVmCjE3MzEKJSVFT0YK",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000180",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:07:57.054Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:07:57.054Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "2",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 180,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "13.43",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 1.9,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk2Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXy47bVgzd6yv4A3X4pi5gaBG0DZBdW++KLjyyDBTIFGgDNL8fUJIHzviO7Wsk0MKCRkOee3RIHhIgIPxEgBCFYXzuCIEQrCAEwn9TR/Cl+6N79/P0/9/j9PuH9zB+7nD+r8/jP92/HV1EeL9bHxKwIYT6BoNh99y9+5WBHHbH7s+t4QChsFUawAy2KvqkRScNRhMdteQb+BfsPna/7LrfElhZgAmeIbuBgAy8j41K/wJAVwDivZdARvXgAaiHrR/9wLgCIlfXl79YSMhrQEQIzx0Xm+8+3QeJDdxtQ7EgkuR7RqQWKybfu4UmEX50D40Y8q2tU7AboxafXHj6Bs8daY0raU1C3YZ8YRs+JGXbOckh0yWk1jRSKmnEJIQkGHXMdHOaGCB/yGV5EGUAN9jyaBLmJZExCosJ8tiKg712XPTRySc/8mhqPaNEhheWZNxMWtOQ1NP0fvTJTfbcy3xxYRQVz0TCIuJyoXHqy0lSfYFPt+UkeFPifnDzKQWlmsJy8uLjKzlzOenZEVc9305O+IaYz8pLnRaF3U+rvhmXUfYze8sHOwgJ8kFQ3HR+upf8oPuUG0+CYqK2b8k9n0mxVqAyVwR7ccvG0HieaszlPGaGbcKbUdIbzFtwuBeXB1ivxlxZR2nGaKV2atMBJOuds/b9ybOhBSM3xdc34y94m2NF2SBdNC6yvfXXr2ZW6gNA3Xz08roXB0d5gJkr9aOqo+DZRdJLE1/zKaqKNnZzT9TZdVKDQs3Yr9RKM8p6lVyibK7oeuTHUGpVx5pjatKjO2P6IVqnpT85eaQpacVcz7PWd9N3mlHXe78O0KddOc6zZkzDkhPADw/gvTYFmlgmA+v761ZwAEGY8RdO/C1mkPE0ufPujuHJBuY176CkrJKs6ZS/yV1Izm9p6ueZwKolmq2FKE/iU2oplCd/ao0tUfN5OlsbZtRs7ovX0tW3jj7x+PLGGJk+heEDcAomx4C5tgJhrbF4cNFlskwnw3nmL8+tXwg+ZP2M6Ib1ExWczZ9kgxWXIuVCOIVOwil0j3DIQHuvKVnTm4w5Q5Z5er96hU4g8u4+9apXef/Ra4xalfXvvcao9D9mjWleZJSrXfZ7LzJK1fXwkUUmdVROu7GUZZeYPf2ywpd5g79H6ES+6VFfhM7ftuzAk9RzVC6N8rW0vbd1q8m7RPIVEjt0DAplbmRzdHJlYW0KZW5kb2JqCjExIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMiAwIG9iagooUERGS2l0KQplbmRvYmoKMTMgMCBvYmoKKEQ6MjAyNDEwMDcxNzI2MTdaKQplbmRvYmoKMTAgMCBvYmoKPDwKL1Byb2R1Y2VyIDExIDAgUgovQ3JlYXRvciAxMiAwIFIKL0NyZWF0aW9uRGF0ZSAxMyAwIFIKPj4KZW5kb2JqCjggMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Cb2xkCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKOSAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLVJvbWFuCi9TdWJ0eXBlIC9UeXBlMQovRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZwo+PgplbmRvYmoKNCAwIG9iago8PAo+PgplbmRvYmoKMyAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMSAwIFIKL05hbWVzIDIgMCBSCj4+CmVuZG9iagoxIDAgb2JqCjw8Ci9UeXBlIC9QYWdlcwovQ291bnQgMQovS2lkcyBbNyAwIFJdCj4+CmVuZG9iagoyIDAgb2JqCjw8Ci9EZXN0cyA8PAogIC9OYW1lcyBbCl0KPj4KPj4KZW5kb2JqCnhyZWYKMCAxNAowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDE2MjggMDAwMDAgbiAKMDAwMDAwMTY4NSAwMDAwMCBuIAowMDAwMDAxNTY2IDAwMDAwIG4gCjAwMDAwMDE1NDUgMDAwMDAgbiAKMDAwMDAwMDIxOCAwMDAwMCBuIAowMDAwMDAwMTE5IDAwMDAwIG4gCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMTM0OCAwMDAwMCBuIAowMDAwMDAxNDQ2IDAwMDAwIG4gCjAwMDAwMDEyNzIgMDAwMDAgbiAKMDAwMDAwMTE4NiAwMDAwMCBuIAowMDAwMDAxMjExIDAwMDAwIG4gCjAwMDAwMDEyMzYgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSAxNAovUm9vdCAzIDAgUgovSW5mbyAxMCAwIFIKL0lEIFs8MGRkY2RkZmRmZmYyZDZkYTJhNmVjOWVlZjFlNmU1OTc+IDwwZGRjZGRmZGZmZjJkNmRhMmE2ZWM5ZWVmMWU2ZTU5Nz5dCj4+CnN0YXJ0eHJlZgoxNzMyCiUlRU9GCg==",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    },
    {
        "HeaderInfo": {
            "FeederSystem": "Ship Request",
            "DocumentNumber": "DL000000185",
            "DocumentType": "Delivery Order",
            "ShipDate": "2024-10-06T20:18:22.173Z",
            "ShipmentType": "Personal",
            "CreatedDate": "2024-10-06T20:18:22.173Z",
            "category": "P1",
            "Location": "1001",
            "Status": "Open",
            "CreatedUser": "info@eshipjet.ai"
        },
        "Shipper": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250,",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "ShipTo": {
            "COMPANY": "ABC INC test 5",
            "CONTACT": "Venkat.k",
            "ADDRESS_LINE1": "4232 Balandre Ln",
            "ADDRESS_LINE2": "4232",
            "CITY": "McKinney",
            "STATE": "TX",
            "ZIPCODE": "75070",
            "COUNTRY": "US",
            "PHONE": "4088380699",
            "EMAIL": "kvenkat2028@gmail.com",
            "IsActive": true,
            "id": 23
        },
        "ShipFrom": {
            "COMPANY": "Eshipjet Software Inc.",
            "CONTACT": "Steve Marsh",
            "ADDRESS_LINE1": "5717 Legacy",
            "ADDRESS_LINE2": "Suite 250",
            "ADDRESS_LINE3": "",
            "CITY": "Plano",
            "STATE": "TX",
            "ZIPCODE": "75024",
            "COUNTRY": "US",
            "PHONE": "(888) 464 2360",
            "EMAIL": "info@eshipjet.ai"
        },
        "SoldTo": {
            "COMPANY": "",
            "CONTACT": "",
            "ADDRESS_LINE1": "",
            "ADDRESS_LINE2": "",
            "ADDRESS_LINE3": "",
            "CITY": "",
            "STATE": "",
            "ZIPCODE": "",
            "COUNTRY": "",
            "PHONE": "",
            "EMAIL": ""
        },
        "CarrierDetails": {
            "Carrier": "UPS",
            "ServiceName": "03",
            "PaymentType": "Sender",
            "ShippingAccount": "B24W72",
            "BillingAccount": "",
            "BillingCountry": "",
            "BillingZipCode": "",
            "Reference1": "",
            "Reference2": "",
            "Reference3": "",
            "Reference4": "",
            "Note": "",
            "UserId": "6ljUpEbuu1OlOk7ow932lsxXHISUET0WKjTn59GzQ5MRdEbA",
            "Password": "ioZmsfcbrzlWfGh7wGMhqHL6sY4EAaKzZObullipni0cEGJGChjFmGpkcdCWQynK"
        },
        "Packages": [
            {
                "ItemsInfo": [
                    {
                        "ItemNo": "",
                        "ProductNo": "OPF12345",
                        "Description": "Ray-Ban Round metal",
                        "IsDG": false,
                        "UnitCost": "",
                        "UnitWeight": "2",
                        "Dimension": "50x20x150",
                        "HTSCode": "",
                        "ECCN": "",
                        "UN": "",
                        "Class": "50",
                        "NMFC": "",
                        "Category": "",
                        "IsSerial": null,
                        "IsBatch": null,
                        "IsStackable": null,
                        "IsActive": true,
                        "LocationId": "",
                        "id": 6,
                        "Sno": 1,
                        "Quantity": "100",
                        "Partial": 0,
                        "Balance": 0
                    }
                ],
                "SpecialServices": {},
                "Weightunits": "LBS",
                "DimensionUnits": "",
                "Sno": 1,
                "HU": 1398,
                "Weight": "35",
                "Dimension": "",
                "PackageSpecialServiceTyeps": [],
                "TrackingNumber": "1ZXXXXXXXXXXXXXXXX"
            }
        ],
        "ShipmentLevelServices": {},
        "InternationalDetails": {},
        "id": 185,
        "shippingCharges": [
            {
                "description": "Published Freight",
                "amount": "25.64",
                "currency": "USD"
            },
            {
                "description": "Discount Freight",
                "amount": "25.64",
                "currency": "USD"
            },
            {
                "description": "FUEL SURCHARGE",
                "amount": 3.63,
                "currency": "USD"
            }
        ],
        "shippingDocuments": [
            {
                "contentType": "LABEL",
                "copiesToPrint": "1",
                "encodedLabel": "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",
                "docType": "GIF"
            },
            {
                "contentType": "PackingSlip",
                "copiesToPrint": 1,
                "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggODk1Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXTavbVhDd61fMH6gz36MLRovQNpBdW+9KF36yDIW8Qhto/n4YSX44z/fZviZBCwtZnjn3+MzMGQIEhJ8IEKIwjM8dIRCCFYRA+G/qCL50f3Tvfp7+/3ucfv/wHsbPHc6/+jz+0/3b0UWE97v1IQEbQqhvMBh2z927XxnIYXfs/twaDhAKW6UBzGCrok9adNJgNNFRS76Bf8HuY/fLrvstgZUFmOAZshsIyMD72Kj0LwB0BSDeewlkVA8egHrY+tEPjCsgcnV9+cZCQl4DIkJ47rjYfPfpPkhs4G4bigWRJN8zIrVYMfneLTSJ8KN7aMSQb22dgt0YtfjkwtM3eO5Ia1xJaxLqNuQL2/AhKdvOSQ6ZLiG1ppFSSSMmISTBqGOmm9PEAPlBLsuDKAO4wZZHkzAviYxRWEyQx1Yc7LXjoo9OPvmRR1PrGSUyvLAk42bSmoaknqb3o09usude5osLo6h4JhIWEZcLjVNfTpLqC3y6LSfBmxL3g5tPKSjVFJaTFx9fyZnLSc+OuOr5dnLCN8R8Vl7qtCjsflr1zbiMsp/ZW/6wg5AgHwTFTeeneyHpZS8szFMKTsT2LbnnMynWClTmimAvbtkYGs9Tjbmcx8ywTXgzSnqDeQsO9+LyAOvVmCvrKM0YrdRObTqAZL1z1r4/eTa0YOSm+Ppm/AVvc6woG6SLxkW2t/761cxKfQCom49eXvfi4CgPMHOlflR1FDy7smaatDKfoqpoYzf3RJ1dJzUo1Iz9Sq00o6xXySXK5oquR34MpVZ1rDmmJj26M6YfonVa+pOTR5qSVsz1PGt9N/1PM+p679cB+rQrx3nWjGlYcgL44QG816ZAE8tkYH1/3QoOIAgz/sKJv8UMMp4md97dMTzZwLzmHZSUVZI1nfIzuQvJ+d1Wo5nAqiWarYUoT+JTaimUJ39qjS1R83k6Wxtm1Gzui9fS1beOPvH48sYYmT6F4QNwCibHgLm2AmGtsXhw0WWyTCfDeeYvz61fCD5k/YzohvUTFZzNn0ifJkWKlAvhFDoJp9A9wiED7b2mZE1vMuYMWebp/eoVOoHIu/vUq17l/UevMWpV1r/3GqPS/5g1pnmRUa522e+9yChV18NHFpnUUTntxlKWXWL29MsKX+YN/h6hE/mmR30ROn/bsgNPUs9RuTTK19L23tatJu8SyVcOZXQNCmVuZHN0cmVhbQplbmRvYmoKMTEgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEyIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMyAwIG9iagooRDoyMDI0MTAwNzE3MjYxNlopCmVuZG9iagoxMCAwIG9iago8PAovUHJvZHVjZXIgMTEgMCBSCi9DcmVhdG9yIDEyIDAgUgovQ3JlYXRpb25EYXRlIDEzIDAgUgo+PgplbmRvYmoKOCAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLUJvbGQKL1N1YnR5cGUgL1R5cGUxCi9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nCj4+CmVuZG9iago5IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtUm9tYW4KL1N1YnR5cGUgL1R5cGUxCi9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nCj4+CmVuZG9iago0IDAgb2JqCjw8Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9UeXBlIC9DYXRhbG9nCi9QYWdlcyAxIDAgUgovTmFtZXMgMiAwIFIKPj4KZW5kb2JqCjEgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9Db3VudCAxCi9LaWRzIFs3IDAgUl0KPj4KZW5kb2JqCjIgMCBvYmoKPDwKL0Rlc3RzIDw8CiAgL05hbWVzIFsKXQo+Pgo+PgplbmRvYmoKeHJlZgowIDE0CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMTYyNyAwMDAwMCBuIAowMDAwMDAxNjg0IDAwMDAwIG4gCjAwMDAwMDE1NjUgMDAwMDAgbiAKMDAwMDAwMTU0NCAwMDAwMCBuIAowMDAwMDAwMjE4IDAwMDAwIG4gCjAwMDAwMDAxMTkgMDAwMDAgbiAKMDAwMDAwMDAxNSAwMDAwMCBuIAowMDAwMDAxMzQ3IDAwMDAwIG4gCjAwMDAwMDE0NDUgMDAwMDAgbiAKMDAwMDAwMTI3MSAwMDAwMCBuIAowMDAwMDAxMTg1IDAwMDAwIG4gCjAwMDAwMDEyMTAgMDAwMDAgbiAKMDAwMDAwMTIzNSAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDE0Ci9Sb290IDMgMCBSCi9JbmZvIDEwIDAgUgovSUQgWzw1MmI0YTljNmM5ZWUwYTZjODM5MjM4NzY2ODk3Yzk4NT4gPDUyYjRhOWM2YzllZTBhNmM4MzkyMzg3NjY4OTdjOTg1Pl0KPj4Kc3RhcnR4cmVmCjE3MzEKJSVFT0YK",
                "docType": "PDF"
            }
        ],
        "status": "Success",
        "TrackingStatus": "Shipped"
    }
]
// let resmsg:any = `${res.length} Labels Generated Succesfully by ShipperCopilot` 
//     const usercustomMessage = new Message('user', resmsg,'custom-text');
//     const responseMessage = new Message('response', res, 'shipping-label-array');
//     if(res)
//     {
//       setTimeout(()=>{
//         this.conversation.next([responseMessage]);
//       }, 200);
//     }
}
 
//   let res = {
//     "message": "Label generated successfully!",
//     "status": "success",
//     "packingResponses": [
//         {
//             "HeaderInfo": {
//                 "FeederSystem": "Ship Request",
//                 "DocumentNumber": "ShipperCoPiloShiptoCompany",
//                 "DocumentType": "Delivery Order",
//                 "ShipDate": "10/02/2024",
//                 "ShipmentType": "Business",
//                 "CreatedDate": "2024-10-02T11:29:17.606Z",
//                 "category": "P1",
//                 "Location": "1001",
//                 "Status": "Open",
//                 "CreatedUser": "info@eshipjet.ai"
//             },
//             "Shipper": {
//                 "COMPANY": "Eshipjet Software Inc.",
//                 "CONTACT": "Steve Marsh",
//                 "ADDRESS_LINE1": "5717 Legacy",
//                 "ADDRESS_LINE2": "Suite 250,",
//                 "ADDRESS_LINE3": "",
//                 "CITY": "Plano",
//                 "STATE": "TX",
//                 "ZIPCODE": "75024",
//                 "COUNTRY": "US",
//                 "PHONE": "(888) 464 2360",
//                 "EMAIL": "info@eshipjet.ai"
//             },
//             "ShipTo": {
//                 "COMPANY": "Vinay Inc co",
//                 "CONTACT": "Vinay.p",
//                 "ADDRESS_LINE1": "6621 Betlam St",
//                 "ADDRESS_LINE2": "Betlam ",
//                 "CITY": "McKinney",
//                 "STATE": "TX",
//                 "ZIPCODE": "75070",
//                 "COUNTRY": "US",
//                 "PHONE": "2142506928",
//                 "EMAIL": "vinay.p@gmail.com",
//                 "IsActive": true,
//                 "id": 3,
//                 "AddressLine3": "Room no 123"
//             },
//             "ShipFrom": {
//                 "COMPANY": "Eshipjet Software Inc.",
//                 "CONTACT": "Steve Marsh",
//                 "ADDRESS_LINE1": "5717 Legacy",
//                 "ADDRESS_LINE2": "Suite 250",
//                 "ADDRESS_LINE3": "",
//                 "CITY": "Plano",
//                 "STATE": "TX",
//                 "ZIPCODE": "75024",
//                 "COUNTRY": "US",
//                 "PHONE": "(888) 464 2360",
//                 "EMAIL": "info@eshipjet.ai"
//             },
//             "SoldTo": {
//                 "COMPANY": "",
//                 "CONTACT": "",
//                 "ADDRESS_LINE1": "",
//                 "ADDRESS_LINE2": "",
//                 "ADDRESS_LINE3": "",
//                 "CITY": "",
//                 "STATE": "",
//                 "ZIPCODE": "",
//                 "COUNTRY": "",
//                 "PHONE": "",
//                 "EMAIL": ""
//             },
//             "CarrierDetails": {
//                 "Carrier": "FedEx",
//                 "ServiceName": "FEDEX_GROUND",
//                 "PaymentType": "Sender",
//                 "ShippingAccount": "740561073",
//                 "BillingAccount": "",
//                 "BillingCountry": "",
//                 "BillingZipCode": "",
//                 "Reference1": "",
//                 "Reference2": "",
//                 "Reference3": "",
//                 "Reference4": "",
//                 "Note": "",
//                 "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
//                 "Password": "7f271bf486084e8f8073945bb7e6a020",
//                 "AccessKey": null
//             },
//             "Packages": [
//                 {
//                     "ItemsInfo": [
//                         {
//                             "ItemNo": "",
//                             "Description": "",
//                             "IsDG": false,
//                             "UnitCost": "",
//                             "Dimension": "10X10X10",
//                             "HTSCode": "",
//                             "ECCN": "",
//                             "UN": "",
//                             "Class": "50",
//                             "NMFC": "",
//                             "Category": "",
//                             "IsSerial": null,
//                             "IsBatch": null,
//                             "IsStackable": null,
//                             "IsActive": true,
//                             "LocationId": "",
//                             "id": 1,
//                             "Sno": 1,
//                             "Partial": "10.000",
//                             "Balance": "10.000"
//                         }
//                     ],
//                     "SpecialServices": {},
//                     "Weightunits": "",
//                     "DimensionUnits": "",
//                     "Sno": 1,
//                     "HU": 1376,
//                     "Weight": "4.5",
//                     "Dimension": "",
//                     "PackageSpecialServiceTyeps": [],
//                     "TrackingNumber": "794802368355"
//                 }
//             ],
//             "ShipmentLevelServices": {},
//             "InternationalDetails": {},
//             "id": 144,
//             "shippingDocuments": [
//                 {
//                     "contentType": "LABEL",
//                     "copiesToPrint": 1,
//                     "encodedLabel": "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",
//                     "docType": "PNG"
//                 },
//                 {
//                     "contentType": "PackingSlip",
//                     "copiesToPrint": 1,
//                     "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggOTA5Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXy47bRhC88yvmByL39KOaAwg8GHkAuSXRLchhlyIBA94AtoHk94OmSGW9ml1pBBs6iCCp7ppSdXd1TpQo/ZATJS+cxqcuU8qUrFBySp+nLqd/uz+6dz9O/3wYp99/eZ/GLx0tv/oy/t196vJFhPeH9WZObJRcsSPndHjq3v3MKSMd5u7PvdGQXNNe85DM0l5FH7XopM5koqOWeIP+Sodfu58O3W8BrJyACT1DdgVBtoTedyr9GYCuAAQ9ihOTwnlIuU97zDgyrYAyFHp+Yi4uLwHlTOmp42LL1cfbILElwHbZT4gk+F4QqfmKCQ8w1yACM+DqPsRbe2RnGJMWTBCevsJzQ1rjSloTV9gQL+wdQ1C2X5IcI11Aak0jpZJGTFyyOJOOkW5J40OKrww53fAyJFja82jihhLImITFhHhsxcGoHZcwImPCzKOp9UziEV5YgnEzaU2TpZ6mx4wJJg/cy/LhwiQqiETCIgK50HjuyyapvqSP1+UkdFXiOMIwhaBUQ1jIKBhfyJnLpmcQrXq+njzTK2J+Vl6KfFLY7bTqq3GZ5IFJshDP8afxLHz681riL7iVakUoi+oZBRbF34i5GvOEWQGDqnlTPS1I8ysMm7MDBXIHu9WYG1I1VTXrbVY3HpJS2utsppM282ylxonpkCQqnqP68Yhoac7ETeWnr8ZfdeJSRKWXrd56ETFpYms5Q71hKwwjysve6ezljnO8offmWKY7yq/VpFNgVMFsFJ0A8/mJYo77ODpFk/y/KzfyVa0DYxgQuaMfhWolN5/sjQprRlmvq0uUzX2gHvk+lFrVt8YAm3QGmMIp5XWO4hEZHnalFXM9z9Zvm1HXp4IOqQ8jMy9TaAwrE7MBxzvwXpkPLfGyJev7t23ikITScoLCcYIWo8i0TfW4umGwsiVD1VdgSAgGo19mL2czSBDMjdbFrFqmL1KslmzyJkojvHjNCEIgLJlJeXEjYceOYXZdefz6Ho8eNRgKwZB4A2VomkIBhbVWREeInkbPtHnSZxb0uTt0obvcoeV8xR0GF6InjyuQIiz9hX5K3vRT8i36yZa0R03QykvLH7eBe7uIJW8g4uo2ESuqvH/vTUetyvq33nRU+u+z6TTvOsrVdvutdx3N1Q3ynl0ndFS29VnKad1YbP9pyy/Lkn+L0HPGric9C50v3M4q9ZiZwfOltNHbuvjEVSD5DwjEfAUKZW5kc3RyZWFtCmVuZG9iagoxMSAwIG9iagooUERGS2l0KQplbmRvYmoKMTIgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEzIDAgb2JqCihEOjIwMjQxMDA3MTEyMTMzWikKZW5kb2JqCjEwIDAgb2JqCjw8Ci9Qcm9kdWNlciAxMSAwIFIKL0NyZWF0b3IgMTIgMCBSCi9DcmVhdGlvbkRhdGUgMTMgMCBSCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtQm9sZAovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjkgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL0Jhc2VGb250IC9UaW1lcy1Sb21hbgovU3VidHlwZSAvVHlwZTEKL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcKPj4KZW5kb2JqCjQgMCBvYmoKPDwKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL0NhdGFsb2cKL1BhZ2VzIDEgMCBSCi9OYW1lcyAyIDAgUgo+PgplbmRvYmoKMSAwIG9iago8PAovVHlwZSAvUGFnZXMKL0NvdW50IDEKL0tpZHMgWzcgMCBSXQo+PgplbmRvYmoKMiAwIG9iago8PAovRGVzdHMgPDwKICAvTmFtZXMgWwpdCj4+Cj4+CmVuZG9iagp4cmVmCjAgMTQKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAxNjQxIDAwMDAwIG4gCjAwMDAwMDE2OTggMDAwMDAgbiAKMDAwMDAwMTU3OSAwMDAwMCBuIAowMDAwMDAxNTU4IDAwMDAwIG4gCjAwMDAwMDAyMTggMDAwMDAgbiAKMDAwMDAwMDExOSAwMDAwMCBuIAowMDAwMDAwMDE1IDAwMDAwIG4gCjAwMDAwMDEzNjEgMDAwMDAgbiAKMDAwMDAwMTQ1OSAwMDAwMCBuIAowMDAwMDAxMjg1IDAwMDAwIG4gCjAwMDAwMDExOTkgMDAwMDAgbiAKMDAwMDAwMTIyNCAwMDAwMCBuIAowMDAwMDAxMjQ5IDAwMDAwIG4gCnRyYWlsZXIKPDwKL1NpemUgMTQKL1Jvb3QgMyAwIFIKL0luZm8gMTAgMCBSCi9JRCBbPDcwNjM0YWFkMjgxN2YzZjEzOWI5ZDcwZTVkZjg0Yjg5PiA8NzA2MzRhYWQyODE3ZjNmMTM5YjlkNzBlNWRmODRiODk+XQo+PgpzdGFydHhyZWYKMTc0NQolJUVPRgo=",
//                     "docType": "PDF"
//                 }
//             ],
//             "status": "Success",
//             "TrackingStatus": "Shipped",
//             "shippingCharges": [
//                 {
//                     "description": "Discount Freight",
//                     "amount": 13.25,
//                     "currency": "USD"
//                 },
//                 {
//                     "description": "FedEx Ground Fuel",
//                     "amount": 0.69,
//                     "currency": "USD"
//                 }
//             ]
//         },
//         {
//             "HeaderInfo": {
//                 "FeederSystem": "Ship Request",
//                 "DocumentNumber": "ShipperCoPiloShiptoCompany",
//                 "DocumentType": "Delivery Order",
//                 "ShipDate": "10/02/2024",
//                 "ShipmentType": "Business",
//                 "CreatedDate": "2024-10-02T11:29:17.606Z",
//                 "category": "P1",
//                 "Location": "1001",
//                 "Status": "Open",
//                 "CreatedUser": "info@eshipjet.ai"
//             },
//             "Shipper": {
//                 "COMPANY": "Eshipjet Software Inc.",
//                 "CONTACT": "Steve Marsh",
//                 "ADDRESS_LINE1": "5717 Legacy",
//                 "ADDRESS_LINE2": "Suite 250,",
//                 "ADDRESS_LINE3": "",
//                 "CITY": "Plano",
//                 "STATE": "TX",
//                 "ZIPCODE": "75024",
//                 "COUNTRY": "US",
//                 "PHONE": "(888) 464 2360",
//                 "EMAIL": "info@eshipjet.ai"
//             },
//             "ShipTo": {
//                 "COMPANY": "Vinay Inc co",
//                 "CONTACT": "Vinay.p",
//                 "ADDRESS_LINE1": "6621 Betlam St",
//                 "ADDRESS_LINE2": "Betlam ",
//                 "CITY": "McKinney",
//                 "STATE": "TX",
//                 "ZIPCODE": "75070",
//                 "COUNTRY": "US",
//                 "PHONE": "2142506928",
//                 "EMAIL": "vinay.p@gmail.com",
//                 "IsActive": true,
//                 "id": 3,
//                 "AddressLine3": "Room no 123"
//             },
//             "ShipFrom": {
//                 "COMPANY": "Eshipjet Software Inc.",
//                 "CONTACT": "Steve Marsh",
//                 "ADDRESS_LINE1": "5717 Legacy",
//                 "ADDRESS_LINE2": "Suite 250",
//                 "ADDRESS_LINE3": "",
//                 "CITY": "Plano",
//                 "STATE": "TX",
//                 "ZIPCODE": "75024",
//                 "COUNTRY": "US",
//                 "PHONE": "(888) 464 2360",
//                 "EMAIL": "info@eshipjet.ai"
//             },
//             "SoldTo": {
//                 "COMPANY": "",
//                 "CONTACT": "",
//                 "ADDRESS_LINE1": "",
//                 "ADDRESS_LINE2": "",
//                 "ADDRESS_LINE3": "",
//                 "CITY": "",
//                 "STATE": "",
//                 "ZIPCODE": "",
//                 "COUNTRY": "",
//                 "PHONE": "",
//                 "EMAIL": ""
//             },
//             "CarrierDetails": {
//                 "Carrier": "FedEx",
//                 "ServiceName": "FEDEX_GROUND",
//                 "PaymentType": "Sender",
//                 "ShippingAccount": "740561073",
//                 "BillingAccount": "",
//                 "BillingCountry": "",
//                 "BillingZipCode": "",
//                 "Reference1": "",
//                 "Reference2": "",
//                 "Reference3": "",
//                 "Reference4": "",
//                 "Note": "",
//                 "UserId": "l70c717f3eaf284dc9af42169e93874b6e",
//                 "Password": "7f271bf486084e8f8073945bb7e6a020",
//                 "AccessKey": null
//             },
//             "Packages": [
//                 {
//                     "ItemsInfo": [
//                         {
//                             "ItemNo": "",
//                             "Description": "",
//                             "IsDG": false,
//                             "UnitCost": "",
//                             "Dimension": "10X10X10",
//                             "HTSCode": "",
//                             "ECCN": "",
//                             "UN": "",
//                             "Class": "50",
//                             "NMFC": "",
//                             "Category": "",
//                             "IsSerial": null,
//                             "IsBatch": null,
//                             "IsStackable": null,
//                             "IsActive": true,
//                             "LocationId": "",
//                             "id": 1,
//                             "Sno": 1,
//                             "Partial": "10.000",
//                             "Balance": "10.000"
//                         }
//                     ],
//                     "SpecialServices": {},
//                     "Weightunits": "",
//                     "DimensionUnits": "",
//                     "Sno": 1,
//                     "HU": 1376,
//                     "Weight": "5.5",
//                     "Dimension": "",
//                     "PackageSpecialServiceTyeps": [],
//                     "TrackingNumber": "794802368344"
//                 }
//             ],
//             "ShipmentLevelServices": {},
//             "InternationalDetails": {},
//             "id": 144,
//             "shippingDocuments": [
//                 {
//                     "contentType": "LABEL",
//                     "copiesToPrint": 1,
//                     "encodedLabel": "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",
//                     "docType": "PNG"
//                 },
//                 {
//                     "contentType": "PackingSlip",
//                     "copiesToPrint": 1,
//                     "encodedLabel": "JVBERi0xLjMKJf////8KNyAwIG9iago8PAovVHlwZSAvUGFnZQovUGFyZW50IDEgMCBSCi9NZWRpYUJveCBbMCAwIDYxMiA3OTJdCi9Db250ZW50cyA1IDAgUgovUmVzb3VyY2VzIDYgMCBSCj4+CmVuZG9iago2IDAgb2JqCjw8Ci9Qcm9jU2V0IFsvUERGIC9UZXh0IC9JbWFnZUIgL0ltYWdlQyAvSW1hZ2VJXQovRm9udCA8PAovRjIgOCAwIFIKL0YzIDkgMCBSCj4+Cj4+CmVuZG9iago1IDAgb2JqCjw8Ci9MZW5ndGggOTA3Ci9GaWx0ZXIgL0ZsYXRlRGVjb2RlCj4+CnN0cmVhbQp4nLVXy47bRhC88yvmByL39KOaAwg8GHkAuSXRLchhlyIBA94AtoHk94OmSGW9ml1pBBs6iCCp7ppSdXd1TpQo/ZATJS+cxqcuU8qUrFBySp+nLqd/uz+6dz9O/3wYp99/eZ/GLx0tv/oy/t196vJFhPeH9WZObJRcsSPndHjq3v3MKSMd5u7PvdGQXNNe85DM0l5FH7XopM5koqOWeIP+Sodfu58O3W8BrJyACT1DdgVBtoTedyr9GYCuAAQ9ihOTwnlIuU97zDgyrYAyFHp+Yi4uLwHlTOmp42LL1cfbILElwHbZT4gk+F4QqfmKCQ8w1yACM+DqPsRbe2RnGJMWTBCevsJzQ1rjSloTV9gQL+wdQ1C2X5IcI11Aak0jpZJGTFyyOJOOkW5J40OKrww53fAyJFja82jihhLImITFhHhsxcGoHZcwImPCzKOp9UziEV5YgnEzaU2TpZ6mx4wJJg/cy/LhwiQqiETCIgK50HjuyyapvqSP1+UkdFXiOMIwhaBUQ1jIKBhfyJnLpmcQrXq+njzTK2J+Vl6KfFLY7bTqq3GZ5IFJshDP8afxLHz681riL7iVakUoi+oZBRbF34i5GvOEWQGDqnlTPS1I8ysMm7MDBXIHu9WYG1I1VTXrbVY3HpJS2utsppM282ylxonpkCQqnqP68Yhoac7ETeWnr8ZfdeJSRKWXrd56EdF2rVi9YSsMI8rL3uns5Y5zvKH35limO8qv1aRTYFTBbBSdAPP5iWKO+zg6RZP8vys38lWtA2MYELmjH4VqJTef7I0Ka0ZZr6tLlM19oB75PpRa1bfGAJt0BpjCKeV1juIRGR52pRVzPc/Wb5tR16eCDqkPIzMvU2gMKxOzAcc78F6ZDy3xsiXr+7dt4pCE0nKCwnGCFqPItE31uLphsLIlQ9VXYEgIBqNfZi9nM0gQzI3Wxaxapi9SrJZs8iZKI7x4zQhCICyZSXlxI2HHjmF2XXn8+h6PHjUYCsGQeANlaOrgAYW1VkRHiJ5Gz7R50mcW9Lk7dKG73KHlfMUdBheiJ48rkCIs/YV+St70U/It+smWtEdN0MpLyx+3gXu7iCVvIOLqNhErqrx/701Hrcr6t950VPrvs+k07zrK1Xb7rXcdzdUN8p5dJ3RUtvVZymndWGz/acsvy5J/i9Bzxq4nPQudL9zOKvWYmcHzpbTR27r4xFUg+Q/0bXwDCmVuZHN0cmVhbQplbmRvYmoKMTEgMCBvYmoKKFBERktpdCkKZW5kb2JqCjEyIDAgb2JqCihQREZLaXQpCmVuZG9iagoxMyAwIG9iagooRDoyMDI0MTAwNzExMjEzMlopCmVuZG9iagoxMCAwIG9iago8PAovUHJvZHVjZXIgMTEgMCBSCi9DcmVhdG9yIDEyIDAgUgovQ3JlYXRpb25EYXRlIDEzIDAgUgo+PgplbmRvYmoKOCAwIG9iago8PAovVHlwZSAvRm9udAovQmFzZUZvbnQgL1RpbWVzLUJvbGQKL1N1YnR5cGUgL1R5cGUxCi9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nCj4+CmVuZG9iago5IDAgb2JqCjw8Ci9UeXBlIC9Gb250Ci9CYXNlRm9udCAvVGltZXMtUm9tYW4KL1N1YnR5cGUgL1R5cGUxCi9FbmNvZGluZyAvV2luQW5zaUVuY29kaW5nCj4+CmVuZG9iago0IDAgb2JqCjw8Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9UeXBlIC9DYXRhbG9nCi9QYWdlcyAxIDAgUgovTmFtZXMgMiAwIFIKPj4KZW5kb2JqCjEgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9Db3VudCAxCi9LaWRzIFs3IDAgUl0KPj4KZW5kb2JqCjIgMCBvYmoKPDwKL0Rlc3RzIDw8CiAgL05hbWVzIFsKXQo+Pgo+PgplbmRvYmoKeHJlZgowIDE0CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMTYzOSAwMDAwMCBuIAowMDAwMDAxNjk2IDAwMDAwIG4gCjAwMDAwMDE1NzcgMDAwMDAgbiAKMDAwMDAwMTU1NiAwMDAwMCBuIAowMDAwMDAwMjE4IDAwMDAwIG4gCjAwMDAwMDAxMTkgMDAwMDAgbiAKMDAwMDAwMDAxNSAwMDAwMCBuIAowMDAwMDAxMzU5IDAwMDAwIG4gCjAwMDAwMDE0NTcgMDAwMDAgbiAKMDAwMDAwMTI4MyAwMDAwMCBuIAowMDAwMDAxMTk3IDAwMDAwIG4gCjAwMDAwMDEyMjIgMDAwMDAgbiAKMDAwMDAwMTI0NyAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDE0Ci9Sb290IDMgMCBSCi9JbmZvIDEwIDAgUgovSUQgWzxkMTc0YmQwMDYxNGNmNTE0ZmU4MjYxZTI1YWQ3ODYyZD4gPGQxNzRiZDAwNjE0Y2Y1MTRmZTgyNjFlMjVhZDc4NjJkPl0KPj4Kc3RhcnR4cmVmCjE3NDMKJSVFT0YK",
//                     "docType": "PDF"
//                 }
//             ],
//             "status": "Success",
//             "TrackingStatus": "Shipped",
//             "shippingCharges": [
//                 {
//                     "description": "Discount Freight",
//                     "amount": 13.48,
//                     "currency": "USD"
//                 },
//                 {
//                     "description": "FedEx Ground Fuel",
//                     "amount": 0.7,
//                     "currency": "USD"
//                 }
//             ]
//         }
//     ]
// }

  }
}